"""Standalone axe-core 4.10.2 accessibility audit for added content guides/flows (2026-12-25).
Run from project root after npm run build:
  python -I scripts/phase06-axe-check.py
Serves dist/ and drives headless Chrome via CDP. axe-core is downloaded to
docs/phase-06/evidence/axe/axe.min.js (not a project dependency, not shipped).
"""
import json
import os
import subprocess
import tempfile
import time
import urllib.request

import websocket

AXE = 'docs/phase-06/evidence/axe/axe.min.js'
OUT = 'docs/content/evidence/axe-content-report.json'
PORT = 19289
BASE = 'http://127.0.0.1:14191/'
CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'

ROUTES = [
    ('iphone13-guide-step1', '#/devices/phones/apple-iphone-13/problems/p-iphone13-port/guide'),
    ('iphone13-guide-step3', '#/devices/phones/apple-iphone-13/problems/p-iphone13-port/guide/steps/3'),
    ('iphone13-guide-step3-light', '#/devices/phones/apple-iphone-13/problems/p-iphone13-port/guide/steps/3', 'light'),
    ('iphone13-guide-step7', '#/devices/phones/apple-iphone-13/problems/p-iphone13-port/guide/steps/7'),
    ('galaxys23-guide-step1', '#/devices/phones/samsung-galaxy-s23/problems/p-galaxys23-port/guide'),
    ('galaxys23-guide-step1-light', '#/devices/phones/samsung-galaxy-s23/problems/p-galaxys23-port/guide', 'light'),
    ('galaxys23-guide-step5', '#/devices/phones/samsung-galaxy-s23/problems/p-galaxys23-port/guide/steps/5'),
    ('galaxys23-diag-question', '#/devices/phones/samsung-galaxy-s23/problems/p-galaxys23-port/diagnose'),
    ('galaxys23-diag-stop', '#/devices/phones/samsung-galaxy-s23/problems/p-galaxys23-port/diagnose/y'),
    ('galaxys23-diag-service', '#/devices/phones/samsung-galaxy-s23/problems/p-galaxys23-port/diagnose/n/n/none/still'),
    ('pixel7-guide-step1', '#/devices/phones/google-pixel-7/problems/p-pixel7-port/guide'),
    ('pixel7-guide-step4', '#/devices/phones/google-pixel-7/problems/p-pixel7-port/guide/steps/4'),
    ('macbook-guide-step1', '#/devices/laptops/apple-macbook-air-m1/problems/p-mba-m1-battery/guide'),
    ('macbook-guide-step4', '#/devices/laptops/apple-macbook-air-m1/problems/p-mba-m1-battery/guide/steps/4'),
    ('airpods-guide-step1', '#/devices/headphones/apple-airpods-pro-2/problems/p-airpods2-charge/guide'),
    ('airpods-guide-step6', '#/devices/headphones/apple-airpods-pro-2/problems/p-airpods2-charge/guide/steps/6'),
]


def marker_for(name):
    if '-diag-question' in name:
        return "document.getElementById('diag-state-heading')?.getClientRects().length > 0 && !!document.querySelector('input[type=radio]')"
    if '-diag-' in name:
        return "document.querySelector('.guide-outcome')?.getClientRects().length > 0 && !!document.getElementById('diag-state-heading')"
    return "document.querySelector('.guide-step-title')?.getClientRects().length > 0 && !!document.querySelector('.guide-illustration svg')"


