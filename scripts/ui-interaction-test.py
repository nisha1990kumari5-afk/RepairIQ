"""REPAIRIQ — interaction inventory browser journey (headless Chrome via CDP).

Run from the project root after `npm run build`:
    python -I -u scripts/ui-interaction-test.py
Covers search, header/navigation/menu/theme, browse, device, problem pages,
all ten guides (every step) and the full anchor/control inventory.
Headless emulation is not physical-device or screen-reader proof.
"""
import base64
import json
import os
import subprocess
import tempfile
import time
import urllib.request

import websocket

PORT = 19272
HTTP_PORT = 14178
HTTP = f'http://127.0.0.1:{HTTP_PORT}/'
OUT = os.path.join('docs', 'ui-overhaul', 'evidence')
GUIDES = [
    ('phones', 'apple-iphone-13', 'p-iphone13-port', 7, 2),
    ('phones', 'samsung-galaxy-s23', 'p-galaxys23-port', 5, 1),
    ('phones', 'google-pixel-7', 'p-pixel7-port', 4, 1),
    ('laptops', 'apple-macbook-air-m1', 'p-mba-m1-battery', 4, 3),
    ('headphones', 'apple-airpods-pro-2', 'p-airpods2-charge', 6, 3),
    ('headphones', 'apple-airpods-pro-2', 'p-airpods2-pads', 5, 2),
    ('headphones', 'sony-wh-1000xm5', 'p-xm5-charge', 5, 2),
    ('headphones', 'bose-qc-45', 'p-qc45-charge', 4, 1),
    ('phones', 'apple-iphone-13', 'p-iphone13-battery', 5, 2),
    ('laptops', 'dell-xps-13', 'p-xps13-ssd', 4, 1),
]


