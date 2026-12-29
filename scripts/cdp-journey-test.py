"""RepairIQ Phase 9 CDP journey and responsive QA.

Run from the project root: npm run build && python scripts/cdp-journey-test.py
Serves dist/ and drives headless Chrome on CDP. Screenshots go to a fresh temp
directory. Browser emulation is not device proof. Home overflow checks exclude
#exploded, which is horizontally clipped by design.
"""
import base64
import json
import os
import socket
import subprocess
import tempfile
import time
import urllib.request

import websocket

PORT = 19261
BASE = 'http://127.0.0.1:14173/'
DEVICE = '/devices/phones/apple-iphone-13'
GUIDE = DEVICE + '/problems/p-iphone13-port/guide'
TOTAL = 7
LIMIT = 5000000


def main():
    screenshot_dir = tempfile.mkdtemp(prefix='repairiq-phase9-screenshots-')
    server = subprocess.Popen(
        ['python', '-m', 'http.server', '14173', '--bind', '127.0.0.1', '--directory', 'dist'],
        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    chrome = subprocess.Popen([
        'C:/Program Files/Google/Chrome/Application/chrome.exe',
        '--headless=new', '--disable-gpu', '--disable-dev-shm-usage', '--no-first-run', '--no-default-browser-check',
        f'--remote-debugging-port={PORT}', '--remote-allow-origins=*',
        '--user-data-dir=' + tempfile.mkdtemp(prefix='repairiq-cdp-').replace('\\', '/'),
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
            raise SystemExit('harness: page server or Chrome CDP did not start in 20s')

        ws = websocket.create_connection(tabs[0]['webSocketDebuggerUrl'], timeout=10)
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

        def wait_for(expression, timeout=6):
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

        def key(name, code, number):
            for event_type in ('keyDown', 'keyUp'):
                call('Input.dispatchKeyEvent', {
                    'type': event_type, 'key': name, 'code': code,
                    'windowsVirtualKeyCode': number, 'nativeVirtualKeyCode': number})

        def go(url, expected_hash=None):
            # A same-document hash change can report ERR_ABORTED even though the
            # router handled it. Treat that specific result as a pending hash
            # change; real navigation failures still raise immediately.
            response = call('Page.navigate', {'url': url})
            result = response.get('result', {})
            error = result.get('errorText')
            if error and not (error == 'net::ERR_ABORTED' and expected_hash is not None):
                raise RuntimeError(f'navigation failed: {url}: {error}')
            if expected_hash is not None:
                try:
                    wait_for('location.hash === ' + json.dumps(expected_hash) +
                             ' && document.readyState === "complete"', timeout=8)
                    return
                except RuntimeError:
                    if not error:
                        raise
            else:
                wait_for("document.readyState === 'complete'")
            time.sleep(0.65)

        def viewport(width, height, mobile=False):
            call('Emulation.setDeviceMetricsOverride', {
                'width': width, 'height': height, 'deviceScaleFactor': 1, 'mobile': mobile})

        def route_ready(hash_value):
            # Top-level await decodes the content blob; readyState alone can precede the first render under load.
            if '/guide' in hash_value:
                return "!document.getElementById('guide-view').hidden && !!document.querySelector('#guide-view .guide-progress')"
            if hash_value.startswith('/devices/'):
                return "!document.getElementById('device-view').hidden && !!document.getElementById('device-heading')"
            return "!document.getElementById('home-view').hidden && !!document.querySelector('#device-grid .device-card')"

        def load(hash_value, width=390, height=844, mobile=True):
            viewport(width, height, mobile)
            call('Page.navigate', {'url': 'about:blank'})
            time.sleep(0.5)
            expected = '#' + hash_value.lstrip('#')
            go(BASE + expected, expected)
            wait_for(route_ready(hash_value), timeout=10)

        def click(selector):
            return ev('(() => { const n = document.querySelector(' + json.dumps(selector) +
                      '); if (!n) return false; n.click(); return true; })()')

        def capture(name):
            response = call('Page.captureScreenshot', {'format': 'png'})
            path = os.path.join(screenshot_dir, name)
            with open(path, 'wb') as output:
                output.write(base64.b64decode(response['result']['data']))
            print('screenshot:', path, os.path.getsize(path), 'bytes')

        def overflow():
            return ev("""(() => {
              const bad = [...document.querySelectorAll('body *')].filter(el => {
                const r = el.getBoundingClientRect(), s = getComputedStyle(el);
                if (!r.width || !r.height || s.display === 'none' || s.visibility === 'hidden') return false;
                if (el.closest('.skip-link, #exploded')) return false;
                return r.right > innerWidth + 1 || r.left < -1;
              }).slice(0, 8).map(el => el.tagName + '.' + el.className + ':' +
                Math.round(el.getBoundingClientRect().left) + '..' + Math.round(el.getBoundingClientRect().right));
              return {scroll: document.documentElement.scrollWidth, body: document.body.scrollWidth,
                      viewport: innerWidth, bad};
            })()""")

        def check_overflow(label):
            value = overflow()
            ok = value['scroll'] <= value['viewport'] + 1 and value['body'] <= value['viewport'] + 1 and not value['bad']
            check(label, ok, json.dumps(value))

        def broken_images():
            return ev("""(() => ({total: document.images.length, broken: [...document.images]
              .filter(i => i.complete && i.naturalWidth === 0).map(i => i.src)}))()""")

        call('Page.enable')
        call('Runtime.enable')
        call('Log.enable')
        call('Network.enable')
        call('Emulation.setEmulatedMedia', {'features': []})

        size = os.path.getsize('dist/index.html')
        print('build-size:', size, 'bytes; limit:', LIMIT)
        check('build-single-file-size', size <= LIMIT, str(size))

        # Normal homepage probe. --disable-gpu does not prove WebGL availability.
        # Phase 06 removed the always-on hero/explode canvases; the v5 world canvas
        # (#world-layer) is lazy and gated. Report whatever canvases exist.
        load('/', 1024, 900, False)
        print('webgl-status:', ev("""(() => { const cs = [...document.querySelectorAll('canvas')];
          return cs.length ? cs.map(c => (c.id || 'canvas') + '=' + (c.dataset.webgl || 'na')).join('|') : 'no-canvas (CSS-3D fallback)'; })()"""))
        capture('home-1024x900.png')

        # Device -> guide, keyboard Next, and browser history.
        load(DEVICE)
        check('device-route', ev("document.getElementById('device-view').hidden === false && document.getElementById('device-heading').textContent === 'iPhone 13'"))
        check('device-guide-link', click('#device-root a[href*="p-iphone13-port/guide"]'))
        wait_for('location.hash === ' + json.dumps('#' + GUIDE) + " && document.querySelector('.guide-progress')?.textContent === 'Step 1 of 7'")
        check('guide-step1-route', ev("document.querySelector('.guide-progress').textContent === 'Step 1 of 7'"))
        ev("document.querySelector('.guide-nav .btn-primary').focus()")
        key('Enter', 'Enter', 13)
        wait_for("location.hash === " + json.dumps('#' + GUIDE + '/steps/2') +
                 " && document.querySelector('.guide-progress')?.textContent === 'Step 2 of 7' && " +
                 "document.activeElement.id === 'guide-step-title'")
        check('keyboard-next-step2', ev("document.querySelector('.guide-progress').textContent === 'Step 2 of 7' && document.activeElement.id === 'guide-step-title'"), ev("document.activeElement.id"))
        ev('history.back()')
        wait_for('location.hash === ' + json.dumps('#' + GUIDE) + " && document.querySelector('.guide-progress')?.textContent === 'Step 1 of 7'")
        check('browser-back-step1', ev("document.querySelector('.guide-progress').textContent === 'Step 1 of 7'"))
        ev('history.forward()')
        wait_for('location.hash === ' + json.dumps('#' + GUIDE + '/steps/2') + " && document.querySelector('.guide-progress')?.textContent === 'Step 2 of 7'")
        check('browser-forward-step2', ev("document.querySelector('.guide-progress').textContent === 'Step 2 of 7'"))

        # Every non-final step has one nav with the expected previous/next links.
        bbox_js = """(() => {
          const svg = document.querySelector('.guide-illustration svg'); if (!svg) return 'nosvg';
          const ts = [...svg.querySelectorAll('text')]; let out = 0, overlap = 0;
          const boxes = ts.map(t => { const b = t.getBBox(); return {x:b.x,y:b.y,r:b.x+b.width,b:b.y+b.height}; });
          boxes.forEach(b => { if (b.x < 1 || b.y < 1 || b.r > 319 || b.b > 199) out += 1; });
          for (let i=0; i<boxes.length; i++) for (let j=i+1; j<boxes.length; j++) {
            const a=boxes[i], b=boxes[j];
            if (a.x < b.r && b.x < a.r && a.y < b.b && b.y < a.b) overlap += 1;
          }
          return out + '|' + overlap + '|' + ts.length;
        })()"""
        for step in range(1, TOTAL + 1):
            hash_value = GUIDE if step == 1 else GUIDE + f'/steps/{step}'
            load(hash_value)
            nav = ev("""(() => { const links = [...document.querySelectorAll('.guide-nav a')]
              .map(a => a.textContent.trim()); return {navCount: document.querySelectorAll('.guide-nav').length,
              links, finish: document.querySelectorAll('.guide-finish').length,
              completion: !!document.querySelector('.guide-completion')}; })()""")
            expected = ['Previous step', 'Finish Guide'] if step == TOTAL else (
                ['Next step'] if step == 1 else ['Previous step', 'Next step'])
            check(f'phase8-nav-step{step}', nav['navCount'] == 1 and nav['links'] == expected and nav['finish'] == (1 if step == TOTAL else 0) and
                  nav['completion'] == (step == TOTAL), json.dumps(nav))
            info = ev("""(() => { const f = document.querySelector('.guide-illustration');
              const svg = f && f.querySelector('svg'); return [!!svg,
              svg ? (svg.getAttribute('aria-label') || '').length : 0,
              f ? (f.querySelector('figcaption')?.textContent || '').length : 0,
              document.querySelector('.guide-safety').closest('details') ? 'INDETAILS' : 'visible',
              f ? f.dataset.revealObserved || '' : ''].join('|'); })()""").split('|')
            bbox = ev(bbox_js).split('|')
            illustration_ok = (info[0] == 'true' and int(info[1]) > 20 and int(info[2]) > 20 and info[3] == 'visible' and
                               bbox[0] == '0' and bbox[1] == '0')
            check(f'm3-step{step}-illustration-safety', illustration_ok, '|'.join(info + bbox))
            ev("document.querySelector('.guide-illustration').scrollIntoView({block:'center'})")
            time.sleep(0.25)
            capture(f'step-{step}-390.png')
        # Final-step Finish Guide contract and reading order.
        load(GUIDE + '/steps/7')
        final = ev("""(() => { const f = document.querySelector('.guide-finish');
          const result = document.querySelector('.guide-completion-result');
          const escalation = document.querySelector('.guide-completion-escalation');
          const links = [...document.querySelectorAll('.guide-nav a')].map(a => a.textContent.trim());
          return {finishCount: document.querySelectorAll('.guide-finish').length,
            finishText: f && f.textContent.trim(), href: f && f.getAttribute('href'),
            links, navCount: document.querySelectorAll('.guide-nav').length,
            nextCount: links.filter(x => x === 'Next step').length,
            inCompletion: !!(f && f.closest('.guide-completion')),
            resultBefore: !!(result && f && (result.compareDocumentPosition(f) & 4)),
            escalationBefore: !!(escalation && f && (escalation.compareDocumentPosition(f) & 4)),
            completion: !!document.querySelector('.guide-completion')}; })()""")
        check('phase8-final-finish-contract', final['finishCount'] == 1 and final['finishText'] == 'Finish Guide' and
              final['href'] == '#' + DEVICE and final['links'] == ['Previous step', 'Finish Guide'] and final['navCount'] == 1 and
              final['nextCount'] == 0 and final['inCompletion'] and final['resultBefore'] and final['escalationBefore'] and final['completion'], json.dumps(final))
        order = ev("""(() => { const top = s => { const n = document.querySelector(s);
          return n ? Math.round(n.getBoundingClientRect().top + scrollY) : -1; };
          return ['.guide-head','.guide-prep','.guide-safety','.guide-engine','.guide-completion','.guide-sources']
            .map(top); })()""")
        check('m3-mobile-order-step6', -1 not in order and all(a < b for a, b in zip(order, order[1:])), str(order))
        check('m3-prep-closed-mobile', ev("document.querySelector('.guide-prep .guide-disclosure').open") is False)
        capture('guide-final-390.png')
        ev("document.querySelector('.guide-nav .btn-secondary').focus()")
        key('Tab', 'Tab', 9)
        focus = ev("""(() => { const a = document.activeElement;
          const s = getComputedStyle(a); return {tag: a.tagName, text: a.textContent,
          finish: a.classList.contains('guide-finish'), focusVisible: a.matches(':focus-visible'),
          outline: s.outlineStyle, width: s.outlineWidth, color: s.outlineColor}; })()""")
        check('keyboard-finish-focus-visible', focus['finish'] and focus['focusVisible'] and focus['outline'] != 'none' and
              float(focus['width'].replace('px', '')) >= 2, json.dumps(focus))
        key('Enter', 'Enter', 13)
        wait_for("location.hash === '#/devices/phones/apple-iphone-13' && " +
                 "!document.getElementById('device-view').hidden && " +
                 "document.activeElement.id === 'device-heading'")
        check('keyboard-finish-destination', ev("location.hash === '#/devices/phones/apple-iphone-13' && !document.getElementById('device-view').hidden && document.activeElement.id === 'device-heading'"))
        ev('history.back()')
        wait_for('location.hash === ' + json.dumps('#' + GUIDE + '/steps/7') + " && !!document.querySelector('.guide-finish')")
        check('finish-browser-back', ev("!!document.querySelector('.guide-finish')"))
        ev('history.forward()')
        wait_for('location.hash === ' + json.dumps('#' + DEVICE) + " && !document.getElementById('device-view').hidden")
        check('finish-browser-forward', ev("!document.getElementById('device-view').hidden"))
        # Unknown and malformed routes must render the not-found view.
        go(BASE + '#/nope/nothing')
        check('invalid-route-notfound', ev("!document.getElementById('notfound-view').hidden && document.activeElement.id === 'notfound-heading'"))
        go(BASE + '#/%E0%A4%A')
        check('malformed-route-notfound', ev("!document.getElementById('notfound-view').hidden"))
        # Search suggestion fit and keyboard selection.
        sug_js = """(() => { const ul = document.getElementById('search-suggestions');
          const opts = [...ul.querySelectorAll('[role="option"], .suggestion')]; if (!opts.length) return 'none';
          const box = ul.getBoundingClientRect(); const fits = box.bottom <= innerHeight + 1 && box.top >= 0;
          let hits = 0; for (const o of opts) { o.scrollIntoView({block:'nearest'}); const r = o.getBoundingClientRect();
          const hit = document.elementFromPoint(r.left+r.width/2, Math.min(innerHeight-1,r.top+r.height/2));
          if (hit && hit.closest('#search-suggestions')) hits += 1; }
          return [opts.length, Math.round(box.bottom), innerHeight, fits, hits].join('|'); })()"""
        for width, height in [(390, 844), (320, 640), (844, 390)]:
            load('/', width, height, True)
            ev("(() => { const i = document.getElementById('search-input'); i.value = 'battery'; " +
               "i.dispatchEvent(new Event('input', {bubbles:true})); })()")
            time.sleep(0.6)
            parts = ev(sug_js).split('|')
            check(f'm3b-suggestions-fit-{width}x{height}', len(parts) == 5 and parts[0] == '5' and parts[3] == 'true' and parts[4] == '5', '|'.join(parts))
        load('/')
        ev("(() => { const i = document.getElementById('search-input'); i.focus(); i.value = 'iPhone 13'; " +
           "i.dispatchEvent(new Event('input', {bubbles:true})); })()")
        time.sleep(0.6)
        key('ArrowDown', 'ArrowDown', 40)
        active = ev("document.getElementById('search-input').getAttribute('aria-activedescendant')")
        check('keyboard-search-arrow', active == 'suggestion-0', str(active))
        key('Enter', 'Enter', 13)
        wait_for('location.hash === ' + json.dumps('#' + DEVICE) + " && !document.getElementById('device-view').hidden")
        check('keyboard-search-enter', ev("!document.getElementById('device-view').hidden"))
        # Existing mobile ordering, route focus, brand, landscape, and 320px checks.
        load('/')
        cat_order = ev("""(() => { const b = document.getElementById('browse'), e = document.getElementById('exploded');
          return (Math.round(b.getBoundingClientRect().top + scrollY) < Math.round(e.getBoundingClientRect().top + scrollY)) + '|' +
            !!(b.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_FOLLOWING); })()""")
        check('m3b-categories-order', cat_order == 'true|true', cat_order)
        ev('window.scrollTo(0, 0)'); time.sleep(0.25); capture('home-390.png')
        ev("document.getElementById('browse').scrollIntoView({block:'start'})"); time.sleep(0.25)
        capture('browse-390.png')
        load(GUIDE)
        check('m3b-home-hidden-on-guide', ev("getComputedStyle(document.getElementById('home-view')).display === 'none' && document.getElementById('home-view').hidden"))
        skip = ev("""(() => { const before = location.hash;
          document.querySelector('.skip-link').click();
          return [before, location.hash, document.activeElement.id,
            !document.getElementById('guide-view').hidden].join('|'); })()""")
        check('phase12-skip-link-guide', skip == f'#{GUIDE}|#{GUIDE}|guide-heading|true', skip)
        check('guide-link', click('.guide-nav .btn-primary'))
        wait_for('location.hash === ' + json.dumps('#' + GUIDE + '/steps/2') + " && document.querySelector('.guide-progress')?.textContent === 'Step 2 of 7'")
        title_top = ev("Math.round(document.querySelector('.guide-step-title').getBoundingClientRect().top)")
        check('m3b-next-heading-position', isinstance(title_top, (int, float)) and 0 <= title_top <= 200, str(title_top))
        ev("location.hash = '#/'")
        wait_for('location.hash === ' + json.dumps('#/') + " && document.activeElement.id === 'hero-title'")
        check('a11y-home-focus', ev("document.activeElement.id") == 'hero-title')
        ev('location.hash = ' + json.dumps('#' + GUIDE))
        wait_for('location.hash === ' + json.dumps('#' + GUIDE) + " && document.activeElement.id === 'guide-heading'")
        check('a11y-guide-focus', ev("document.activeElement.id") == 'guide-heading')
        check('brand-link', click('.brand'))
        wait_for('location.hash === ' + json.dumps('#/') + " && !document.getElementById('home-view').hidden")
        check('brand-home-route', ev("location.hash === '#/' && !document.getElementById('home-view').hidden"))
        load('/')
        ev("(() => { document.getElementById('search-input').value = 'pixel'; })()")
        check('phase12-search-submit-click', click('.search-submit'))
        time.sleep(0.4)
        search_focus = ev("document.activeElement.id + '|' + document.getElementById('browse-status').textContent")
        check('phase12-search-submit-focus', search_focus == 'browse-title|Showing 1 device for “pixel”' and ev("!document.getElementById('browse-clear').hidden"), search_focus)
        check('ui-f2-browse-clear', click('#browse-clear') and ev("document.getElementById('browse-clear').hidden && document.getElementById('browse-status').textContent === 'Showing 3 phones'"))
        # Cross-category submit: default Phones tab + "macbook" switches to Laptops.
        load('/')
        ev("document.getElementById('search-input').value = 'macbook'")
        check('ui-f1-cross-category-submit-click', click('.search-submit'))
        time.sleep(0.4)
        cross = ev("""(() => ({tab: document.querySelector('[role="tab"][aria-selected="true"]').dataset.category,
          name: document.getElementById('device-grid').textContent.includes('MacBook Air'),
          status: document.getElementById('browse-status').textContent, focus: document.activeElement.id}))()""")
        check('ui-f1-cross-category-submit', cross['tab'] == 'laptops' and cross['name'] and 'macbook' in cross['status'].lower() and cross['focus'] == 'browse-title', json.dumps(cross))
        # A3: Tab away closes the combobox; a mouse click on an option still navigates.
        load('/')
        ev("(() => { const i = document.getElementById('search-input'); i.focus(); i.value = 'battery'; " +
           "i.dispatchEvent(new Event('input', {bubbles:true})); })()")
        time.sleep(0.6)
        for _ in range(4): key('Tab', 'Tab', 9)  # clear, submit, scrollable listbox, then outside form
        ack = ev("document.getElementById('search-input').getAttribute('aria-expanded') + '|' + document.getElementById('search-suggestions').hidden")
        check('a3-combobox-closes-on-tab-away', ack == 'false|true', ack)
        ev("(() => { const i = document.getElementById('search-input'); i.focus(); i.value = 'iPhone 13'; " +
           "i.dispatchEvent(new Event('input', {bubbles:true})); })()")
        time.sleep(0.6)
        pt = ev("(() => { const r = document.querySelector('#search-suggestions [role=option]').getBoundingClientRect(); " +
                "return [Math.round(r.left + r.width/2), Math.round(r.top + r.height/2)]; })()")
        for kind in ('mousePressed', 'mouseReleased'):
            call('Input.dispatchMouseEvent', {'type': kind, 'x': pt[0], 'y': pt[1], 'button': 'left', 'clickCount': 1})
        # hash updates synchronously in navigate(); view renders on async hashchange.
        wait_for('location.hash === ' + json.dumps('#' + DEVICE) + " && !document.getElementById('device-view').hidden")
        check('a3-suggestion-mouse-click', ev("!document.getElementById('device-view').hidden"))
        # Out-of-range step hash is canonicalized to the rendered step.
        go(BASE + '#' + GUIDE + '/steps/99')
        time.sleep(0.3)
        check('f-arch-11-step-canonical', ev("location.hash === " + json.dumps('#' + GUIDE + '/steps/7') + " && document.querySelector('.guide-progress')?.textContent === 'Step 7 of 7'"),
              ev("location.hash + '|' + document.querySelector('.guide-progress')?.textContent"))
        load('main')
        # Cold-load #main: router focuses hero-title (router.js:162) but Chrome's
        # native fragment navigation resets activeElement to <body> (diagnosed
        # in Phase 15) — assert the stable contract: home alias, never 404.
        check('phase12-legacy-main-deep-link', ev("location.hash === '#main' && !document.getElementById('home-view').hidden && document.getElementById('notfound-view').hidden"),
                ev("location.hash + '|' + document.activeElement.id + '|' + document.getElementById('home-view').hidden + '|' + document.getElementById('notfound-view').hidden"))
        # R1: short landscape keeps the hero search above the fold.
        for width, height in [(844, 390), (768, 450)]:
            load('/', width, height, True)
            fold = ev("""(() => { const s = document.querySelector('.hero-search').getBoundingClientRect();
              const b = document.getElementById('browse').getBoundingClientRect();
              return [Math.round(s.bottom), innerHeight, getComputedStyle(document.querySelector('.hero-stage')).display,
                Math.round(b.top + scrollY)].join('|'); })()""").split('|')
            check(f'r1-hero-search-fold-{width}x{height}', int(fold[0]) <= int(fold[1]) and fold[2] == 'none' and int(fold[3]) < 700, '|'.join(fold))
        # Home grid columns and overflow at key widths (guard before home checks).
        for width, height, mobile, columns in [(390, 844, True, 1), (768, 1024, False, 2), (1440, 1000, False, 3)]:
            load('/', width, height, mobile)
            cols = ev("getComputedStyle(document.getElementById('device-grid')).gridTemplateColumns.split(' ').length")
            check(f'r3-home-grid-columns-{width}', cols == columns, str(cols))
            check_overflow(f'r3-home-overflow-{width}x{height}')
        load(GUIDE, 844, 390, True)
        land = ev("document.querySelector('.guide-prep .guide-disclosure').open")
        check('m3b-landscape-prep-collapsed', land is False, str(land))
        check('landscape-next-link', click('.guide-nav .btn-primary'))
        wait_for('location.hash === ' + json.dumps('#' + GUIDE + '/steps/2') + " && document.querySelector('.guide-progress')?.textContent === 'Step 2 of 7'")
        land_next = ev("""(() => { const t = document.querySelector('.guide-step-title').getBoundingClientRect();
          const f = document.querySelector('.guide-illustration').getBoundingClientRect();
          return [Math.round(t.top), Math.round(f.top), innerHeight]; })()""")
        check('m3b-landscape-next-visible', 0 <= land_next[0] <= 100 and land_next[1] < land_next[2], str(land_next))
        load(GUIDE + '/steps/2', 320, 700, True)
        button_height = ev("Math.max(...[...document.querySelectorAll('.guide-nav .btn')].map(b => Math.round(b.getBoundingClientRect().height)))")
        check('m3b-320-nav-height', button_height <= 52, str(button_height))
        # Computed columns, overflow, images, and matching screenshots.
        viewports = [(320, 700, True, 1), (390, 844, True, 1), (844, 390, True, 1),
                     (768, 1024, False, 2), (1024, 900, False, 2), (1440, 1000, False, 2)]
        for width, height, mobile, columns in viewports:
            load(GUIDE + '/steps/3', width, height, mobile)
            layout = ev("""(() => { const n = document.querySelector('.guide-step-layout');
              const s = getComputedStyle(n); return {columns: s.gridTemplateColumns,
              count: s.gridTemplateColumns.split(' ').length, width: innerWidth, height: innerHeight}; })()""")
            check(f'phase9-layout-{width}x{height}', layout['count'] == columns, json.dumps(layout))
            check_overflow(f'phase9-overflow-{width}x{height}')
            images = broken_images()
            check(f'phase9-broken-images-{width}x{height}', images['broken'] == [], json.dumps(images))
            ev("document.querySelector('.guide-step-layout').scrollIntoView({block:'center'})")
            time.sleep(0.25)
            capture(f'guide-{width}x{height}.png')
        # Reduced motion: static content, no active scene animation, separated fallback.
        call('Emulation.setEmulatedMedia', {'features': [{'name': 'prefers-reduced-motion', 'value': 'reduce'}]})
        load('/', 1024, 900, False)
        reduced = ev("""(() => ({matches: matchMedia('(prefers-reduced-motion: reduce)').matches,
          reveals: [...document.querySelectorAll('[data-reveal]')].every(n => n.classList.contains('is-visible')),
          heroAnimation: getComputedStyle(document.querySelector('.hero-enter')).animationName,
          scenes: [...document.querySelectorAll('canvas')].map(c => c.dataset.animationActive || null),
          explode: getComputedStyle(document.getElementById('exploded')).getPropertyValue('--explode').trim()}))()""")
        check('phase9-reduced-motion', reduced['matches'] and reduced['reveals'] and
              reduced['heroAnimation'] == 'none' and all(x != 'true' for x in reduced['scenes']) and
              reduced['explode'] == '1', json.dumps(reduced))
        capture('reduced-motion-1024x900.png')
        load(GUIDE + '/steps/7')
        check('phase9-reduced-guide-content', ev("!document.querySelector('.guide-safety').closest('details') && " +
                                                "document.querySelector('.guide-outcome').classList.contains('is-visible')"))
        call('Emulation.setEmulatedMedia', {'features': []})
        # Force only WebGL context creation to fail; preserve Canvas 2D and app code.
        added = call('Page.addScriptToEvaluateOnNewDocument', {'source': """
          (() => { const original = HTMLCanvasElement.prototype.getContext;
            HTMLCanvasElement.prototype.getContext = function(type, ...args) {
              if (String(type).toLowerCase().includes('webgl')) return null;
              return original.call(this, type, ...args);
            }; })();
        """})
        script_id = added['result']['identifier']
        load('/', 1024, 900, False)
        # v5: the scroll-driven world is lazy and gated. With WebGL forced to fail,
        # the CSS-3D hero must remain and no canvas/fallback UI may appear.
        ev("window.dispatchEvent(new Event('pointerdown')); true")
        time.sleep(0.6)
        fallback = ev("""(() => ({canvases: document.querySelectorAll('canvas').length,
          worldLayer: document.querySelectorAll('#world-layer').length,
          heroStage: getComputedStyle(document.querySelector('.hero-stage')).display,
          deviceOpacity: getComputedStyle(document.querySelector('.hero-stage .device')).opacity,
          explodeFallback: getComputedStyle(document.querySelector('.explode-fallback')).display,
          title: getComputedStyle(document.getElementById('hero-title')).visibility,
          notice: document.body.textContent.includes('Repair data could not load')}))()""")
        check('phase9-no-webgl-fallback', fallback['canvases'] == 0 and fallback['worldLayer'] == 0 and
              fallback['heroStage'] != 'none' and fallback['explodeFallback'] != 'none' and
              fallback['title'] == 'visible' and not fallback['notice'], json.dumps(fallback))
        capture('no-webgl-1024x900.png')
        load(GUIDE + '/steps/7')
        check('phase9-no-webgl-guide-usable', ev("!document.querySelector('.guide-safety').closest('details') && " +
                                                "!!document.querySelector('.guide-finish')"))
        call('Page.removeScriptToEvaluateOnNewDocument', {'identifier': script_id})

        # Collect console, exception, HTTP, and non-cancelled network failures.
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
        check('phase9-console-and-network-errors', not errors, json.dumps(errors[:5]))
        print('screenshots-dir:', screenshot_dir)
        print('phase9-failures:', len(failures), failures)
        if failures:
            raise SystemExit(f'Phase 9 checks failed: {failures}')
    finally:
        chrome.terminate()
        server.terminate()

if __name__ == '__main__':
    main()
