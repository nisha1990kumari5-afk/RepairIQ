"""RepairIQ SwiftShader WebGL readback check (CDP) for the v5 lazy world.

Run from the project root: npm run build && python -I scripts/gl-readback-check.py
Launches headless Chrome with ANGLE/SwiftShader and hooks WebGL2 draw calls to
read back pixels from the default framebuffer of #world-canvas. Verifies:
  - desktop 1440x1000 and 1024x900: #world-canvas is created behind the gate,
    fills the viewport, and renders non-blank pixels;
  - live resize 1024x900 -> 1200x800 resizes the drawing buffer and redraws;
  - mobile 390x844 and desktop reduced-motion: the gate blocks the world and
    the CSS-3D hero fallback stays visible with no canvas.
PASS proves only non-blank software-GL readback. Physical-GPU pixels and
real-device rendering remain UNPROVEN (F-3D-1).
"""
import json
import os
import subprocess
import tempfile
import time
import urllib.request

import websocket

PORT = 19263
BASE = 'http://127.0.0.1:14175/'
CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'

# Instruments WebGL2 draw calls; samples the default framebuffer only
# (render-target passes such as PMREM environment generation are skipped).
HOOK_JS = """(() => {
  if (window.__riqGlHook) return true;
  const P = window.WebGL2RenderingContext && WebGL2RenderingContext.prototype;
  if (!P) return false;
  window.__riqGlHook = true;
  window.__glSamples = 0;
  let calls = 0;
  const sample = (gl) => {
    if (gl.getParameter(gl.FRAMEBUFFER_BINDING)) return;
    const w = gl.canvas.width | 0, h = gl.canvas.height | 0;
    if (w < 2 || h < 2) return;
    const sw = Math.max(1, Math.floor(w * 0.5));
    const sh = Math.max(1, Math.floor(h * 0.3));
    const x = Math.floor((w - sw) / 2);
    const y = Math.floor((h - sh) / 2);
    const buf = new Uint8Array(sw * sh * 4);
    gl.readPixels(x, y, sw, sh, gl.RGBA, gl.UNSIGNED_BYTE, buf);
    const err = gl.getError();
    let opaque = 0;
    const colors = new Set();
    for (let i = 0; i < buf.length; i += 4) {
      if (buf[i + 3] > 12) {
        opaque++;
        colors.add(((buf[i] >> 3) << 10) | ((buf[i + 1] >> 3) << 5) | (buf[i + 2] >> 3));
      }
    }
    window.__glCtx = gl;
    window.__glCanvas = gl.canvas;
    window.__glSamples = ++calls;
    window.__glSample = {w, h, band: [x, y, sw, sh], opaque, total: sw * sh,
      unique: colors.size, calls, glError: err};
  };
  for (const name of ['drawElements', 'drawArrays']) {
    const orig = P[name];
    if (typeof orig !== 'function') continue;
    P[name] = function(...args) {
      const out = orig.apply(this, args);
      try { sample(this); } catch (err) { window.__glHookError = String(err); }
      return out;
    };
  }
  return true;
})()"""