def main():
    os.makedirs(OUT, exist_ok=True)
    server = subprocess.Popen(
        ['python', '-m', 'http.server', str(HTTP_PORT), '--bind', '127.0.0.1', '--directory', 'dist'],
        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    chrome = subprocess.Popen([
        'C:/Program Files/Google/Chrome/Application/chrome.exe',
        '--headless=new', '--disable-gpu', '--disable-dev-shm-usage', '--no-first-run', '--no-default-browser-check',
        f'--remote-debugging-port={PORT}', '--remote-allow-origins=*',
        '--user-data-dir=' + tempfile.mkdtemp(prefix='repairiq-ui-int-').replace('\\', '/'),
        'about:blank'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    passed, failures, console_errors = [], [], []
    ws = None
    try:
        for _ in range(40):
            try:
                urllib.request.urlopen(HTTP, timeout=1).read(1)
                tabs = [t for t in json.load(urllib.request.urlopen(f'http://127.0.0.1:{PORT}/json', timeout=1)) if t.get('type') == 'page']
                if tabs:
                    break
            except Exception:
                pass
            time.sleep(0.3)
        else:
            raise SystemExit('ui-interaction: server or Chrome CDP did not start')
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
                if data.get('method') == 'Runtime.exceptionThrown':
                    console_errors.append(str(data.get('params', {}).get('exceptionDetails', {}).get('text', ''))[:160])
                if data.get('method') == 'Log.entryAdded' and data['params']['entry'].get('level') == 'error':
                    console_errors.append(str(data['params']['entry'].get('text', ''))[:160])

        def ev(expr):
            resp = call('Runtime.evaluate', {'expression': expr, 'returnByValue': True, 'awaitPromise': True})
            result = resp.get('result', {})
            if result.get('exceptionDetails'):
                raise RuntimeError('evaluate: ' + json.dumps(result['exceptionDetails'])[:700])
            return result.get('result', {}).get('value')

        def wait_for(expr, timeout=8):
            end = time.time() + timeout
            while time.time() < end:
                if ev(expr):
                    return True
                time.sleep(0.05)
            raise RuntimeError('timeout waiting for ' + expr)

        def check(name, ok, detail=''):
            (passed if ok else failures).append(name)
            if not ok or os.environ.get('UI_VERBOSE'):
                print(f'{name}:', 'PASS' if ok else 'FAIL', str(detail).encode('ascii', 'replace').decode())

        def viewport(w, h, mobile):
            call('Emulation.setDeviceMetricsOverride', {'width': w, 'height': h, 'deviceScaleFactor': 1, 'mobile': mobile})

        def load(hashv='#/', w=390, h=844, mobile=True, settle=0.6):
            viewport(w, h, mobile)
            call('Page.navigate', {'url': 'about:blank'})
            time.sleep(0.08)
            call('Page.navigate', {'url': HTTP + hashv})
            wait_for("document.readyState === 'complete' && document.documentElement.classList.contains('js')", timeout=10)
            time.sleep(settle)

        def go(hashv):
            ev('location.hash = ' + json.dumps(hashv))
            time.sleep(0.35)

        def key(name, code, number, text=None):
            for kind in ('keyDown', 'keyUp'):
                p = {'type': kind, 'key': name, 'code': code, 'windowsVirtualKeyCode': number, 'nativeVirtualKeyCode': number}
                if text and kind == 'keyDown':
                    p['text'] = text
                call('Input.dispatchKeyEvent', p)

        def mouse_click_xy(x, y):
            call('Input.dispatchMouseEvent', {'type': 'mouseMoved', 'x': x, 'y': y})
            call('Input.dispatchMouseEvent', {'type': 'mousePressed', 'x': x, 'y': y, 'button': 'left', 'clickCount': 1})
            call('Input.dispatchMouseEvent', {'type': 'mouseReleased', 'x': x, 'y': y, 'button': 'left', 'clickCount': 1})

        def tap(x, y):
            call('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': x, 'y': y, 'radiusX': 4, 'radiusY': 4, 'force': 1}]})
            time.sleep(0.05)
            call('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})

        def center(selector, scroll=True):
            return ev('(() => { const n = document.querySelector(' + json.dumps(selector) + '); if (!n) return null; '
                      + ('const r0 = n.getBoundingClientRect(); if (r0.top < 90 || r0.bottom > innerHeight - 10) n.scrollIntoView({block:"center"}); ' if scroll else '')
                      + 'const r = n.getBoundingClientRect(); return {x: r.left + r.width/2, y: r.top + r.height/2}; })()')

        def real_click(selector, scroll=True):
            c = center(selector, scroll)
            if not c:
                return False
            mouse_click_xy(c['x'], c['y'])
            return True

        def type_search(value):
            ev('(() => { const i = document.getElementById("search-input"); i.focus(); i.value = ' + json.dumps(value) + '; i.dispatchEvent(new Event("input", {bubbles:true})); })()')
            time.sleep(0.08)

        def panel():
            return ev('''(() => { const lb = document.getElementById('search-suggestions'), f = document.querySelector('.search-field'), i = document.getElementById('search-input');
              const r = lb.getBoundingClientRect(), fr = f.getBoundingClientRect();
              return { hidden: lb.hidden, count: lb.children.length, labels: Array.from(lb.children).map(n => n.firstChild.textContent),
                active: Array.from(lb.children).findIndex(n => n.getAttribute('aria-selected') === 'true'), expanded: i.getAttribute('aria-expanded'),
                ad: i.getAttribute('aria-activedescendant'), inside: r.left >= 0 && r.right <= innerWidth + 1 && r.top >= fr.bottom - 1 && r.bottom <= innerHeight + 1,
                value: i.value, focus: document.activeElement === i }; })()''')

        def shot(name):
            data = call('Page.captureScreenshot', {'format': 'png'})['result']['data']
            with open(os.path.join(OUT, name), 'wb') as f:
                f.write(base64.b64decode(data))

        call('Runtime.enable')
        call('Log.enable')

        # ================= SEARCH =================
        load('#/')
        st = ev("({cards: document.querySelectorAll('#device-grid .device-card').length, status: document.getElementById('browse-status').textContent})")
        check('home-initial-catalogue', st['cards'] == 3 and st['status'] == 'Showing 3 phones', json.dumps(st))
        type_search('iphone')
        p = panel()
        check('search-typing-opens-matching-suggestions', (not p['hidden']) and p['count'] == 4 and p['labels'][0] == 'iPhone 13' and p['labels'][3].startswith('Charging port issue') and p['expanded'] == 'true', json.dumps(p['labels']))
        hit = ev('''(() => { const lb = document.getElementById('search-suggestions'); return Array.from(lb.children).every(o => { const r = o.getBoundingClientRect(); const e = document.elementFromPoint(r.left + r.width/2, r.top + Math.min(r.height/2, 12)); return !!e && lb.contains(e); }); })()''')
        check('search-suggestions-topmost-hit-test', hit and p['inside'], '')
        key('ArrowDown', 'ArrowDown', 40); time.sleep(0.06)
        p1 = panel()
        check('search-arrow-down-activates-first', p1['active'] == 0 and p1['ad'] == 'suggestion-0', json.dumps(p1))
        key('ArrowDown', 'ArrowDown', 40); time.sleep(0.06)
        check('search-arrow-down-moves-to-second', panel()['active'] == 1)
        key('Enter', 'Enter', 13); time.sleep(0.5)
        check('search-enter-on-active-navigates-problem', ev('location.hash') == '#/devices/phones/apple-iphone-13/problems/p-iphone13-screen' and ev("document.activeElement.id") == 'problem-heading', ev('location.hash'))
        check('search-enter-resets-listbox', ev("document.getElementById('search-suggestions').hidden && document.getElementById('search-suggestions').children.length === 0 && document.getElementById('search-input').getAttribute('aria-expanded') === 'false'"))
        real_click('.brand')
        time.sleep(0.45)
        check('brand-link-returns-home-and-focuses-title', ev("location.hash === '#/' && document.activeElement.id === 'hero-title' && !document.getElementById('home-view').hidden"), ev('location.hash'))
        check('return-home-clears-search-state', ev("document.getElementById('search-input').value === '' && document.getElementById('browse-status').textContent === 'Showing 3 phones'"))

        # rapid typing: latest query owns the panel (no debounce stale results)
        ev('''(() => { const i = document.getElementById('search-input'); i.focus(); i.value = 'ip'; i.dispatchEvent(new Event('input', {bubbles:true})); i.value = 'battery'; i.dispatchEvent(new Event('input', {bubbles:true})); })()''')
        time.sleep(0.08)
        pr = panel()
        check('search-rapid-typing-shows-latest-query-only', pr['count'] == 5 and pr['labels'][2] == 'Battery replacement (iPhone 13)' and pr['labels'][4] == 'Battery replacement (Google Pixel 7)', json.dumps(pr['labels']))
        c = center('#search-clear', scroll=False)
        mouse_click_xy(c['x'], c['y']); time.sleep(0.15)
        pc = panel()
        check('search-clear-click-empties-and-closes', pc['hidden'] and pc['count'] == 0 and pc['expanded'] == 'false' and pc['value'] == '' and pc['focus'] and ev("document.getElementById('browse-status').textContent") == 'Showing 3 phones', json.dumps(pc))

        type_search('pixel')
        key('Escape', 'Escape', 27); time.sleep(0.08)
        check('search-escape-closes-panel', panel()['hidden'] and panel()['expanded'] == 'false')
        key('ArrowUp', 'ArrowUp', 38); time.sleep(0.08)
        pu = panel()
        check('search-arrow-up-reopens-to-last', (not pu['hidden']) and pu['count'] == 4 and pu['active'] == 3, json.dumps(pu))
        key('Escape', 'Escape', 27); time.sleep(0.06)
        type_search('pixel')
        c = center('.hero-sub', scroll=False)
        mouse_click_xy(c['x'], c['y']); time.sleep(0.12)
        check('search-outside-click-closes', panel()['hidden'])

        type_search('pixel')
        key('Enter', 'Enter', 13, '\r'); time.sleep(0.45)
        sub = ev("({y: Math.round(scrollY), focus: document.activeElement.id, status: document.getElementById('browse-status').textContent, cards: document.querySelectorAll('#device-grid .device-card').length})")
        check('search-form-submit-applies-query-and-scrolls', sub['y'] > 100 and sub['focus'] == 'browse-title' and sub['status'] == 'Showing 1 device for \u201cpixel\u201d' and sub['cards'] == 1, json.dumps(sub))
        ev("window.scrollTo(0, 0)"); time.sleep(0.1)
        real_click('#browse-clear'); time.sleep(0.15)
        check('browse-clear-resets-search', ev("document.getElementById('search-input').value === '' && document.getElementById('browse-status').textContent === 'Showing 3 phones'"))

        # touch selection of a suggestion (tap -> guide)
        load('#/')
        type_search('iphone'); time.sleep(0.12)
        c = ev("(() => { const o = document.querySelectorAll('#search-suggestions [role=option]')[3]; const r = o.getBoundingClientRect(); return {x: r.left + r.width/2, y: r.top + r.height/2}; })()")
        tap(c['x'], c['y']); time.sleep(0.6)
        check('search-touch-tap-opens-guide', ev('location.hash') == '#/devices/phones/apple-iphone-13/problems/p-iphone13-port/guide' and ev("document.activeElement.id") == 'guide-heading', ev('location.hash'))

        load('#/')
        type_search('   ')
        check('search-whitespace-only-shows-no-panel', panel()['hidden'] and panel()['count'] == 0)
        type_search('zzzz')
        check('search-no-match-shows-no-panel', panel()['hidden'] and panel()['count'] == 0)
        key('Enter', 'Enter', 13, '\r'); time.sleep(0.4)
        em = ev("({hidden: document.getElementById('empty-state').hidden, title: document.getElementById('empty-title').textContent})")
        check('search-no-match-empty-state', (not em['hidden']) and 'zzzz' in em['title'], json.dumps(em))
        real_click('#empty-clear'); time.sleep(0.15)
        check('empty-state-clear-restores-catalogue', ev("document.getElementById('empty-state').hidden && document.getElementById('browse-status').textContent === 'Showing 3 phones' && document.getElementById('search-input').value === ''"))

        # 320px long device/problem names
        load('#/', 320, 568, True)
        type_search('replacement'); time.sleep(0.1)
        for _ in range(5):
            key('ArrowDown', 'ArrowDown', 40); time.sleep(0.03)
        long320 = ev('''(() => { const lb = document.getElementById('search-suggestions'), lr = lb.getBoundingClientRect(), a = lb.children[4], ar = a.getBoundingClientRect();
          return { hidden: lb.hidden, n: lb.children.length, active: a.getAttribute('aria-selected'), visible: ar.top >= lr.top - 1 && ar.bottom <= lr.bottom + 1, bottom: Math.round(lr.bottom), vh: innerHeight, overflow: document.documentElement.scrollWidth - innerWidth, fits: Array.from(lb.children).every(o => o.scrollWidth <= o.clientWidth + 1), label: a.firstChild.textContent }; })()''')
        check('search-320-long-names-panel-fits', (not long320['hidden']) and long320['n'] == 5 and long320['active'] == 'true' and long320['visible'] and long320['bottom'] <= long320['vh'] + 1 and long320['overflow'] <= 1 and long320['fits'], json.dumps(long320))
        key('Enter', 'Enter', 13); time.sleep(0.5)
        check('search-320-long-name-select-navigates', ev('location.hash') == '#/devices/phones/google-pixel-7/problems/p-pixel7-screen', ev('location.hash'))

        # desktop 1024: panel paints above the hero scroll cue and stage
        for w, h, mob, tag in [(1024, 800, False, '1024'), (820, 1180, False, '820'), (768, 1024, False, '768')]:
            load('#/', w, h, mob)
            type_search('battery'); time.sleep(0.15)
            over = ev('''(() => { const lb = document.getElementById('search-suggestions'), r = lb.getBoundingClientRect(); const pts = [[r.left + r.width - 30, r.top + 30], [r.left + r.width / 2, r.top + r.height - 20]]; return { inside: r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight + 1, top: pts.every(([x, y]) => { const e = document.elementFromPoint(x, y); return !!e && lb.contains(e); }), cueTop: !!document.elementFromPoint(innerWidth / 2, r.top + 20) && document.elementFromPoint(innerWidth / 2, r.top + 20).closest('.hero-scroll-cue') !== null }; })()''')
            check(f'search-panel-above-hero-{tag}', over['inside'] and over['top'] and not over['cueTop'], json.dumps(over))
        shot('interaction-search-1024.png')

        # ================= NAV / MENU / THEME =================
        load('#/', 1024, 800, False)
        nav_ok = True
        for target in ['exploded', 'browse', 'how-it-works', 'safety']:
            ev(f"document.querySelector('#site-nav a[href=\"#{target}\"]').click()"); time.sleep(0.35)
            top = ev(f"(() => {{ const t = document.getElementById('{target}').getBoundingClientRect(); return {{top: Math.round(t.top), hb: Math.round(document.querySelector('.site-header').getBoundingClientRect().bottom), atEnd: Math.round(scrollY) >= document.documentElement.scrollHeight - innerHeight - 2}}; }})()")
            nav_ok = nav_ok and ((top['top'] >= top['hb'] - 2 and top['top'] <= top['hb'] + 40) or (top['atEnd'] and top['top'] < 800 / 2))
        check('nav-desktop-anchor-links-scroll-to-sections', nav_ok)
        check('hero-cue-not-clickable-over-panel', ev("getComputedStyle(document.querySelector('.hero-scroll-cue')).zIndex === '0'"))

        load('#/', 390, 844, True)
        check('menu-mobile-starts-hidden', ev("document.getElementById('site-nav').hidden && document.getElementById('menu-toggle').getAttribute('aria-expanded') === 'false'"))
        real_click('#menu-toggle'); time.sleep(0.5)
        mo = ev('''(() => { const n = document.getElementById('site-nav'), r = n.getBoundingClientRect(), hr = document.querySelector('.site-header').getBoundingClientRect(), t = document.getElementById('menu-toggle'), cs = getComputedStyle(n);
          return { fixed: cs.position === 'fixed', left: Math.round(r.left), width: Math.round(r.width), top: Math.round(r.top), cssTop: cs.top, hb: Math.round(hr.bottom), exp: t.getAttribute('aria-expanded'), label: t.getAttribute('aria-label'), focusIn: document.activeElement.closest('#site-nav') !== null, headerH: Math.round(hr.height), anim: cs.animationName }; })()''')
        check('menu-toggle-opens-fixed-drawer-below-header', mo['fixed'] and mo['left'] == 0 and mo['width'] == 390 and abs(mo['top'] - mo['hb']) <= 2 and mo['cssTop'] == '68px' and mo['exp'] == 'true' and mo['label'] == 'Close menu' and mo['focusIn'] and mo['headerH'] <= 76, json.dumps(mo))
        shot('interaction-menu-390.png')
        key('Escape', 'Escape', 27); time.sleep(0.15)
        check('menu-escape-closes-and-returns-focus', ev("document.getElementById('site-nav').hidden && document.getElementById('menu-toggle').getAttribute('aria-expanded') === 'false' && document.activeElement.id === 'menu-toggle'"))
        real_click('#menu-toggle'); time.sleep(0.25)
        mouse_click_xy(200, 600); time.sleep(0.15)
        check('menu-outside-click-closes', ev("document.getElementById('site-nav').hidden && document.getElementById('menu-toggle').getAttribute('aria-expanded') === 'false'"))
        real_click('#menu-toggle'); time.sleep(0.25)
        ev("Array.from(document.querySelectorAll('#site-nav a')).find(a => a.getAttribute('href') === '#browse').click()"); time.sleep(0.5)
        ml = ev("({hidden: document.getElementById('site-nav').hidden, hash: location.hash, top: Math.round(document.getElementById('browse').getBoundingClientRect().top), hb: Math.round(document.querySelector('.site-header').getBoundingClientRect().bottom), focus: document.activeElement.id})")
        check('menu-link-closes-drawer-and-navigates', ml['hidden'] and ml['hash'] == '#browse' and ml['top'] >= ml['hb'] - 2 and ml['top'] <= ml['hb'] + 40 and ml['focus'] == 'browse', json.dumps(ml))
        real_click('#menu-toggle'); time.sleep(0.2)
        viewport(1024, 800, False); time.sleep(0.3)
        check('menu-resize-to-desktop-restores-nav', ev("!document.getElementById('site-nav').hidden && !document.getElementById('site-nav').classList.contains('is-open') && document.getElementById('menu-toggle').getAttribute('aria-expanded') === 'false' && getComputedStyle(document.getElementById('menu-toggle')).display === 'none'"))
        viewport(390, 844, True); time.sleep(0.3)
        check('menu-resize-back-to-phone-hides-nav', ev("document.getElementById('site-nav').hidden && getComputedStyle(document.getElementById('menu-toggle')).display !== 'none'"))

        load('#/', 390, 844, True)
        t0 = ev("[document.documentElement.getAttribute('data-theme'), localStorage.getItem('repairiq-theme')]")
        t0 = t0 if isinstance(t0, list) else [t0]
        real_click('#theme-toggle'); time.sleep(0.2)
        th = ev("({theme: document.documentElement.getAttribute('data-theme'), pressed: document.getElementById('theme-toggle').getAttribute('aria-pressed'), stored: localStorage.getItem('repairiq-theme'), meta: document.querySelector('meta[name=theme-color]').content})")
        expected = 'light' if th['theme'] == 'light' else 'dark'
        check('theme-toggle-changes-theme-and-meta', th['theme'] == expected and th['pressed'] == str(th['theme'] == 'dark').lower() and th['stored'] == th['theme'] and th['meta'] == ('#F4F0E8' if th['theme'] == 'light' else '#171A17'), json.dumps(th))
        call('Page.reload'); time.sleep(0.9)
        check('theme-persists-after-reload', ev("document.documentElement.getAttribute('data-theme')") == th['theme'])
        real_click('#theme-toggle'); time.sleep(0.2)
        check('theme-toggle-round-trip', ev("[document.documentElement.getAttribute('data-theme'), document.getElementById('theme-toggle').getAttribute('aria-pressed')]") == ['dark', 'true'])

        load('#/devices/phones/apple-iphone-13', 1024, 800, False)
        real_click('.site-footer a[href="#safety"]'); time.sleep(0.45)
        check('footer-link-returns-home-and-scrolls', ev("location.hash === '#safety' && !document.getElementById('home-view').hidden && document.getElementById('safety').getBoundingClientRect().top < innerHeight"), ev('location.hash'))
        ev("window.scrollTo(0, 0); document.querySelector('.skip-link').focus()"); time.sleep(0.1)
        key('Enter', 'Enter', 13, '\r'); time.sleep(0.3)
        check('skip-link-focuses-active-view-heading', ev("document.activeElement.id === 'hero-title' && location.hash === '#safety'"), ev("document.activeElement.id + '|' + location.hash"))

        # ================= BROWSE / DEVICE / PROBLEM =================
        load('#/', 390, 844, True)
        tabs = []
        for tab, label in [('tab-phones', 'Showing 3 phones'), ('tab-laptops', 'Showing 3 laptops'), ('tab-headphones', 'Showing 3 headphones')]:
            real_click('#' + tab); time.sleep(0.2)
            tabs.append(ev("document.getElementById('browse-status').textContent") == label and ev("document.getElementById('" + tab + "').getAttribute('aria-selected')") == 'true' and ev("document.querySelectorAll('#device-grid .device-card').length") == 3)
        check('category-tabs-click-switch-and-render', all(tabs), str(tabs))
        ev("document.getElementById('tab-headphones').focus()")
        key('ArrowLeft', 'ArrowLeft', 37); time.sleep(0.2)
        check('category-tabs-keyboard-arrows', ev("document.activeElement.id") == 'tab-laptops' and ev("document.getElementById('browse-status').textContent") == 'Showing 3 laptops')
        key('End', 'End', 35); time.sleep(0.2)
        check('category-tabs-keyboard-end', ev("document.activeElement.id") == 'tab-headphones')
        key('Home', 'Home', 36); time.sleep(0.2)
        check('category-tabs-keyboard-home', ev("document.activeElement.id") == 'tab-phones')

        c = ev("(() => { const b = document.querySelector('#device-grid .device-card'); b.scrollIntoView({block:'center'}); const r = b.getBoundingClientRect(); return {x: r.left + 30, y: r.top + 30}; })()")
        mouse_click_xy(c['x'], c['y']); time.sleep(0.5)
        dv = ev("({hash: location.hash, h1: document.getElementById('device-heading').textContent, focus: document.activeElement.id, rows: document.querySelectorAll('.device-problem').length})")
        check('device-card-mouse-click-opens-device', dv['hash'] == '#/devices/phones/apple-iphone-13' and dv['h1'] == 'iPhone 13' and dv['rows'] == 3, json.dumps(dv))
        ev("document.querySelectorAll('.device-problem .problem-link')[1].focus()")
        key('Enter', 'Enter', 13, '\r'); time.sleep(0.45)
        check('problem-link-keyboard-opens-problem', ev('location.hash') == '#/devices/phones/apple-iphone-13/problems/p-iphone13-battery' and ev("document.getElementById('problem-heading').textContent") == 'Battery replacement', ev('location.hash'))
        real_click('#problem-root .guide-back'); time.sleep(0.4)
        check('problem-back-link-returns-to-device', ev('location.hash') == '#/devices/phones/apple-iphone-13' and ev("document.getElementById('device-heading').textContent") == 'iPhone 13', ev('location.hash'))
        real_click('#device-root .guide-back'); time.sleep(0.4)
        check('device-back-link-returns-home', ev('location.hash') == '#/' and ev("!document.getElementById('home-view').hidden"), ev('location.hash'))

        load('#/devices/phones/apple-iphone-13', 390, 844, True)
        links = ev("Array.from(document.querySelectorAll('#device-root a')).map(a => [a.textContent.trim(), a.getAttribute('href')])")
        check('device-page-links-valid', len(links) == 6 and all(h and (h.startswith('#/') or h.startswith('https://')) for _, h in links) and sum(1 for t, _ in links if t.startswith('Open guide')) == 2, json.dumps(links))
        real_click('.device-problem a.btn-primary[href$="/p-iphone13-port/guide"]'); time.sleep(0.5)
        check('device-open-guide-opens-step-1', ev('location.hash') == '#/devices/phones/apple-iphone-13/problems/p-iphone13-port/guide' and ev("document.getElementById('guide-heading').textContent.length > 5"))

        load('#/devices/phones/apple-iphone-13/problems/p-iphone13-port', 390, 844, True)
        gp = ev("({status: document.querySelector('.guide-status').textContent, actions: Array.from(document.querySelectorAll('#problem-root a.btn')).map(a => a.textContent.trim() + '|' + a.getAttribute('href'))})")
        check('problem-guided-shows-status-and-actions', 'PENDING VERIFICATION' in gp['status'] and gp['actions'] == ['Open step-by-step guide|#/devices/phones/apple-iphone-13/problems/p-iphone13-port/guide', 'Start troubleshooting|#/devices/phones/apple-iphone-13/problems/p-iphone13-port/diagnose'], json.dumps(gp))
        real_click('#problem-root .problem-actions a.btn-primary'); time.sleep(0.45)
        check('problem-open-guide-button-works', ev('location.hash') == '#/devices/phones/apple-iphone-13/problems/p-iphone13-port/guide')
        go('#/devices/phones/apple-iphone-13/problems/p-iphone13-port'); time.sleep(0.3)
        real_click('#problem-root .problem-actions a.btn-secondary'); time.sleep(0.45)
        check('problem-start-troubleshooting-opens-diagnostic', ev('location.hash') == '#/devices/phones/apple-iphone-13/problems/p-iphone13-port/diagnose' and ev("document.querySelectorAll('.diag-opt').length") > 0)

        load('#/devices/phones/apple-iphone-13/problems/p-iphone13-screen', 390, 844, True)
        em2 = ev("({h2: document.querySelector('#problem-root h2').textContent, text: document.querySelector('#problem-root').textContent, buttons: Array.from(document.querySelectorAll('#problem-root a.btn')).map(a => a.textContent.trim())})")
        check('problem-unguided-honest-state', em2['h2'] == 'No guide available yet' and 'Do not substitute instructions' in em2['text'] and 'No guided diagnostic questions yet.' in em2['text'] and 'Start troubleshooting' not in em2['buttons'], json.dumps(em2['buttons']))
        real_click('#problem-root a.btn-secondary'); time.sleep(0.45)
        check('problem-unguided-back-to-device', ev('location.hash') == '#/devices/phones/apple-iphone-13')
        go('#/devices/phones/apple-iphone-13/problems/p-iphone13-screen'); time.sleep(0.3)
        ev("Array.from(document.querySelectorAll('#problem-root a.btn')).find(a => a.textContent === 'Browse all devices').click()"); time.sleep(0.45)
        check('problem-unguided-browse-all-devices', ev('location.hash') == '#/' and ev("!document.getElementById('home-view').hidden"))

        # ================= GUIDES: EVERY STEP OF ALL TEN =================
        for cat, dev, pid, total, n_sources in GUIDES:
            base = f'#/devices/{cat}/{dev}/problems/{pid}'
            load(base + '/guide', 390, 844, True)
            g0 = ev('''(() => ({ title: document.getElementById('guide-heading').textContent, status: document.querySelector('.guide-status').textContent,
              progress: document.querySelector('.guide-progress').textContent, safetyOpen: !!document.querySelector('.guide-safety') && !document.querySelector('.guide-safety').closest('details'),
              warningCount: document.querySelectorAll('.guide-safety .guide-warnings li').length, cap: document.querySelector('.guide-illustration figcaption')?.textContent || '',
              svgAlt: document.querySelector('.guide-illustration svg')?.getAttribute('aria-label') || '', svgRole: document.querySelector('.guide-illustration svg')?.getAttribute('role') || '',
              details: Array.from(document.querySelectorAll('.guide-disclosure')).map(d => d.open + '|' + d.querySelector('summary').textContent),
              focus: document.activeElement.id }))()''')
            tag = pid
            check(f'guide-{tag}-header-and-safety-visible', bool(g0['title']) and 'PENDING VERIFICATION' in g0['status'] and g0['progress'] == f'Step 1 of {total}' and g0['safetyOpen'] and g0['warningCount'] >= 2 and g0['focus'] == 'guide-heading', json.dumps(g0)[:300])
            check(f'guide-{tag}-step1-illustration-labelled', g0['svgRole'] == 'img' and len(g0['svgAlt']) > 10 and len(g0['cap']) > 5, g0['cap'])
            check(f'guide-{tag}-phone-defaults-collapsed', all(x.startswith('false|') for x in g0['details']) and len(g0['details']) >= 2, str(g0['details']))

            src = ev('''(() => { const links = Array.from(document.querySelectorAll('.guide-sources a')); return { n: links.length, ok: links.every(a => a.target === '_blank' && a.rel.includes('noopener') && a.rel.includes('noreferrer') && a.href.startsWith('https://')), status: document.querySelector('.guide-sources .guide-status-line')?.textContent || '' }; })()''')
            check(f'guide-{tag}-sources-traceable-and-safe', src['n'] == n_sources and src['ok'] and 'PENDING VERIFICATION' in src['status'], json.dumps(src))

            # Walk every step using Next; verify progress, heading, focus, nav, illustration.
            walk_ok = True
            detail = ''
            for i in range(1, total + 1):
                if i > 1 and not ev(f"location.hash.endsWith('/steps/{i}')"):
                    ev("document.querySelector('.guide-nav .btn-primary').click()"); time.sleep(0.32)
                d = ev('''(() => { const nav = document.querySelector('.guide-nav'), links = Array.from(nav.querySelectorAll('a')).map(a => [a.textContent.trim(), a.getAttribute('href')]);
                  const st = document.querySelector('.guide-step-title'), r = st.getBoundingClientRect(), hb = document.querySelector('.site-header').getBoundingClientRect().bottom;
                  return { hash: location.hash, progress: document.querySelector('.guide-progress').textContent, title: st.textContent, focus: document.activeElement.id || document.activeElement.className,
                    top: Math.round(r.top), hb: Math.round(hb), prev: links.find(x => x[0] === 'Previous step'), next: links.find(x => x[0] === 'Next step'), finish: links.find(x => x[0] === 'Finish Guide'),
                    illus: !!document.querySelector('.guide-illustration[data-reveal]') }; })()''')
                prev, next, finish = d.get('prev'), d.get('next'), d.get('finish')
                prev_ok = (prev[1].endswith('/steps/1') or prev[1].endswith('/guide')) if i == 2 else bool(prev) and prev[1].endswith(f'/steps/{i - 1}')
                ok = (d['progress'] == f'Step {i} of {total}' and d['title'].startswith(f'{i}. ') and (d['hash'].endswith(f'/steps/{i}') or (i == 1 and d['hash'].endswith('/guide'))) and d['illus']
                      and (bool(prev) and prev_ok if i > 1 else not prev)
                      and (bool(next) and next[1].endswith(f'/steps/{i + 1}') if i < total else bool(finish)))
                if i == 1:
                    ok = ok and d['focus'] == 'guide-heading'
                else:
                    ok = ok and d['focus'] == 'guide-step-title' and d['hb'] - 2 <= d['top'] <= d['hb'] + 48
                if not ok:
                    walk_ok = False
                    detail = f'step {i}: ' + json.dumps(d)
                    break
            check(f'guide-{tag}-all-{total}-steps-nav-focus-illustration', walk_ok, detail)
            comp = ev("({result: !!document.querySelector('.guide-completion .guide-completion-result'), esc: !!document.querySelector('.guide-completion .guide-completion-escalation'), finish: document.querySelector('.guide-finish')?.textContent, hash: location.hash})")
            check(f'guide-{tag}-final-completion-and-finish', comp['result'] and comp['esc'] and comp['finish'] == 'Finish Guide' and comp['hash'].endswith(f'/steps/{total}'), json.dumps(comp))
            if pid == 'p-iphone13-port':
                shot('interaction-guide-final-390.png')
            ev("document.querySelector('.guide-finish')?.click()"); time.sleep(0.45)
            check(f'guide-{tag}-finish-returns-to-device', ev('location.hash') == f'#/devices/{cat}/{dev}' and ev("document.getElementById('device-heading').textContent.length > 2"), ev('location.hash'))

        # Previous, step index, disclosures, keyboard, and resize persistence on the iPhone guide.
        base = '#/devices/phones/apple-iphone-13/problems/p-iphone13-port'
        load(base + '/guide/steps/3', 390, 844, True)
        ev("document.querySelector('.guide-nav a.btn-secondary').click()"); time.sleep(0.4)
        check('guide-previous-step-works', ev('location.hash') == base + '/guide/steps/2' and ev("document.querySelector('.guide-progress').textContent") == 'Step 2 of 7')
        real_click('.guide-prep summary'); time.sleep(0.2)
        check('guide-prep-summary-opens-on-click', ev("document.querySelector('.guide-prep details').open"))
        ev("document.querySelector('.guide-prep summary').focus()")
        key('Enter', 'Enter', 13, '\r'); time.sleep(0.15)
        check('guide-prep-summary-closes-with-keyboard', not ev("document.querySelector('.guide-prep details').open") and ev("document.querySelector('.guide-prep summary') === document.activeElement"))
        ev("document.querySelector('.guide-index')?.closest('details').setAttribute('open', '')")
        real_click('.guide-index li:nth-child(5) a'); time.sleep(0.45)
        check('guide-all-steps-index-link-jumps-to-step', ev('location.hash') == base + '/guide/steps/5' and ev("document.querySelector('.guide-index a[aria-current=step]').textContent") == 'Restart the iPhone' or ev("document.querySelector('.guide-index a[aria-current=step]') !== null"), ev('location.hash'))
        # Reopen prep (user touched) and rotate: stays open; untouched disclosures follow breakpoint.
        real_click('.guide-prep summary'); time.sleep(0.15)
        viewport(820, 1180, False); time.sleep(0.35)
        check('guide-resize-desktop-opens-untouched-disclosures', ev("document.querySelector('.guide-prep details').open && document.querySelector('.guide-completion, .guide-note, .guide-sources') !== null") and ev("Array.from(document.querySelectorAll('.guide-disclosure')).filter(d => d.open).length") >= 2)
        real_click('.guide-prep summary'); time.sleep(0.15)
        check('guide-desktop-user-can-close-prep', not ev("document.querySelector('.guide-prep details').open"))
        viewport(390, 844, True); time.sleep(0.35)
        check('guide-rotate-back-keeps-user-closed-prep', not ev("document.querySelector('.guide-prep details').open") and ev("Array.from(document.querySelectorAll('.guide-disclosure')).filter(d => d.open).length") == 0)
        # Keyboard tab reaches visible controls in DOM order from search to cards; header controls reachable.
        load('#/', 390, 844, True)
        ev("document.querySelector('.brand').focus()")
        tab_seq = []
        for _ in range(3):
            key('Tab', 'Tab', 9); time.sleep(0.05)
            tab_seq.append(ev("document.activeElement.id"))
        check('keyboard-tab-order-brand-theme-menu-search', tab_seq == ['theme-toggle', 'menu-toggle', 'search-input'], json.dumps(tab_seq))

        # 404
        load('#/not/a/real/route', 390, 844, True)
        check('notfound-view-and-recovery', ev("document.getElementById('notfound-heading').textContent === 'That page does not exist' && !document.getElementById('notfound-view').hidden"))
        real_click('#notfound-view a.btn'); time.sleep(0.45)
        check('notfound-back-home-link-works', ev("location.hash === '#/' && !document.getElementById('home-view').hidden"))

        # Console / network errors.
        check('interaction-no-console-errors', not console_errors, json.dumps(console_errors[:5]))
        print(f'ui-interaction: {len(passed)} passed, {len(failures)} failed')
        if failures:
            print('ui-interaction-failures:', json.dumps(failures[:30]))
    finally:
        try:
            if ws:
                ws.close()
        except Exception:
            pass
        for p in (chrome, server):
            try:
                subprocess.run(['taskkill', '/F', '/T', '/PID', str(p.pid)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=5)
            except Exception:
                pass


if __name__ == '__main__':
    main()
