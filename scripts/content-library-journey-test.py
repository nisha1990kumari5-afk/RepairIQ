"""REPAIRIQ content-library browser checks (2026-12-25).
Run from project root: npm run build && python -I -u scripts/content-library-journey-test.py
Serves dist/ and drives headless Chrome via CDP. Headless software rendering is not
physical-device, screen-reader or human verification proof.
"""
import base64
import json
import os
import subprocess
import tempfile
import time
import urllib.request
import websocket

PORT = 19270
HTTP = 'http://127.0.0.1:14180/'
LIMIT = 5000000
OUT = os.path.join('docs', 'content', 'evidence')

GUIDES = [
    ('iphone13', '#/devices/phones/apple-iphone-13/problems/p-iphone13-port/guide', 7),
    ('galaxys23', '#/devices/phones/samsung-galaxy-s23/problems/p-galaxys23-port/guide', 5),
    ('pixel7', '#/devices/phones/google-pixel-7/problems/p-pixel7-port/guide', 4),
    ('macbook-air-m1', '#/devices/laptops/apple-macbook-air-m1/problems/p-mba-m1-battery/guide', 4),
    ('airpods-pro-2', '#/devices/headphones/apple-airpods-pro-2/problems/p-airpods2-charge/guide', 6),
]
GALAXY_PROBLEM = '#/devices/phones/samsung-galaxy-s23/problems/p-galaxys23-port'
GALAXY_DIAG = GALAXY_PROBLEM + '/diagnose'

STATE_JS = """(() => {
  const g = document.getElementById('guide-root');
  const s = document.querySelector('.guide-safety');
  const src = document.querySelector('.guide-sources');
  return {
    heading: document.getElementById('guide-heading')?.textContent || '',
    status: document.querySelector('.guide-status')?.textContent || '',
    progress: document.querySelector('.guide-progress')?.textContent || '',
    step: document.querySelector('.guide-step-title')?.textContent || '',
    safetyVisible: !!s && s.getClientRects().length > 0 && !s.closest('details'),
    warnings: s ? s.querySelectorAll('.guide-warnings li').length : 0,
    stops: s ? [...s.querySelectorAll('h3')].some(h => h.textContent.includes('Stop conditions')) : false,
    svg: !!document.querySelector('.guide-illustration svg'),
    fallback: !!document.querySelector('.illus-fallback'),
    caption: document.querySelector('.guide-illustration figcaption')?.textContent || '',
    completion: (() => {
      const c = document.querySelector('.guide-completion');
      return !!c && c.getClientRects().length > 0 && c.textContent.includes('Expected result') && c.textContent.includes('If the problem remains');
    })(),
    sourceLinks: src ? [...src.querySelectorAll('a')].filter(a => a.href.startsWith('https://')).length : 0,
    sourceUrls: src ? [...src.querySelectorAll('a')].map(a => a.href) : [],
    verifiedClaim: (document.querySelector('.guide-status')?.textContent || '').includes('Guide status: VERIFIED'),
    next: !!document.querySelector('.guide-nav .btn-primary'),
    focus: document.activeElement?.id || ''
  };
})()"""

DIAG_JS = """(() => {
  const out = document.querySelector('.guide-outcome');
  return {
    heading: document.getElementById('diag-state-heading')?.textContent || '',
    focus: document.activeElement?.id || '',
    status: document.querySelector('.guide-status')?.textContent || '',
    question: document.getElementById('diag-state-heading')?.textContent?.startsWith('Any heat') || false,
    stopNote: document.querySelector('.guide-step-stop')?.textContent || '',
    kind: out ? out.querySelector('.micro-label')?.textContent || '' : '',
    body: out ? out.textContent.replace(/\\s+/g, ' ').trim() : '',
    guideLinks: [...document.querySelectorAll('.problem-actions a')].filter(a => (a.getAttribute('href') || '').includes('/guide')).length,
    live: document.getElementById('diag-live')?.textContent || ''
  };
})()"""


