"""Read-only CSS/JS usage audit over main REPAIRIQ routes and states.
Serves dist/ and drives headless Chrome via CDP. Not a production test.
Usage: python -I docs/phase-04/tools/coverage_audit.py
"""
import json
import os
import subprocess
import tempfile
import time
import urllib.request
import websocket

PORT = 19266
HTTP = 'http://127.0.0.1:14178/'
CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
ROUTES = [
    '#/',
    '#/devices/phones/apple-iphone-13',
    '#/devices/phones/apple-iphone-13/problems/p-iphone13-port',
    '#/devices/phones/apple-iphone-13/problems/p-iphone13-screen',
    '#/devices/phones/apple-iphone-13/problems/p-iphone13-port/guide',
]
for n in range(2, 7):
    ROUTES.append(f'#/devices/phones/apple-iphone-13/problems/p-iphone13-port/guide/steps/{n}')
BASE = '#/devices/phones/apple-iphone-13/problems/p-iphone13-port/diagnose'
# flow: s=n,d=n,w=none,o=still,p=y,f=ok -> resolved
ROUTES += [
    BASE,
    BASE + '/y',
    BASE + '/n',
    BASE + '/n/n',
    BASE + '/n/n/none',
    BASE + '/n/n/ok',
    BASE + '/n/n/p80',
    BASE + '/n/n/none/still',
    BASE + '/n/n/none/still/y',
    BASE + '/n/n/none/still/n',
    BASE + '/n/n/none/still/y/ok',
    BASE + '/n/n/none/still/y/still',
    BASE + '/n/n/none/still/y/notyet',
    BASE + '/n/n/none/still/n/u',
    BASE + '/n/n/none/still/y/dmg',
    BASE + '/bad-answer',
    '#/does-not-exist',
]

def main():
    server = subprocess.Popen(
        ['python', '-m', 'http.server', '14178', '--bind', '127.0.0.1', '--directory', 'dist'],
        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    chrome = subprocess.Popen([
        CHROME, '--headless=new', '--disable-gpu', '--disable-dev-shm-usage',
        '--no-first-run', '--no-default-browser-check',
        f'--remote-debugging-port={PORT}', '--remote-allow-origins=*',
        '--user-data-dir=' + tempfile.mkdtemp(prefix='repairiq-p4-audit-').replace('\\', '/'),
        'about:blank'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    events = []
    try:
        tabs = None
        for _ in range(40):
            try:
                urllib.request.urlopen(HTTP, timeout=1).read(1)
                tabs = [t for t in json.load(urllib.request.urlopen(
                    f'http://localhost:{PORT}/json', timeout=1)) if t.get('type') == 'page']
                if tabs:
                    break
            except Exception:
                pass
            time.sleep(0.5)
        if not tabs:
            raise SystemExit('Chrome/CDP did not start')
        ws = websocket.create_connection(tabs[0]['webSocketDebuggerUrl'], timeout=20)
        seq = [0]

        def call(method, params=None):
            seq[0] += 1
            rid = seq[0]
            ws.send(json.dumps({'id': rid, 'method': method, 'params': params or {}}))
            while True:
                data = json.loads(ws.recv())
                if data.get('id') == rid:
                    if 'error' in data:
                        raise RuntimeError(f'{method}: {data["error"]}')
                    return data
                events.append(data)

        def ev(expr):
            r = call('Runtime.evaluate', {'expression': expr, 'returnByValue': True, 'awaitPromise': True})
            return r.get('result', {}).get('result', {}).get('value')

        call('Page.enable')
        call('Runtime.enable')
        call('DOM.enable')
        call('CSS.enable')
        call('Profiler.enable')
        call('Emulation.setDeviceMetricsOverride', {'width': 390, 'height': 844, 'deviceScaleFactor': 1, 'mobile': True})
        call('CSS.startRuleUsageTracking')
        call('Profiler.startPreciseCoverage', {'callCount': True, 'detailed': True})
        call('Page.navigate', {'url': HTTP})
        time.sleep(2.0)
        for i, route in enumerate(ROUTES):
            ev(f"location.hash = {json.dumps(route)}; true")
            time.sleep(0.35)
            # exercise disclosures and menu without changing route
            ev("document.querySelectorAll('details').forEach(d => d.open = true); true")
            if i == 0:
                ev("(() => { const q=document.getElementById('search-input'); if(q){q.value='charging'; q.dispatchEvent(new Event('input',{bubbles:true}));} return true; })()")
                time.sleep(0.4)
                ev("(() => { const b=document.getElementById('clear'); if(b) b.click(); return true; })()")
                ev("document.getElementById('menu-toggle')?.click(); true")
                time.sleep(0.2)
                ev("document.getElementById('menu-toggle')?.click(); true")
                ev("[...document.querySelectorAll('.tab')].forEach(t => { if(!t.hidden) t.click(); }); true")
                ev("document.getElementById('theme-toggle')?.click(); true")
                time.sleep(0.2)
        time.sleep(0.5)
        usage = call('CSS.stopRuleUsageTracking').get('result', {}).get('ruleUsage', [])
        sheets = {}
        for e in events:
            if e.get('method') == 'CSS.styleSheetAdded':
                h = e['params'].get('header')
                if h and ('sourceURL' in h or h.get('isInline')):
                    sheets[h['styleSheetId']] = h
        css = {}
        for sid, h in sheets.items():
            try:
                text = call('CSS.getStyleSheetText', {'styleSheetId': sid}).get('result', {}).get('text', '')
            except RuntimeError:
                continue
            if h.get('origin') == 'regular' and len(text) > 1000:
                css[sid] = text
        print('stylesheets:', [(sid, len(t)) for sid, t in css.items()])
        for sid, text in css.items():
            rules = [u for u in usage if u['styleSheetId'] == sid]
            unused_bytes = sum(u['endOffset'] - u['startOffset'] for u in rules if not u['used'])
            used_bytes = sum(u['endOffset'] - u['startOffset'] for u in rules if u['used'])
            print(f'sheet {sid}: used={used_bytes} unused={unused_bytes} total={len(text)}')
            chunks = []
            for u in sorted(rules, key=lambda u: u['startOffset']):
                if not u['used']:
                    snippet = text[u['startOffset']:u['endOffset']].strip()
                    chunks.append(snippet)
            if chunks:
                print('UNUSED RULES:')
                for c in chunks:
                    print('  ' + c[:240].replace('\n', ' '))
        cov = call('Profiler.takePreciseCoverage').get('result', {})
        for script in cov.get('result', []):
            if 'index.html' in script.get('url', '') or script.get('url', '') == '':
                total = 0
                unused = 0
                for fn in script.get('functions', []):
                    for r in fn.get('ranges', []):
                        ln = r['endOffset'] - r['startOffset']
                        total += ln
                        if r['count'] == 0:
                            unused += ln
                print('JS script', script.get('url'), 'covered-range bytes', total, 'uncovered', unused)
    finally:
        try:
            chrome.terminate()
        except Exception:
            pass
        try:
            server.terminate()
        except Exception:
            pass

if __name__ == '__main__':
    main()
