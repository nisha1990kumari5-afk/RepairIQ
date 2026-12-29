"""REPAIRIQ Phase 05 Quality & Safety browser checks.
Run from the project root: npm run build && python -I -u scripts/phase05-journey-test.py
Serves dist/ and drives headless Chrome via CDP. Screenshots go to
docs/phase-05/evidence/. Headless emulation is not physical-device, screen-reader
or human proof. Width sweeps are CSS-width breakpoint coverage (incl. the
640/320 widths a 1280 px window yields at 200%/400% zoom, and a 320x200
short-height case); they are NOT real browser-zoom proof.
"""
import base64
import json
import os
import subprocess
import tempfile
import time
import urllib.request
import websocket

PORT = 19266
HTTP = 'http://127.0.0.1:14178/'
LIMIT = 5000000
DEVICE = '#/devices/phones/apple-iphone-13'
PROBLEM = DEVICE + '/problems/p-iphone13-port'
GUIDE = PROBLEM + '/guide'
DIAG_STOP = PROBLEM + '/diagnose/y'
EMPTY_PROBLEM = DEVICE + '/problems/p-iphone13-screen'
OUT = os.path.join('docs', 'phase-05', 'evidence')

HEADING_JS = """(() => {
  const hs = [...document.querySelectorAll('h1,h2,h3,h4')]
    .filter(n => n.getClientRects().length && !n.closest('[hidden]'));
  const levels = hs.map(n => Number(n.tagName[1]));
  let skip = false;
  for (let i = 1; i < levels.length; i++) if (levels[i] > levels[i-1] + 1) skip = true;
  return {levels, skip, first: levels[0] || 0, h1: levels.filter(l => l === 1).length,
    texts: hs.map(n => n.tagName + ':' + n.textContent.trim().slice(0, 40))};
})()"""

WIDTH_JS = """(() => ({
  sw: document.documentElement.scrollWidth,
  iw: window.innerWidth,
  fileInputs: document.querySelectorAll('input[type=file]').length,
  safetyVisible: (() => { const s = document.querySelector('.guide-safety');
    return s ? s.getClientRects().length > 0 && !s.closest('details') : null; })(),
  stopVisible: (() => { const s = document.querySelector('.guide-step-stop');
    return s ? s.getClientRects().length > 0 : null; })(),
  pending: (document.querySelector('.guide-status')?.textContent || '').includes('PENDING VERIFICATION'),
  photoCopy: document.body.innerText.includes('does not offer photo assistance'),
  outcomeGuideLinks: [...document.querySelectorAll('.guide-outcome a')].filter(a => (a.getAttribute('href') || '').includes('/guide')).length,
  outcomeText: document.querySelector('.guide-outcome')?.textContent.replace(/\\s+/g, ' ').trim().slice(0, 120) || '',
}))()"""