def main():
    axe_src = open(AXE, encoding='utf-8').read()
    server = subprocess.Popen(['python', '-m', 'http.server', '14191', '--bind', '127.0.0.1', '--directory', 'dist'],
                              stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    chrome = subprocess.Popen([
        CHROME, '--headless=new', '--disable-gpu', '--disable-dev-shm-usage', '--no-first-run',
        '--no-default-browser-check', f'--remote-debugging-port={PORT}', '--remote-allow-origins=*',
        '--user-data-dir=' + tempfile.mkdtemp(prefix='repairiq-axe-').replace('\\', '/'), 'about:blank'],
        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    failures = []
    results = {}
    try:
        for _ in range(40):
            try:
                urllib.request.urlopen(BASE, timeout=1).read(1)
                tabs = [t for t in json.load(urllib.request.urlopen(f'http://localhost:{PORT}/json', timeout=1))
                        if t.get('type') == 'page']
                if tabs:
                    break
            except Exception:
                pass
            time.sleep(0.5)
        ws = websocket.create_connection(tabs[0]['webSocketDebuggerUrl'], timeout=30)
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

        def ev(expression, await_promise=False):
            res = call('Runtime.evaluate', {'expression': expression, 'returnByValue': True,
                                            'awaitPromise': await_promise})
            r = res.get('result', {})
            if r.get('exceptionDetails'):
                raise RuntimeError('Runtime.evaluate: ' + json.dumps(r['exceptionDetails'])[:800])
            return r.get('result', {}).get('value')

        call('Page.enable')
        call('Runtime.enable')
        call('Emulation.setDeviceMetricsOverride', {'width': 390, 'height': 844, 'deviceScaleFactor': 1, 'mobile': True})
        for route in ROUTES:
            name, hash_value = route[0], route[1]
            theme = route[2] if len(route) > 2 else 'dark'
            call('Page.navigate', {'url': 'about:blank'})
            time.sleep(0.3)
            call('Page.navigate', {'url': BASE + hash_value})
            marker = marker_for(name)
            rendered = False
            for _ in range(120):
                if ev(f'document.readyState === "complete" && ({marker})'):
                    rendered = True
                    break
                time.sleep(0.1)
            if not rendered:
                print(f'{name}: ROUTE-NOT-RENDERED')
                failures.append((name, 'route-not-rendered', 'critical'))
                results[name] = {'error': 'route-not-rendered'}
                continue
            time.sleep(0.2)
            if theme == 'light':
                ev("(() => { const s = document.createElement('style'); s.textContent = '*,*::before,*::after{transition:none!important;animation:none!important}'; document.head.appendChild(s); document.documentElement.setAttribute('data-theme','light'); return true; })()")
                time.sleep(0.25)
            ev(axe_src)
            report = ev("""axe.run(document, { resultTypes: ['violations','incomplete','passes'] }).then(r => ({
              violations: r.violations.map(v => ({id: v.id, impact: v.impact, help: v.help,
                tags: v.tags, nodes: v.nodes.slice(0, 5).map(n => n.target.join(' ') + ' :: ' + n.failureSummary)})),
              incomplete: r.incomplete.map(v => ({id: v.id, impact: v.impact, node_count: v.nodes.length,
                nodes: v.nodes.slice(0, 8).map(n => ({target: n.target.join(' '), summary: n.failureSummary}))})),
              passes: r.passes.length, rules: Object.keys(axe.getRules()).length,
              version: axe.version }))""", await_promise=True)
            results[name] = report
            print(f"{name}: violations={len(report['violations'])} incomplete={len(report['incomplete'])} passes={report['passes']} rules={report['rules']}")
            for v in report['violations']:
                print('  VIOLATION', v['id'], v['impact'], '-', v['help'], '| nodes:', len(v['nodes']))
                failures.append((name, v['id'], v['impact']))
        print('axe-version:', report['version'])
        print('axe-routes-tested:', len(ROUTES))
        print('axe-total-violations:', len(failures))
        print('axe-failures:', json.dumps(failures))
        with open(OUT, 'w', encoding='utf-8') as fh:
            json.dump({'tool': 'axe-core ' + report['version'], 'date': '2026-12-26',
                       'viewport': '390x844 mobile emulation, headless Chrome',
                       'routes': results}, fh, indent=2)
        print('axe-report:', OUT)
        if failures:
            raise SystemExit(f'axe violations found: {failures}')
    finally:
        chrome.terminate()
        server.terminate()


if __name__ == '__main__':
    main()
