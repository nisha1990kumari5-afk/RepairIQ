"""Read-only preflight smoke test for the Phase 04 PROTOTYPE in an isolated copy.
Not a production test. Serves a directory containing dist/index.html, drives
headless Chrome via CDP, and checks local-only file selection, removal, cleanup,
observation outcomes and unsupported-problem relinking.

Usage: python -I docs/phase-04/tools/photo_prototype_smoke.py <dir-with-dist>
"""
import json
import os
import subprocess
import sys
import tempfile
import time
import urllib.request
import websocket

PORT = 19269
HTTP_PORT = 14180
CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
BASE = 'http://127.0.0.1:%d/' % HTTP_PORT
PROBLEM = '#/devices/phones/apple-iphone-13/problems/p-iphone13-port'
PHOTO = PROBLEM + '/photo'
UNSUPPORTED_PHOTO = '#/devices/phones/apple-iphone-13/problems/p-iphone13-screen/photo'

PNG_1X1 = (
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Y9ZQmcAAAAASUVORK5CYII='
)


def main():
    root = os.path.abspath(sys.argv[1])
    fixtures = tempfile.mkdtemp(prefix='repairiq-p4-fixtures-')
    import base64
    good = os.path.join(fixtures, 'good.png')
    with open(good, 'wb') as f:
        f.write(base64.b64decode(PNG_1X1))
    corrupt = os.path.join(fixtures, 'broken.png')
    with open(corrupt, 'wb') as f:
        f.write(b'\x89PNG\r\n\x1a\n' + b'not a real image')
    unsupported = os.path.join(fixtures, 'notes.txt')
    with open(unsupported, 'w', encoding='utf-8') as f:
        f.write('not an image')
    oversized = os.path.join(fixtures, 'large.png')
    with open(oversized, 'wb') as f:
        f.write(b'\x89PNG\r\n\x1a\n' + b'\0' * (9 * 1024 * 1024))

    server = subprocess.Popen(
        ['python', '-m', 'http.server', str(HTTP_PORT), '--bind', '127.0.0.1', '--directory', os.path.join(root, 'dist')],
        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    chrome = subprocess.Popen([
        CHROME, '--headless=new', '--disable-gpu', '--disable-dev-shm-usage',
        '--no-first-run', '--no-default-browser-check',
        f'--remote-debugging-port={PORT}', '--remote-allow-origins=*',
        '--user-data-dir=' + tempfile.mkdtemp(prefix='repairiq-p4-smoke-').replace('\\', '/'),
        'about:blank'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    failures = []
    requests = []
    errors = []

    def network_events():
        for e in events:
            if e.get('method') == 'Network.requestWillBeSent':
                requests.append({'url': e['params']['request']['url'], 'method': e['params']['request'].get('method', 'GET')})
            if e.get('method') == 'WebSocket.created':
                requests.append({'url': e['params'].get('url', 'websocket'), 'method': 'WEBSOCKET'})
            if e.get('method') == 'Runtime.exceptionThrown':
                errors.append(e['params']['exceptionDetails'].get('text', 'exception'))

    def check(name, cond, detail=''):
        ok = bool(cond)
        print(f'{name}:', 'PASS' if ok else 'FAIL', detail)
        if not ok:
            failures.append(name)

    try:
        tabs = None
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
        if not tabs:
            raise SystemExit('server or Chrome did not start')
        ws = websocket.create_connection(tabs[0]['webSocketDebuggerUrl'], timeout=20)
        seq = [0]
        events = []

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
            if 'exceptionDetails' in r.get('result', {}):
                raise RuntimeError(json.dumps(r['result']['exceptionDetails'])[:800])
            return r.get('result', {}).get('result', {}).get('value')

        def wait(expr, timeout=8):
            end = time.time() + timeout
            while time.time() < end:
                if ev(expr):
                    return True
                time.sleep(0.1)
            return False

        def load(hash_value):
            call('Page.navigate', {'url': 'about:blank'})
            time.sleep(0.15)
            call('Page.navigate', {'url': BASE + '#' + hash_value.lstrip('#')})
            wait("document.readyState === 'complete' && document.querySelector('#problem-root') !== null", 10)
            time.sleep(0.4)

        def set_file(path):
            doc = call('DOM.getDocument', {'depth': 1})['result']['root']['nodeId']
            node = call('DOM.querySelector', {'nodeId': doc, 'selector': 'input.photo-file'})['result']['nodeId']
            if not node:
                raise RuntimeError('photo file input not found')
            call('DOM.setFileInputFiles', {'nodeId': node, 'files': [path]})
            time.sleep(0.9)

        call('Page.enable')
        call('Runtime.enable')
        call('DOM.enable')
        call('Network.enable')
        call('Page.addScriptToEvaluateOnNewDocument', {'source': '''
          window.__photoUrls = {created: [], revoked: []};
          window.__photoNet = {fetch: 0, xhr: 0, beacon: 0, ws: 0, es: 0};
          const c = URL.createObjectURL; URL.createObjectURL = function(b){ const u = c.call(URL, b); window.__photoUrls.created.push(u); return u; };
          const r = URL.revokeObjectURL; URL.revokeObjectURL = function(u){ window.__photoUrls.revoked.push(u); return r.call(URL, u); };
          const f = window.fetch; if (f) window.fetch = function(){ window.__photoNet.fetch++; return f.apply(this, arguments); };
          const x = XMLHttpRequest.prototype.open; XMLHttpRequest.prototype.open = function(){ window.__photoNet.xhr++; return x.apply(this, arguments); };
          if (navigator.sendBeacon) { const b = navigator.sendBeacon.bind(navigator); navigator.sendBeacon = function(){ window.__photoNet.beacon++; return b.apply(null, arguments); }; }
          const W = window.WebSocket; if (W) { window.WebSocket = function(){ window.__photoNet.ws++; return new W(...arguments); }; window.WebSocket.prototype = W.prototype; }
          const E = window.EventSource; if (E) { window.EventSource = function(){ window.__photoNet.es++; return new E(...arguments); }; window.EventSource.prototype = E.prototype; }
        '''})
        call('Network.setBlockedURLs', {'urls': []})

        load(PROBLEM)
        check('entry-link-on-supported-problem', ev("!!document.querySelector('a[href$=\"/photo\"]')"),
              ev("document.querySelector('a[href$=\"/photo\"]')?.textContent || ''"))
        ev(f"location.hash = {json.dumps(PHOTO)}; true")
        wait("location.hash.endsWith('/photo') && document.getElementById('photo-heading')")
        time.sleep(0.3)
        check('photo-heading', ev("document.getElementById('photo-heading')?.textContent") == 'Photo check')
        check('file-accept-and-no-capture', ev("(() => { const i=document.querySelector('input.photo-file'); return i && i.accept.includes('image/png') && !i.hasAttribute('capture'); })()"))
        check('privacy-copy-visible', ev("document.getElementById('photo-privacy')?.textContent.includes('never uploaded, saved or analysed')"))

        set_file(unsupported)
        check('unsupported-type-rejected', ev("document.getElementById('photo-status')?.textContent.includes('Unsupported type')"))
        set_file(oversized)
        check('oversize-rejected', ev("document.getElementById('photo-status')?.textContent.includes('over 8 MB')"))
        set_file(corrupt)
        check('corrupt-image-rejected', ev("document.getElementById('photo-status')?.textContent.includes('could not be read')"))

        set_file(good)
        check('valid-image-preview-shown', ev("(() => { const i=document.querySelector('.photo-preview'); return i && !i.hidden && i.complete && i.naturalWidth === 1; })()"))
        check('observations-shown-after-load', ev("!document.querySelector('.photo-form').hidden"))
        check('object-url-created', ev("window.__photoUrls.created.length >= 1"), str(ev("window.__photoUrls.created.length")))
        check('no-file-path-or-name-shown', ev("!document.body.innerText.includes('good.png') && !document.documentElement.outerHTML.includes('good.png')"))
        check('no-storage-while-loaded', ev("sessionStorage.length === 0 && Object.keys(localStorage).every(k => k === 'repairiq-theme') && document.cookie === '' && !history.state && (typeof indexedDB.databases === 'function' ? indexedDB.databases().then(d => d.length === 0) : Promise.resolve(true)) && (typeof caches === 'undefined' ? true : caches.keys().then(k => k.length === 0))"))
        ev("[...document.querySelectorAll('.photo-form button')].find(b => b.textContent.includes('Swelling'))?.click(); true")
        time.sleep(0.2)
        check('hazard-observation-shows-stop', ev("document.querySelector('.photo-result')?.textContent.includes('Stop - do not continue')"))
        check('hazard-no-guide-link', ev("!document.querySelector('.photo-result a[href*=guide]')"))
        ev("[...document.querySelectorAll('.photo-form button')].find(b => b.textContent.includes('None visible'))?.click(); true")
        time.sleep(0.2)
        check('unsure-observation-routes-to-diagnostic', ev("document.querySelector('.photo-result')?.textContent.includes('Not enough information') && !!document.querySelector('.photo-result a[href$=\"/diagnose\"]')"))
        ev("[...document.querySelectorAll('button')].find(b => b.textContent === 'Remove photo')?.click(); true")
        time.sleep(0.3)
        check('remove-revokes-object-url', ev("window.__photoUrls.revoked.length >= window.__photoUrls.created.length"))
        check('remove-hides-preview', ev("document.querySelector('.photo-preview').hidden"))
        check('storage-no-photo-data', ev("sessionStorage.length === 0 && Object.keys(localStorage).every(k => k === 'repairiq-theme')"))
        # reload photo and leave by route: URL must be revoked by router cleanup
        set_file(good)
        before = ev("window.__photoUrls.created.length")
        ev("location.hash = '#' + " + json.dumps(PROBLEM[1:]) + "; true")
        time.sleep(0.4)
        check('route-leave-revokes-object-url', ev(f"window.__photoUrls.revoked.length >= {before}"))

        load(UNSUPPORTED_PHOTO)
        wait("location.hash.endsWith('/p-iphone13-screen')")
        time.sleep(0.3)
        check('unsupported-photo-canonicalizes', ev("location.hash.endsWith('/p-iphone13-screen')"), ev("location.hash"))
        check('unsupported-photo-honest-note', ev("document.body.innerText.includes('No photo-based checks for this problem yet.')"))

        # Flush any queued protocol events with one final evaluate call.
        call('Runtime.evaluate', {'expression': '1', 'returnByValue': True})
        network_events()
        # Browser-local blob URLs are not network requests; only the initial document
        # and those local blob GETs are allowed. Any other URL or method is unexpected.
        unexpected = [r for r in requests if not (
            (r['url'] == BASE and r['method'] == 'GET')
            or (r['url'].startswith('blob:') and r['method'] == 'GET')
            or r['url'] == 'about:blank'
        )]
        check('request-allowlist-document-and-local-blobs-only', len(unexpected) == 0, json.dumps(unexpected[:4]))
        check('no-fetch-xhr-beacon-websocket-hooks', ev("window.__photoNet.fetch + window.__photoNet.xhr + window.__photoNet.beacon + window.__photoNet.ws + window.__photoNet.es") == 0)
        check('no-runtime-exceptions', not errors, json.dumps(errors[:3]))
    finally:
        try:
            chrome.terminate()
        except Exception:
            pass
        try:
            server.terminate()
        except Exception:
            pass

    print('photo-prototype-failures:', len(failures), failures)
    raise SystemExit(1 if failures else 0)


if __name__ == '__main__':
    main()