def main():
    os.makedirs(OUT, exist_ok=True)
    size = os.path.getsize(os.path.join('dist', 'index.html'))
    server = subprocess.Popen(
        ['python', '-m', 'http.server', '14180', '--bind', '127.0.0.1', '--directory', 'dist'],
        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    chrome = subprocess.Popen([
        'C:/Program Files/Google/Chrome/Application/chrome.exe',
        '--headless=new', '--disable-gpu', '--disable-dev-shm-usage', '--no-first-run',
        '--no-default-browser-check', f'--remote-debugging-port={PORT}', '--remote-allow-origins=*',
        '--user-data-dir=' + tempfile.mkdtemp(prefix='repairiq-cl-cdp-').replace('\\', '/'),
        'about:blank'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    events, failures, requests = [], [], []
    try:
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
        else:
            raise SystemExit('content-library: page server or Chrome CDP did not start in 20s')
        ws = websocket.create_connection(tabs[0]['webSocketDebuggerUrl'], timeout=15)
        sequence = [0]

        def call(method, params=None):
            sequence[0] += 1
            rid = sequence[0]
            ws.send(json.dumps({'id': rid, 'method': method, 'params': params or {}}))
            while True:
                data = json.loads(ws.recv())
                if data.get('id') == rid:
                    if 'error' in data:
                        raise RuntimeError(f'{method}: {data["error"]}')
                    return data
                events.append(data)
                if data.get('method') == 'Network.requestWillBeSent':
                    requests.append(data.get('params', {}).get('request', {}).get('url', ''))

        def ev(expression):
            resp = call('Runtime.evaluate', {'expression': expression, 'returnByValue': True, 'awaitPromise': True})
            result = resp.get('result', {})
            if result.get('exceptionDetails'):
                raise RuntimeError('evaluate: ' + json.dumps(result['exceptionDetails'])[:800])
            return result.get('result', {}).get('value')

        def wait_for(expression, timeout=10):
            deadline = time.time() + timeout
            while time.time() < deadline:
                if ev(expression):
                    return
                time.sleep(0.1)
            raise RuntimeError('timed out waiting for: ' + expression)

        def check(name, condition, detail=''):
            ok = bool(condition)
            print(f'{name}:', 'PASS' if ok else 'FAIL', detail)
            if not ok:
                failures.append(name)

        def shot(name):
            resp = call('Page.captureScreenshot', {'format': 'png'})
            data = resp.get('result', {}).get('data')
            if not data:
                raise RuntimeError(f'screenshot failed: {name}')
            with open(os.path.join(OUT, name), 'wb') as fh:
                fh.write(base64.b64decode(data))

        def go(fragment):
            ev(f"location.hash = {json.dumps(fragment)}")
            time.sleep(0.35)

        call('Page.enable')
        call('Runtime.enable')
        call('Network.enable')
        call('Log.enable')
        call('Emulation.setDeviceMetricsOverride', {'width': 390, 'height': 844, 'deviceScaleFactor': 1, 'mobile': True})
        ev(f"location.href = '{HTTP}'")
        wait_for("document.getElementById('hero-title') !== null")
        time.sleep(0.4)
        check('cl-build-under-hard-gate', size <= LIMIT, f'{size} <= {LIMIT}')
        dist_files = []
        for root, _, names in os.walk('dist'):
            dist_files.extend(os.path.join(root, n) for n in names)
        assets = [f for f in dist_files if f.replace('\\', '/').startswith('dist/assets/')]
        total = sum(os.path.getsize(f) for f in dist_files)
        layout_ok = (os.path.isfile(os.path.join('dist', 'index.html'))
                     and all(f.replace('\\', '/').startswith(('dist/index.html', 'dist/assets/')) for f in dist_files)
                     and all(os.path.getsize(f) <= 5000000 for f in assets) and total <= 15000000)
        check('cl-dist-multi-asset-gates', layout_ok, f'files={len(dist_files)} assets={len(assets)} total={total}')

        for name, route, steps in GUIDES:
            go(route)
            wait_for("!!document.getElementById('guide-heading')")
            s = ev(STATE_JS)
            check(f'cl-{name}-pending-status', 'PENDING VERIFICATION' in s['status'] and 'not yet checked and approved' in s['status'] and not s['verifiedClaim'], json.dumps({k: s[k] for k in ['status', 'verifiedClaim']}))
            check(f'cl-{name}-safety-visible', s['safetyVisible'] and s['warnings'] >= 2 and s['stops'], json.dumps({k: s[k] for k in ['safetyVisible', 'warnings', 'stops']}))
            check(f'cl-{name}-step1', s['progress'] == f'Step 1 of {steps}' and s['svg'] and not s['fallback'] and len(s['caption']) > 10 and s['next'] and s['focus'] == 'guide-heading', json.dumps({k: s[k] for k in ['progress', 'svg', 'fallback', 'focus']}))
            check(f'cl-{name}-sources', s['sourceLinks'] >= 1, f"{s['sourceLinks']} links")
            shot(f'guide-{name}-step1-390x844.png')
            for i in range(2, steps + 1):
                go(route + f'/steps/{i}')
                wait_for(f"document.querySelector('.guide-progress')?.textContent === 'Step {i} of {steps}' && !!document.querySelector('.guide-step-title') && !!document.querySelector('.guide-illustration svg')")
                step = ev(STATE_JS)
                check(f'cl-{name}-step-{i}', step['progress'] == f'Step {i} of {steps}' and step['svg'] and not step['fallback'] and len(step['caption']) > 10 and 'PENDING VERIFICATION' in step['status'], json.dumps({k: step[k] for k in ['progress', 'svg', 'fallback', 'caption', 'status']}))
            go(route + f'/steps/{steps}')
            wait_for("!!document.querySelector('.guide-completion')")
            last = ev(STATE_JS)
            check(f'cl-{name}-completion', last['completion'] and 'Step ' in last['progress'], json.dumps({k: last[k] for k in ['progress', 'completion']}))

        # Galaxy S23 diagnostic flow UI outcomes (direct trails, valid engine states)
        go(GALAXY_DIAG)
        wait_for("!!document.getElementById('diag-state-heading') && (document.getElementById('diag-live')?.textContent || '').startsWith('Question')")
        d0 = ev(DIAG_JS)
        check('cl-galaxy-diag-entry', d0['question'] and 'PENDING VERIFICATION' in d0['status'] and d0['focus'] == 'diag-state-heading' and d0['live'] == 'Question 1 of up to 4', json.dumps({k: d0[k] for k in ['question', 'status', 'focus', 'live']}))
        shot('diag-galaxys23-question1-390x844.png')
        outcomes = [
            ('/y', 'Stop - safety first', 'Stop', 0),
            ('/n/y', 'Stop - damaged or blocked port', 'Stop', 0),
            ('/n/n/ok', 'Charging normally again', 'Resolved', 0),
            ('/n/n/none/notyet', 'Next safe checks', 'Safe check', 1),
            ('/n/n/none/still', 'Contact Samsung service', 'Service', 1),
            ('/n/n/none/port', 'Stop - damaged or blocked port', 'Stop', 0),
            ('/n/n/u', 'Not enough information', 'Limited', 1),
        ]
        for trail, title, kind, links in outcomes:
            go(GALAXY_DIAG + trail)
            wait_for("!!document.querySelector('.guide-outcome') && (document.getElementById('diag-live')?.textContent || '').startsWith('Outcome:')")
            d = ev(DIAG_JS)
            check(f'cl-galaxy-diag{trail.replace("/", "-")}', d['heading'] == title and d['kind'] == kind and d['guideLinks'] == links and 'PENDING VERIFICATION' in d['status'] and d['live'] == f'Outcome: {kind}', json.dumps({k: d[k] for k in ['heading', 'kind', 'guideLinks', 'status', 'live']}))
            if trail == '/y':
                shot('diag-galaxys23-stop-390x844.png')
            if trail == '/n/n/none/still':
                shot('diag-galaxys23-service-390x844.png')

        # Problem page should expose both guide and diagnostic on Galaxy S23
        go(GALAXY_PROBLEM)
        wait_for("!!document.getElementById('problem-heading')")
        acts = ev("({title: document.getElementById('problem-heading').textContent, chips: [...document.querySelectorAll('.problem-actions .guide-status-chip')].map(n => n.textContent).join(' | '), links: [...document.querySelectorAll('.problem-actions a')].map(a => a.getAttribute('href'))})")
        check('cl-galaxy-problem-actions', acts['title'] == 'Charging port issue' and any('/guide' in x for x in acts['links']) and any('/diagnose' in x for x in acts['links']) and 'Pending human verification' in acts['chips'], json.dumps(acts))

        time.sleep(0.3)
        bad = [r for r in requests if not r.startswith(HTTP) and not r.startswith('data:')]
        console_errors = [e for e in events if e.get('method') == 'Runtime.exceptionThrown']
        check('cl-no-external-requests', bad == [], str(bad[:3]))
        check('cl-no-runtime-exceptions', console_errors == [], str(len(console_errors)))
        print('content-library-journey-failures:', len(failures), failures)
        if failures:
            raise SystemExit(1)
    finally:
        try:
            ws.close()
        except Exception:
            pass
        chrome.terminate()
        server.terminate()


if __name__ == '__main__':
    main()
