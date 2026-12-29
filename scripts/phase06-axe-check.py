"""Standalone axe-core 4.10.2 accessibility audit (Phase 06).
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
OUT = 'docs/phase-06/evidence/axe/axe-report.json'
PORT = 19288
BASE = 'http://127.0.0.1:14190/'
CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'

ROUTES = [
    ('home-dark', '#/'),
    ('home-light', '#/'),
    ('device', '#/devices/phones/apple-iphone-13'),
    ('problem-guided', '#/devices/phones/apple-iphone-13/problems/p-iphone13-port'),
    ('problem-unguided', '#/devices/phones/apple-iphone-13/problems/p-iphone13-screen'),
    ('guide-step1', '#/devices/phones/apple-iphone-13/problems/p-iphone13-port/guide'),
    ('guide-step7', '#/devices/phones/apple-iphone-13/problems/p-iphone13-port/guide/steps/7'),
    ('diagnostic-question', '#/devices/phones/apple-iphone-13/problems/p-iphone13-port/diagnose'),
    ('diagnostic-stop', '#/devices/phones/apple-iphone-13/problems/p-iphone13-port/diagnose/y'),
    ('diagnostic-service', '#/devices/phones/apple-iphone-13/problems/p-iphone13-port/diagnose/n/n/none/still/y/still'),
    ('notfound', '#/does-not-exist'),
]


def marker_for(name):
    if name.startswith('home'):
        return "document.getElementById('hero-title')?.getClientRects().length > 0 && document.querySelectorAll('#device-grid > li').length >= 3"
    if name == 'device':
        return "document.getElementById('device-heading')?.getClientRects().length > 0"
    if name.startswith('problem-'):
        return "document.getElementById('problem-heading')?.getClientRects().length > 0"
    if name == 'diagnostic-question':
        return "document.getElementById('diag-state-heading')?.getClientRects().length > 0 && !!document.querySelector('input[type=radio]')"
    if name.startswith('diagnostic-'):
        return "document.querySelector('.guide-outcome')?.getClientRects().length > 0"
    if name == 'notfound':
        return "document.getElementById('notfound-heading')?.getClientRects().length > 0"
    return "document.querySelector('.guide-step-title')?.getClientRects().length > 0 && !!document.querySelector('.guide-illustration svg')"


def main():
    axe_src = open(AXE, encoding='utf-8').read()
    server = subprocess.Popen(['python', '-m', 'http.server', '14190', '--bind', '127.0.0.1', '--directory', 'dist'],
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
        for name, hash_value in ROUTES:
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
                continue
            time.sleep(0.2)
            if name == 'home-light':
                ev("(() => { const s = document.createElement('style'); s.textContent = '*,*::before,*::after{transition:none!important;animation:none!important}'; document.head.appendChild(s); document.documentElement.setAttribute('data-theme','light'); return true; })()")
                time.sleep(0.2)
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