def main():
    os.makedirs(OUT, exist_ok=True)
    size = os.path.getsize(os.path.join('dist', 'index.html'))
    server = subprocess.Popen(
        ['python', '-m', 'http.server', '14178', '--bind', '127.0.0.1', '--directory', 'dist'],
        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    chrome = subprocess.Popen([
        'C:/Program Files/Google/Chrome/Application/chrome.exe',
        '--headless=new', '--disable-gpu', '--disable-dev-shm-usage', '--no-first-run', '--no-default-browser-check',
        f'--remote-debugging-port={PORT}', '--remote-allow-origins=*',
        '--user-data-dir=' + tempfile.mkdtemp(prefix='repairiq-p5-cdp-').replace('\\', '/'),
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
            raise SystemExit('phase05: page server or Chrome CDP did not start in 20s')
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

        def wait_for(expression, timeout=8):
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

        def emulate(width, height):
            call('Emulation.setDeviceMetricsOverride',
                 {'width': width, 'height': height, 'deviceScaleFactor': 1, 'mobile': width < 768})

        def shot(name):
            resp = call('Page.captureScreenshot', {'format': 'png'})
            data = resp.get('result', {}).get('data')
            if not data:
                raise RuntimeError(f'screenshot failed: {name}')
            with open(os.path.join(OUT, name), 'wb') as fh:
                fh.write(base64.b64decode(data))

        def go(fragment):
            ev(f"location.hash = '{fragment}'")
            time.sleep(0.4)

        call('Page.enable')
        call('Runtime.enable')
        call('Network.enable')
        call('Log.enable')
        emulate(390, 844)
        ev(f"location.href = '{HTTP}'")
        wait_for("document.getElementById('hero-title') !== null")
        time.sleep(0.5)

        check('p5-build-size-under-gate', size <= LIMIT, f'{size} <= {LIMIT}')
        dist_files = []
        for root, _, names in os.walk('dist'):
            dist_files.extend(os.path.join(root, n) for n in names)
        assets = [f for f in dist_files if f.replace('\\', '/').startswith('dist/assets/')]
        total = sum(os.path.getsize(f) for f in dist_files)
        layout_ok = (os.path.isfile(os.path.join('dist', 'index.html'))
                     and all(f.replace('\\', '/').startswith(('dist/index.html', 'dist/assets/')) for f in dist_files)
                     and all(os.path.getsize(f) <= 5000000 for f in assets) and total <= 15000000)
        check('p5-dist-multi-asset-gates', layout_ok, f'files={len(dist_files)} assets={len(assets)} total={total}')

        h = ev(HEADING_JS)
        check('p5-home-heading-order', h and not h['skip'] and h['first'] == 1 and h['h1'] == 1, str(h['levels']))
        w = ev(WIDTH_JS)
        check('p5-no-photo-input-home', w['fileInputs'] == 0, str(w['fileInputs']))
        check('p5-photo-copy-honest', w['photoCopy'], '')

        go(DEVICE)
        wait_for("document.getElementById('device-heading') !== null && !document.getElementById('device-view').hidden")
        h = ev(HEADING_JS)
        check('p5-device-heading-order', h and not h['skip'] and h['first'] == 1 and h['h1'] == 1, str(h['levels']))

        go(PROBLEM)
        wait_for("document.getElementById('problem-heading') !== null && !document.getElementById('problem-view').hidden")
        h = ev(HEADING_JS)
        check('p5-problem-heading-order', h and not h['skip'] and h['first'] == 1 and h['h1'] == 1, str(h['levels']))
        w = ev(WIDTH_JS)
        check('p5-problem-pending-status', w['pending'], '')
        check('p5-no-photo-input-problem', w['fileInputs'] == 0, '')
        shot('problem-390.png')

        go(EMPTY_PROBLEM)
        time.sleep(0.5)
        h = ev(HEADING_JS)
        check('p5-unguided-heading-order', h and not h['skip'] and h['first'] == 1 and h['h1'] == 1, str(h['levels']))

        go(GUIDE)
        wait_for("document.getElementById('guide-heading') !== null && !document.getElementById('guide-view').hidden")
        h = ev(HEADING_JS)
        check('p5-guide-heading-order', h and not h['skip'] and h['first'] == 1 and h['h1'] == 1, str(h['levels']))
        w = ev(WIDTH_JS)
        check('p5-guide-safety-visible', w['safetyVisible'] is True, str(w['safetyVisible']))
        check('p5-guide-stop-visible', w['stopVisible'] is True, str(w['stopVisible']))
        check('p5-guide-pending-status', w['pending'], '')
        shot('guide-step1-390.png')

        go(GUIDE + '/steps/7')
        wait_for("document.getElementById('guide-view').hidden === false")
        time.sleep(0.4)
        h = ev(HEADING_JS)
        check('p5-guide-final-heading-order', h and not h['skip'] and h['first'] == 1 and h['h1'] == 1, str(h['levels']))
        shot('guide-step7-390.png')

        go(DIAG_STOP)
        wait_for("document.querySelector('.guide-outcome') !== null")
        w = ev(WIDTH_JS)
        check('p5-diag-stop-no-guide-link', w['outcomeGuideLinks'] == 0, str(w['outcomeGuideLinks']))
        check('p5-diag-stop-outcome', 'unplug only if safe' in w['outcomeText'], w['outcomeText'][:80])
        h = ev(HEADING_JS)
        check('p5-diag-stop-heading-order', h and not h['skip'] and h['first'] == 1 and h['h1'] == 1, str(h['levels']))
        shot('diagnostic-stop-390.png')

        go('#/no-such-route')
        time.sleep(0.5)
        h = ev(HEADING_JS)
        check('p5-notfound-heading-order', h and not h['skip'] and h['first'] == 1 and h['h1'] == 1, str(h['levels']))

        emulate(390, 844)
        go(PROBLEM + '/diagnose')
        wait_for("document.getElementById('diag-state-heading') !== null")
        h = ev(HEADING_JS)
        check('p5-diag-question-heading-order', h and not h['skip'] and h['first'] == 1 and h['h1'] == 1, str(h['levels']))
        w = ev(WIDTH_JS)
        check('p5-diag-question-pending', w['pending'], '')

        emulate(1024, 768)
        go(GUIDE)
        wait_for("document.getElementById('guide-heading') !== null && !document.getElementById('guide-view').hidden")
        h = ev(HEADING_JS)
        check('p5-guide-desktop-heading-order', h and not h['skip'] and h['first'] == 1 and h['h1'] == 1, str(h['levels']))

        ELEMENT_JS = """(() => [...document.querySelectorAll('#guide-view *, #problem-view *')]
          .filter(n => { const r = n.getClientRects()[0]; return r && r.width > 0 && r.right > window.innerWidth + 1 && r.left < window.innerWidth; })
          .map(n => n.tagName + '.' + (n.className.baseVal !== undefined ? '' : n.className)).slice(0, 5))()"""
        for route, label in [(GUIDE, 'guide'), (PROBLEM, 'problem')]:
            for width, height in [(360, 800), (430, 900)]:
                emulate(width, height)
                go(route)
                time.sleep(0.35)
                bad = ev(ELEMENT_JS)
                check(f'p5-{label}-element-overflow-{width}x{height}', not bad, str(bad))

        for route, label in [(GUIDE, 'guide'), (PROBLEM, 'problem')]:
            for width, height in [(320, 700), (320, 200), (360, 800), (430, 900), (640, 400), (820, 600), (1024, 768), (1440, 900)]:
                emulate(width, height)
                go(route)
                time.sleep(0.35)
                w = ev(WIDTH_JS)
                check(f'p5-{label}-overflow-{width}x{height}', w['sw'] <= w['iw'] + 1, f"{w['sw']} vs {w['iw']}")

        emulate(390, 844)
        go(DIAG_STOP)
        time.sleep(0.3)
        shot('diagnostic-stop-390-final.png')

        errors = []
        for e in events:
            m = e.get('method', '')
            if m == 'Runtime.exceptionThrown':
                errors.append(str(e.get('params', {}))[:200])
            if m == 'Log.entryAdded' and e.get('params', {}).get('entry', {}).get('level') == 'error':
                errors.append(str(e.get('params', {}))[:200])
        external = [u for u in requests if u and '127.0.0.1' not in u and not u.startswith('data:') and 'localhost' not in u]
        check('p5-no-console-errors', not errors, str(errors[:2]))
        check('p5-no-external-requests', not external, str(external[:3]))
        print('phase05-failures:', len(failures), failures)
        return 1 if failures else 0
    finally:
        try:
            ws.close()
        except Exception:
            pass
        chrome.terminate()
        server.terminate()


if __name__ == '__main__':
    raise SystemExit(main())
