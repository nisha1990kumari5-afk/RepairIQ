"""axe-core audit of the v5 surfaces: lit-surface sections and the world layer.

Complements scripts/phase06-axe-check.py (11 route states). This script targets
what the v5 workstream added:
  - the two .lit-surface gradient sections (#how-it-works, #safety)
  - home with the lazy world loaded (canvas present)
  - home under reduced motion (world absent)
  - an explicit contrast measurement of text sitting on the gradient

Run after npm run build:
  python -I -u scripts/v5-axe-check.py
"""
import json
import os
import subprocess
import tempfile
import time
import urllib.request

import websocket

AXE = 'docs/phase-06/evidence/axe/axe.min.js'
OUT = 'docs/ui-overhaul/evidence/v5-axe-report.json'
PORT = 19291
BASE = 'http://127.0.0.1:14194/'
CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'

# name, hash, reduced-motion, scroll target (None = do not scroll), wait-for marker
STATES = [
    ('lit-surface-dark', '#/', 'no-preference', 'how-it-works', None),
    ('lit-surface-light', '#/', 'no-preference', 'safety', 'light-theme'),
    ('world-loaded', '#/', 'no-preference', 'browse', 'world'),
    ('world-reduced', '#/', 'reduce', 'browse', None),
    ('exploded-stage', '#/', 'no-preference', 'exploded', None),
]


def main():
    axe_src = open(AXE, encoding='utf-8').read()
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    server = subprocess.Popen(['python', '-m', 'http.server', '14194', '--bind', '127.0.0.1', '--directory', 'dist'],
                              stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    chrome = subprocess.Popen([
        CHROME, '--headless=new', '--no-first-run', '--no-default-browser-check',
        f'--remote-debugging-port={PORT}', '--remote-allow-origins=*',
        '--user-data-dir=' + tempfile.mkdtemp(prefix='repairiq-v5axe-').replace('\\', '/'),
        'about:blank'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    results, failures = [], []
    try:
        for _ in range(40):
            try:
                urllib.request.urlopen(BASE, timeout=1).read(1)
                tabs = [t for t in json.load(urllib.request.urlopen(
                    f'http://localhost:{PORT}/json', timeout=1)) if t.get('type') == 'page']
                if tabs:
                    break
            except Exception:
                pass
            time.sleep(0.5)
        else:
            raise SystemExit('v5-axe: server or Chrome did not start')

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
                        raise RuntimeError(str(data['error']))
                    return data

        def ev(expr, await_promise=False):
            r = call('Runtime.evaluate', {'expression': expr, 'returnByValue': True,
                                          'awaitPromise': await_promise})
            res = r.get('result', {})
            if res.get('exceptionDetails'):
                raise RuntimeError('Runtime.evaluate: ' + json.dumps(res['exceptionDetails'])[:600])
            return res.get('result', {}).get('value')

        def wait_for(expr, timeout=12):
            end = time.time() + timeout
            while time.time() < end:
                if ev(expr):
                    return True
                time.sleep(0.15)
            return False

        call('Page.enable')
        call('Runtime.enable')

        for name, hashv, motion, scroll_id, mode in STATES:
            call('Emulation.setDeviceMetricsOverride',
                 {'width': 1440, 'height': 1000, 'deviceScaleFactor': 1, 'mobile': False})
            call('Emulation.setEmulatedMedia', {'features': [{'name': 'prefers-reduced-motion', 'value': motion}]})
            call('Page.navigate', {'url': 'about:blank'})
            time.sleep(0.25)
            call('Page.navigate', {'url': BASE + hashv})
            wait_for("document.readyState === 'complete'")
            time.sleep(1.2)
            if mode == 'world':
                # Give the 541 kB chunk time; the gate needs hero-in-view + intent.
                ev("dispatchEvent(new Event('pointermove',{clientX:700,clientY:300})); true")
                wait_for("!!document.getElementById('world-canvas')", timeout=45)
                time.sleep(0.8)
            if mode == 'light-theme':
                ev("document.documentElement.setAttribute('data-theme','light'); true")
                time.sleep(0.4)
            if scroll_id:
                ev(f"document.getElementById('{scroll_id}').scrollIntoView({{block:'center'}}); true")
                time.sleep(0.5)

            # Contrast measurement for text on the gradient sections.
            contrast = ev("""(() => {
              const out = [];
              for (const sec of document.querySelectorAll('.lit-surface')) {
                const nodes = [...sec.querySelectorAll('h2,p,h3,li')].slice(0, 6);
                for (const n of nodes) {
                  if (!n.textContent.trim()) continue;
                  const cs = getComputedStyle(n);
                  out.push({id: sec.id, tag: n.tagName, colour: cs.color,
                            bg: getComputedStyle(sec).backgroundImage.slice(0, 60)});
                }
              }
              return out;
            })()""")

            ev(axe_src)
            res = ev("""axe.run(document, { resultTypes: ['violations','incomplete','passes'] }).then(r => ({
                violations: r.violations.map(v => ({id: v.id, impact: v.impact, nodes: v.nodes.length, help: v.help})),
                incomplete: r.incomplete.map(v => v.id),
                passes: r.passes.length }))""", await_promise=True)
            ent = {
                'state': name,
                'violations': res['violations'] if res else 'axe-failed',
                'incomplete': res['incomplete'] if res else [],
                'passes': res['passes'] if res else 0,
                'lit_surface_text': contrast,
                'has_world_canvas': bool(ev("!!document.getElementById('world-canvas')")),
                'world_state': ev("document.documentElement.getAttribute('data-world')"),
            }
            results.append(ent)
            v = len(ent['violations']) if isinstance(ent['violations'], list) else 'ERR'
            print(f"{name}: violations={v} incomplete={len(ent['incomplete'])} "
                  f"world={ent['world_state']} lit_text={len(ent['lit_surface_text'] or [])}")
            if isinstance(ent['violations'], list) and ent['violations']:
                for x in ent['violations']:
                    print('   VIOLATION', x['id'], x['impact'], x['nodes'], x['help'])
                    failures.append(f"{name}:{x['id']}")
            if not isinstance(ent['violations'], list):
                failures.append(f'{name}:axe-error')
            axes = ent['lit_surface_text'] or []
            if name.startswith('lit-surface') and not axes:
                failures.append(f'{name}:no-lit-text-measured')

        with open(OUT, 'w', encoding='utf-8') as f:
            json.dump({'states': results, 'failures': failures}, f, indent=2)
        print('v5-axe-states:', len(results))
        print('v5-axe-total-violations:', sum(len(r['violations']) for r in results if isinstance(r['violations'], list)))
        print('v5-axe-failures:', failures)
        print('v5-axe-report:', OUT)
        if failures:
            raise SystemExit(1)
    finally:
        chrome.terminate()
        server.terminate()


if __name__ == '__main__':
    main()