def main():
    server = subprocess.Popen(
        ['python', '-m', 'http.server', '14175', '--bind', '127.0.0.1', '--directory', 'dist'],
        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    chrome = subprocess.Popen([
        CHROME,
        '--headless=new', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
        '--disable-dev-shm-usage', '--no-first-run', '--no-default-browser-check',
        f'--remote-debugging-port={PORT}', '--remote-allow-origins=*',
        '--user-data-dir=' + tempfile.mkdtemp(prefix='repairiq-glreadback-').replace('\\', '/'),
        'about:blank'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    events = []
    failures = []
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
            raise SystemExit('gl-readback: page server or Chrome CDP did not start in 20s')

        ws = websocket.create_connection(tabs[0]['webSocketDebuggerUrl'], timeout=30)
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

        def wait_for(expression, timeout=10):
            deadline = time.time() + timeout
            while time.time() < deadline:
                if ev(expression):
                    return True
                time.sleep(0.1)
            return False

        def check(name, condition, detail=''):
            passed = bool(condition)
            print(f'{name}:', 'PASS' if passed else 'FAIL', detail)
            if not passed:
                failures.append(name)

        def viewport(width, height, mobile):
            call('Emulation.setDeviceMetricsOverride', {
                'width': width, 'height': height, 'deviceScaleFactor': 1, 'mobile': mobile})

        def force_frame():
            call('Page.captureScreenshot', {'format': 'png'})
            time.sleep(0.15)

        def load_home(width, height, mobile):
            viewport(width, height, mobile)
            call('Page.navigate', {'url': 'about:blank'})
            time.sleep(0.35)
            call('Page.navigate', {'url': BASE + '#/'})
            wait_for('location.hash === "#/" && document.readyState === "complete" && '
                     'document.querySelectorAll("#device-grid > li").length >= 3', timeout=12)

        WORLD_JS = """(() => {
          const c = document.getElementById('world-canvas');
          const layer = document.getElementById('world-layer');
          return {
            world: document.documentElement.getAttribute('data-world'),
            canvas: !!c, layer: !!layer, live: !!layer && layer.classList.contains('is-live'),
            size: c ? [c.width, c.height] : null,
            client: c ? [c.clientWidth, c.clientHeight] : null,
            layout: [document.documentElement.clientWidth, document.documentElement.clientHeight],
            sample: window.__glSample || null,
            hookError: window.__glHookError || null,
            gates: {width: innerWidth, cores: navigator.hardwareConcurrency,
              fine: matchMedia('(pointer: fine)').matches,
              reduce: matchMedia('(prefers-reduced-motion: reduce)').matches,
              home: location.hash === '#/' || location.hash === '' || location.hash === '#'}
          };
        })()"""

        call('Page.enable')
        call('Runtime.enable')
        call('Log.enable')
        call('Network.enable')
        added = call('Page.addScriptToEvaluateOnNewDocument', {'source': HOOK_JS})
        hook_id = added['result']['identifier']

        # ---- desktop: world loads, fills viewport, draws non-blank pixels ----
        renderer_info = None
        for width, height in [(1440, 1000), (1024, 900)]:
            label = f'{width}x{height}'
            call('Emulation.setEmulatedMedia',
                 {'features': [{'name': 'prefers-reduced-motion', 'value': 'no-preference'}]})
            load_home(width, height, False)
            ready = wait_for("document.documentElement.getAttribute('data-world') === 'ready' && "
                             "!!document.getElementById('world-canvas')", timeout=20)
            state = ev(WORLD_JS)
            if not ready:
                print(f'gl-world-{label}: FAIL', json.dumps(state)[:600])
                failures.append(f'gl-world-{label}')
                continue
            sample = state['sample'] or {}
            non_blank = sample.get('opaque', 0) > 50 and sample.get('unique', 0) >= 2
            detail = json.dumps({
                'world': state['world'], 'canvas': state['size'], 'client': state['client'],
                'layout': state['layout'], 'sample': sample, 'hookError': state['hookError']})
            # Fixed layer excludes any classic scrollbar; buffer and CSS box
            # both fill the layout viewport (documentElement.clientWidth/Height).
            layout = state['layout']
            check(f'gl-world-{label}',
                  state['world'] == 'ready' and state['canvas'] and state['layer'] and state['live'] and
                  state['size'] == state['client'] == layout and
                  layout[1] == height and 0 <= width - layout[0] <= 24 and
                  sample.get('w') == layout[0] and sample.get('h') == layout[1] and
                  sample.get('glError') == 0 and non_blank, detail)
            if renderer_info is None:
                renderer_info = ev("""(() => { const gl = window.__glCtx;
                  if (!gl) return null;
                  const ext = gl.getExtension('WEBGL_debug_renderer_info');
                  return {version: gl.getParameter(gl.VERSION),
                    vendor: gl.getParameter(gl.VENDOR), renderer: gl.getParameter(gl.RENDERER),
                    unmaskedVendor: ext ? gl.getParameter(ext.UNMASKED_VENDOR_WEBGL) : null,
                    unmaskedRenderer: ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : null}; })()""")
                text = ' '.join(str(v or '') for v in (renderer_info or {}).values()).lower()
                if 'swiftshader' in text:
                    kind = 'software GL (SwiftShader)'
                elif 'llvmpipe' in text or 'software' in text or 'basic render' in text:
                    kind = 'software GL'
                else:
                    kind = 'hardware or unknown GL'
                print('gl-renderer-kind:', kind)
                print('gl-renderer-info:', json.dumps(renderer_info))

            if label == '1024x900':
                # Live viewport resize on the same page: canvas and render follow.
                viewport(1200, 800, False)
                resized = None
                for _ in range(20):
                    force_frame()
                    resized = ev(WORLD_JS)
                    smp = resized['sample'] or {}
                    if (resized['size'] == resized['client'] == resized['layout'] and
                            resized['layout'][1] == 800 and 0 <= 1200 - resized['layout'][0] <= 24 and
                            smp.get('w') == resized['layout'][0] and smp.get('h') == 800):
                        break
                    time.sleep(0.15)
                smp = (resized or {}).get('sample') or {}
                check('gl-world-live-resize-1200x800',
                      resized and resized['size'] == resized['client'] == resized['layout'] and
                      resized['layout'][1] == 800 and 0 <= 1200 - resized['layout'][0] <= 24 and
                      smp.get('w') == resized['layout'][0] and smp.get('h') == 800 and smp.get('opaque', 0) > 50 and
                      smp.get('unique', 0) >= 2 and smp.get('glError') == 0,
                      json.dumps({'size': resized['size'] if resized else None,
                        'client': resized['client'] if resized else None, 'sample': smp})[:500])

        # ---- mobile width: gate blocks world, CSS-3D hero remains ----
        call('Emulation.setEmulatedMedia',
             {'features': [{'name': 'prefers-reduced-motion', 'value': 'no-preference'}]})
        load_home(390, 844, True)
        time.sleep(1.0)
        mobile = ev("""(() => ({
          world: document.documentElement.getAttribute('data-world'),
          canvases: document.querySelectorAll('canvas').length,
          layers: document.querySelectorAll('#world-layer').length,
          heroStage: getComputedStyle(document.querySelector('.hero-stage')).display,
          heroDevice: getComputedStyle(document.querySelector('.hero-stage .device')).opacity,
          title: getComputedStyle(document.getElementById('hero-title')).visibility}))()""")
        check('gl-world-mobile-gated-css-fallback',
              mobile['world'] is None and mobile['canvases'] == 0 and mobile['layers'] == 0 and
              mobile['heroStage'] != 'none' and float(mobile['heroDevice'] or 0) > 0.9 and
              mobile['title'] == 'visible', json.dumps(mobile))

        # ---- desktop + reduced motion: gate blocks world, CSS-3D hero remains ----
        call('Emulation.setEmulatedMedia',
             {'features': [{'name': 'prefers-reduced-motion', 'value': 'reduce'}]})
        load_home(1440, 1000, False)
        time.sleep(1.2)
        reduced = ev("""(() => ({
          reduce: matchMedia('(prefers-reduced-motion: reduce)').matches,
          world: document.documentElement.getAttribute('data-world'),
          canvases: document.querySelectorAll('canvas').length,
          layers: document.querySelectorAll('#world-layer').length,
          heroStage: getComputedStyle(document.querySelector('.hero-stage')).display,
          heroDevice: getComputedStyle(document.querySelector('.hero-stage .device')).opacity,
          heroAnimation: getComputedStyle(document.querySelector('.hero-enter')).animationName,
          explode: getComputedStyle(document.getElementById('exploded')).getPropertyValue('--explode').trim()}))()""")
        check('gl-world-reduced-motion-gated-css-fallback',
              reduced['reduce'] is True and reduced['world'] is None and reduced['canvases'] == 0 and
              reduced['layers'] == 0 and reduced['heroStage'] != 'none' and
              float(reduced['heroDevice'] or 0) > 0.9 and reduced['heroAnimation'] == 'none',
              json.dumps(reduced))

        call('Page.removeScriptToEvaluateOnNewDocument', {'identifier': hook_id})

        # Console and network errors across the run.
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
        check('gl-console-and-network-errors', not errors, json.dumps(errors[:5]))
        print('orientation: UNPROVEN - full-viewport software-GL readback does not prove '
              'physical-GPU pixels or real-device rendering (F-3D-1).')
        print('gl-readback-failures:', len(failures), failures)
        if failures:
            raise SystemExit(f'GL readback checks failed: {failures}')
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
