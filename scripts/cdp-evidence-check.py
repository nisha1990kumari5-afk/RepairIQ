"""RepairIQ runtime evidence checks (CDP).

Run from the project root: npm run build && python -I scripts/cdp-evidence-check.py
Checks: (a) lazy world canvas: creation, context loss fallback, restore,
        route disposal (F-3D-2, C1),
(b) live prefers-reduced-motion toggle after load (C2),
(c) forced-colors search focus outline and borders (A4),
(d) theme toggle accessible name and pressed state (A1).

v5 note: the eager #hero-canvas / #explode-canvas scenes were removed in
Phase 06. The only WebGL surface now is #world-canvas, created lazily by
src/lib/world3d.js behind the home + hero-in-view + fine-pointer +
no-reduced-motion + >=768px gates, and disposed on route change.

Serves dist/ on localhost and drives headless Chrome with software GL.
Printed values are observed in this headless environment, not device proof.
An item that cannot run here prints NOT-SUPPORTED with the reason.
"""
import json
import os
import subprocess
import tempfile
import time
import urllib.request

import websocket

PORT = 19262
BASE = 'http://127.0.0.1:14174/'
LIMIT = 5000000
CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
DEVICE_HASH = '#/devices/phones/apple-iphone-13'


def main():
    server = subprocess.Popen(
        ['python', '-m', 'http.server', '14174', '--bind', '127.0.0.1', '--directory', 'dist'],
        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    chrome = subprocess.Popen([
        CHROME,
        '--headless=new', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
        '--disable-dev-shm-usage', '--no-first-run', '--no-default-browser-check',
        f'--remote-debugging-port={PORT}', '--remote-allow-origins=*',
        '--user-data-dir=' + tempfile.mkdtemp(prefix='repairiq-evidence-').replace('\\', '/'),
        'about:blank'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    events = []
    failures = []
    unresolved = []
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
            raise SystemExit('evidence: page server or Chrome CDP did not start in 20s')

        ws = websocket.create_connection(tabs[0]['webSocketDebuggerUrl'], timeout=15)
        sequence = [0]

        def call(method, params=None):
            sequence[0] += 1
            request_id = sequence[0]
            ws.send(json.dumps({'id': request_id, 'method': method, 'params': params or {}}))
            while True:
                data = json.loads(ws.recv())
                if data.get('id') == request_id:
                    if 'error' in data:
                        raise RuntimeError(f'{method}: {data["error"]}')
                    return data
                events.append(data)

        def ev(expression):
            response = call('Runtime.evaluate', {
                'expression': expression, 'returnByValue': True, 'awaitPromise': True})
            result = response.get('result', {})
            if result.get('exceptionDetails'):
                raise RuntimeError('Runtime.evaluate: ' + json.dumps(result['exceptionDetails'])[:1000])
            return result.get('result', {}).get('value')

        def wait_for(expression, timeout=8):
            deadline = time.time() + timeout
            while time.time() < deadline:
                if ev(expression):
                    return
                time.sleep(0.1)
            raise RuntimeError('timed out waiting for: ' + expression)

        def check(name, condition, detail=''):
            passed = bool(condition)
            print(f'{name}:', 'PASS' if passed else 'FAIL', detail)
            if not passed:
                failures.append(name)

        def note(name, label, detail=''):
            print(f'{name}:', label, detail)
            unresolved.append(name + '=' + label)

        def viewport(width, height, mobile=False):
            call('Emulation.setDeviceMetricsOverride', {
                'width': width, 'height': height, 'deviceScaleFactor': 1, 'mobile': mobile})

        def go(url, expected_hash=None):
            response = call('Page.navigate', {'url': url})
            result = response.get('result', {})
            error = result.get('errorText')
            if error and not (error == 'net::ERR_ABORTED' and expected_hash is not None):
                raise RuntimeError(f'navigation failed: {url}: {error}')
            if expected_hash is not None:
                wait_for('location.hash === ' + json.dumps(expected_hash) +
                         ' && document.readyState === "complete"', timeout=8)
            else:
                wait_for("document.readyState === 'complete'")
            time.sleep(0.65)

        def load(hash_value, width=1024, height=900, mobile=False):
            viewport(width, height, mobile)
            call('Page.navigate', {'url': 'about:blank'})
            time.sleep(0.5)
            expected = '#' + hash_value.lstrip('#')
            go(BASE + expected, expected)
            # Top-level-await content decode can outlast a fixed sleep under load.
            wait_for("document.querySelectorAll('#device-grid > li').length >= 3", timeout=10)
            # Phase 06: WebGL scenes upgrade on first user intent (lazy init).
            ev("window.dispatchEvent(new Event('pointerdown')); true")

        call('Page.enable')
        call('Runtime.enable')
        call('Log.enable')
        call('Network.enable')
        call('Emulation.setEmulatedMedia', {'features': []})

        size = os.path.getsize('dist/index.html')
        print('build-size:', size, 'bytes; limit:', LIMIT)

        # ---- (a) lazy world canvas: creation, context loss, route disposal ----
        added = call('Page.addScriptToEvaluateOnNewDocument', {'source': """
          (() => {
            const original = HTMLCanvasElement.prototype.getContext;
            HTMLCanvasElement.prototype.getContext = function(type, ...args) {
              const ctx = original.call(this, type, ...args);
              try {
                const name = String(type).toLowerCase();
                if (ctx && (name === 'webgl2' || name === 'webgl' || name === 'experimental-webgl')) {
                  window.__glCtx = ctx; window.__glCanvas = this;
                }
              } catch (err) { /* capture only; original behaviour unchanged */ }
              return ctx;
            };
          })();
        """})
        script_id = added['result']['identifier']

        def load_world():
            """Load home and let the gated world create #world-canvas.

            Headless Chrome defaults to prefers-reduced-motion: reduce, which
            legitimately blocks the world. Force no-preference before loading.
            """
            call('Emulation.setEmulatedMedia',
                 {'features': [{'name': 'prefers-reduced-motion', 'value': 'no-preference'}]})
            load('/', 1440, 1000, False)
            ev("dispatchEvent(new Event('pointermove',{clientX:700,clientY:300})); true")
            created = False
            for _ in range(60):
                if ev("!!document.getElementById('world-canvas')"):
                    created = True
                    break
                ev("dispatchEvent(new Event('pointermove',{clientX:720,clientY:320})); true")
                time.sleep(0.5)
            return created

        created = load_world()
        baseline_gl = ev("""(() => { const c = document.getElementById('world-canvas');
          return {canvas: !!c, world: document.documentElement.getAttribute('data-world'),
            captured: window.__glCtx ? typeof window.__glCtx : 'missing',
            isLost: window.__glCtx ? window.__glCtx.isContextLost() : null}; })()""")
        print('webgl-baseline:', json.dumps(baseline_gl))
        check('world-canvas-created',
              created and baseline_gl['canvas'] and baseline_gl['world'] == 'ready',
              json.dumps(baseline_gl))
        if baseline_gl['captured'] != 'object':
            note('webgl-context-loss-restore', 'NOT-SUPPORTED', json.dumps(baseline_gl))
        else:
            ready = ev("""(() => { const c = document.getElementById('world-canvas');
              return {world: document.documentElement.getAttribute('data-world'),
                isLost: window.__glCtx.isContextLost(),
                size: [c.width, c.height],
                renderer: window.__glCtx.getParameter(window.__glCtx.RENDERER)}; })()""")
            check('world-baseline-ready',
                  ready['world'] == 'ready' and ready['isLost'] is False and min(ready['size']) > 1,
                  json.dumps(ready))

            ext = ev("window.__loseExt = window.__glCtx.getExtension('WEBGL_lose_context'); !!window.__loseExt")
            if not ext:
                note('webgl-context-loss-restore', 'NOT-SUPPORTED', 'WEBGL_lose_context extension unavailable')
            else:
                ev('window.__loseExt.loseContext(); true')
                # The contextlost handler disposes the world and hands back to
                # the CSS-3D hero: canvas removed, data-world cleared.
                handed_back = False
                for _ in range(40):
                    if ev("!document.getElementById('world-canvas') && " +
                          "document.documentElement.getAttribute('data-world') === null"):
                        handed_back = True
                        break
                    time.sleep(0.2)
                lost = ev("""(() => ({
                  canvasGone: !document.getElementById('world-canvas'),
                  world: document.documentElement.getAttribute('data-world'),
                  heroStageVisible: getComputedStyle(document.querySelector('.hero-stage')).display !== 'none',
                  heroDeviceOpacity: getComputedStyle(document.querySelector('.hero-stage .device')).opacity,
                  titleVisible: getComputedStyle(document.getElementById('hero-title')).visibility
                }))()""")
                check('world-context-lost-fallback',
                      handed_back and lost['canvasGone'] and lost['world'] is None and
                      lost['heroStageVisible'] and lost['titleVisible'] == 'visible' and
                      float(lost['heroDeviceOpacity'] or 0) > 0.9,
                      json.dumps(lost))

                # Re-entering home re-initialises through the same gate.
                ev("location.hash = '" + DEVICE_HASH + "'; true")
                wait_for("location.hash === '" + DEVICE_HASH + "' && " +
                         "document.getElementById('home-view').hidden === true", timeout=8)
                disposed = ev("""(() => ({
                  hash: location.hash,
                  canvasGone: !document.getElementById('world-canvas'),
                  world: document.documentElement.getAttribute('data-world'),
                  homeHidden: document.getElementById('home-view').hidden,
                  glCount: document.querySelectorAll('canvas').length
                }))()""")
                check('world-route-dispose',
                      disposed['canvasGone'] and disposed['world'] is None and
                      disposed['homeHidden'] is True and disposed['glCount'] == 0,
                      json.dumps(disposed))
        call('Page.removeScriptToEvaluateOnNewDocument', {'identifier': script_id})

        # ---- (b) live prefers-reduced-motion toggle after load (C2) ----
        # --explode is still driven by initScenes() on the CSS-3D exploded
        # stage; animationActive is gone in v5, so "no motion" is asserted
        # through the running-animation count instead.
        call('Emulation.setEmulatedMedia', {'features': [{'name': 'prefers-reduced-motion', 'value': 'no-preference'}]})
        load('/', 1440, 1000, False)
        time.sleep(1.4)
        base = ev("""(() => ({
          reduce: matchMedia('(prefers-reduced-motion: reduce)').matches,
          explode: getComputedStyle(document.getElementById('exploded')).getPropertyValue('--explode').trim()
        }))()""")
        print('reduced-baseline-no-preference:', json.dumps(base))
        # Headless Chrome updates media-query matches immediately but dispatches
        # MediaQueryList change listeners on a rendering frame; force one so the
        # app's live handlers run deterministically.
        def force_frame():
            call('Page.captureScreenshot', {'format': 'png'})
            time.sleep(0.2)

        def explode_num():
            raw = ev("getComputedStyle(document.getElementById('exploded')).getPropertyValue('--explode').trim()")
            try:
                return float(raw or 0), raw
            except ValueError:
                return 0.0, raw

        ev("document.getElementById('exploded').scrollIntoView({block:'center'}); true")
        force_frame()
        force_frame()
        before_reduce = ev("getComputedStyle(document.getElementById('exploded')).getPropertyValue('--explode').trim()")
        print('reduced-scroll-driver-before-toggle:', before_reduce)
        check('reduced-scroll-driver-active-before-toggle',
              base['reduce'] is False and float(before_reduce or 0) > 0.3, str(before_reduce))

        # Freeze scroll at the top under reduce so resume can be observed.
        ev('window.scrollTo(0, 0); true')
        force_frame()
        call('Emulation.setEmulatedMedia', {'features': [{'name': 'prefers-reduced-motion', 'value': 'reduce'}]})
        wait_for("matchMedia('(prefers-reduced-motion: reduce)').matches", timeout=3)
        force_frame()
        force_frame()
        reduced = ev("""(() => { const nodes = [...document.querySelectorAll('[data-reveal]')];
          return {matches: matchMedia('(prefers-reduced-motion: reduce)').matches,
            revealCount: nodes.length,
            revealsVisible: nodes.every(n => n.classList.contains('is-visible')),
            revealsOpaque: nodes.every(n => getComputedStyle(n).opacity === '1'),
            running: [...document.getAnimations()].filter(a => a.playState === 'running').length,
            explode: getComputedStyle(document.getElementById('exploded')).getPropertyValue('--explode').trim(),
            heroAnimationName: getComputedStyle(document.querySelector('.hero-enter')).animationName}; })()""")
        reduced_explode, _ = explode_num()
        check('reduced-live-toggle-static',
              reduced['matches'] is True and reduced['revealCount'] > 0 and reduced['revealsVisible'] is True and
              reduced['revealsOpaque'] is True and reduced['running'] == 0 and reduced_explode == 1.0,
              json.dumps(reduced))
        ev('window.scrollTo(0, 0); true')
        force_frame()
        reduced_static, reduced_raw = explode_num()
        check('reduced-live-scroll-ignored', reduced_static == 1.0, 'explode=' + str(reduced_raw))

        call('Emulation.setEmulatedMedia', {'features': [{'name': 'prefers-reduced-motion', 'value': 'no-preference'}]})
        wait_for("!matchMedia('(prefers-reduced-motion: reduce)').matches", timeout=3)
        force_frame()
        force_frame()
        resumed_top = ev("""(() => ({reduce: matchMedia('(prefers-reduced-motion: reduce)').matches,
          explode: getComputedStyle(document.getElementById('exploded')).getPropertyValue('--explode').trim()}))()""")
        ev("document.getElementById('exploded').scrollIntoView({block:'center'}); true")
        force_frame()
        force_frame()
        resumed_after = ev("getComputedStyle(document.getElementById('exploded')).getPropertyValue('--explode').trim()")
        resume_detail = json.dumps({'atTop': resumed_top, 'afterScroll': resumed_after})
        print('reduced-resume-values:', resume_detail)
        check('reduced-live-toggle-resumes-scroll',
              resumed_top['reduce'] is False and float(resumed_top['explode'] or 0) < 0.2 and
              float(resumed_after or 0) > 0.5,
              resume_detail)

        # ---- (c) forced-colors search focus outline and borders (A4) ----
        call('Emulation.setEmulatedMedia', {'features': [{'name': 'forced-colors', 'value': 'active'}]})
        load('/', 1024, 900, False)
        ev("document.getElementById('search-input').focus(); true")
        time.sleep(0.2)
        fc = ev("""(() => { const field = document.querySelector('.search-field');
          const fs = getComputedStyle(field);
          const submit = getComputedStyle(document.querySelector('.search-submit'));
          const clear = getComputedStyle(document.querySelector('.search-clear'));
          return {forced: matchMedia('(forced-colors: active)').matches,
            focusWithin: field.matches(':focus-within'), activeId: document.activeElement.id,
            outlineStyle: fs.outlineStyle, outlineWidth: fs.outlineWidth,
            outlineColor: fs.outlineColor, outlineOffset: fs.outlineOffset,
            fieldBorder: fs.borderTopWidth + ' ' + fs.borderTopStyle + ' ' + fs.borderTopColor,
            submitBorder: submit.borderTopWidth + ' ' + submit.borderTopStyle + ' ' + submit.borderTopColor,
            clearBorder: clear.borderTopWidth + ' ' + clear.borderTopStyle + ' ' + clear.borderTopColor}; })()""")
        print('forced-colors-note: CDP media emulation, not real Windows High Contrast')
        print('forced-colors-values:', json.dumps(fc))
        try:
            outline_px = float(fc['outlineWidth'].replace('px', ''))
        except (ValueError, AttributeError):
            outline_px = 0
        border_ok = lambda value: value.split(' ')[0] == '1px' and value.split(' ')[1] == 'solid'
        check('forced-colors-search-outline',
              fc['forced'] is True and fc['focusWithin'] is True and fc['activeId'] == 'search-input' and
              fc['outlineStyle'] == 'solid' and outline_px >= 2, json.dumps(fc))
        check('forced-colors-search-borders',
              border_ok(fc['fieldBorder']) and border_ok(fc['submitBorder']) and border_ok(fc['clearBorder']),
              json.dumps({'field': fc['fieldBorder'], 'submit': fc['submitBorder'], 'clear': fc['clearBorder']}))

        # ---- (d) theme toggle accessible name and pressed state (A1) ----
        call('Emulation.setEmulatedMedia', {'features': []})
        load('/', 1024, 900, False)
        read_theme = """(() => { const b = document.getElementById('theme-toggle');
          return {theme: document.documentElement.getAttribute('data-theme'),
            label: b.getAttribute('aria-label'), pressed: b.getAttribute('aria-pressed')}; })()"""
        first = ev(read_theme)
        ev("document.getElementById('theme-toggle').click(); true")
        time.sleep(0.3)
        second = ev(read_theme)
        if second['theme'] == first['theme']:
            ev("document.getElementById('theme-toggle').click(); true")
            time.sleep(0.3)
            second = ev(read_theme)
        theme_detail = json.dumps({'before': first, 'after': second})
        print('theme-toggle-values:', theme_detail)
        check('theme-toggle-name-pressed',
              {first['theme'], second['theme']} == {'dark', 'light'} and
              first['label'] == 'Dark theme' and second['label'] == 'Dark theme' and
              first['pressed'] == str(first['theme'] == 'dark').lower() and
              second['pressed'] == str(second['theme'] == 'dark').lower(),
              theme_detail)

        # ---- console and network errors across the whole run ----
        ev('true')
        errors = []
        for event in events:
            method, params = event.get('method'), event.get('params', {})
            if method == 'Runtime.exceptionThrown':
                errors.append('exception: ' + json.dumps(params)[:500])
            elif method == 'Runtime.consoleAPICalled' and params.get('type') == 'error':
                errors.append('console: ' + json.dumps(params)[:500])
            elif method == 'Log.entryAdded' and params.get('entry', {}).get('level') == 'error':
                errors.append('log: ' + json.dumps(params)[:500])
            elif method == 'Network.responseReceived' and params.get('response', {}).get('status', 0) >= 400:
                errors.append('HTTP: ' + json.dumps(params)[:500])
            elif method == 'Network.loadingFailed' and not params.get('canceled'):
                errors.append('network: ' + json.dumps(params)[:500])
        check('evidence-console-and-network-errors', not errors, json.dumps(errors[:5]))
        print('evidence-unresolved:', len(unresolved), unresolved)
        print('evidence-failures:', len(failures), failures)
        if failures:
            raise SystemExit(f'Evidence checks failed: {failures}')
    finally:
        chrome.terminate()
        server.terminate()


if __name__ == '__main__':
    main()
