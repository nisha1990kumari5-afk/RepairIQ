"""REPAIRIQ Phase 02 Core Platform browser journey / responsive / a11y checks.

Run from the project root: npm run build && python -I scripts/phase02-journey-test.py
Serves dist/ and drives headless Chrome via CDP. Screenshots are written to
docs/phase-02/evidence/. Headless emulation is not physical-device proof.
"""
import base64
import json
import os
import subprocess
import tempfile
import time
import urllib.request

import websocket

PORT = 19264
BASE = 'http://127.0.0.1:'
HTTP = BASE + '14176/'
LIMIT = 5000000
DEVICE = '#/devices/phones/apple-iphone-13'
GUIDE = DEVICE + '/problems/p-iphone13-port/guide'
PROBLEM_EMPTY = DEVICE + '/problems/p-iphone13-screen'
PROBLEM_GUIDE = DEVICE + '/problems/p-iphone13-port'
LAPTOP = '#/devices/laptops/lenovo-thinkpad-t14'
LAPTOP_PROBLEM = LAPTOP + '/problems/p-t14-battery'
OUT = os.path.join('docs', 'phase-02', 'evidence')


def main():
    os.makedirs(OUT, exist_ok=True)
    server = subprocess.Popen(
        ['python', '-m', 'http.server', '14176', '--bind', '127.0.0.1', '--directory', 'dist'],
        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    chrome = subprocess.Popen([
        'C:/Program Files/Google/Chrome/Application/chrome.exe',
        '--headless=new', '--disable-gpu', '--disable-dev-shm-usage', '--no-first-run', '--no-default-browser-check',
        f'--remote-debugging-port={PORT}', '--remote-allow-origins=*',
        '--user-data-dir=' + tempfile.mkdtemp(prefix='repairiq-p2-cdp-').replace('\\', '/'),
        'about:blank'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    events, failures = [], []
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
            raise SystemExit('phase02: page server or Chrome CDP did not start in 20s')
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
        def key(name, code, number, text=None):
            for kind in ('keyDown', 'keyUp'):
                params = {'type': kind, 'key': name, 'code': code,
                          'windowsVirtualKeyCode': number, 'nativeVirtualKeyCode': number}
                if text and kind == 'keyDown':
                    params['text'] = text
                call('Input.dispatchKeyEvent', params)
        def go(url, expected_hash=None):
            resp = call('Page.navigate', {'url': url})
            err = resp.get('result', {}).get('errorText')
            if err and not (err == 'net::ERR_ABORTED' and expected_hash is not None):
                raise RuntimeError(f'navigation failed: {url}: {err}')
            if expected_hash is not None:
                wait_for('location.hash === ' + json.dumps(expected_hash) +
                         ' && document.readyState === "complete"', timeout=10)
            else:
                wait_for("document.readyState === 'complete'", timeout=10)
            time.sleep(0.45)
        def viewport(width, height, mobile=False):
            call('Emulation.setDeviceMetricsOverride', {'width': width, 'height': height, 'deviceScaleFactor': 1, 'mobile': mobile})
        def load(hash_value, width=390, height=844, mobile=True):
            viewport(width, height, mobile)
            call('Page.navigate', {'url': 'about:blank'})
            time.sleep(0.3)
            expected = '#' + hash_value.lstrip('#')
            go(HTTP + expected, expected)
        def click(selector):
            return ev('(() => { const n = document.querySelector(' + json.dumps(selector) + '); if (!n) return false; n.click(); return true; })()')
        def type_search(value):
            ev('(() => { const i = document.getElementById("search-input"); i.value = ' + json.dumps(value) +
               '; i.dispatchEvent(new Event("input", {bubbles:true})); })()')
        def capture(name):
            resp = call('Page.captureScreenshot', {'format': 'png'})
            path = os.path.join(OUT, name)
            with open(path, 'wb') as f:
                f.write(base64.b64decode(resp['result']['data']))
            print('screenshot:', path.replace('\\', '/'), os.path.getsize(path), 'bytes')
        def overflow():
            return ev("""(() => {
              const bad = [...document.querySelectorAll('body *')].filter(el => {
                const r = el.getBoundingClientRect(), s = getComputedStyle(el);
                if (!r.width || !r.height || s.display === 'none' || s.visibility === 'hidden') return false;
                if (el.closest('.skip-link, #exploded')) return false;
                return r.right > innerWidth + 1 || r.left < -1;
              }).slice(0, 6).map(el => el.tagName + '.' + el.className + ':' +
                Math.round(el.getBoundingClientRect().left) + '..' + Math.round(el.getBoundingClientRect().right));
              return {scroll: document.documentElement.scrollWidth, body: document.body.scrollWidth,
                      viewport: innerWidth, bad};
            })()""")
        def check_overflow(label):
            value = overflow()
            ok = value['scroll'] <= value['viewport'] + 1 and value['body'] <= value['viewport'] + 1 and not value['bad']
            check(label, ok, json.dumps(value))
        call('Page.enable')
        call('Runtime.enable')
        call('Log.enable')
        call('Network.enable')
        call('Emulation.setEmulatedMedia', {'features': []})
        size = os.path.getsize('dist/index.html')
        print('build-size:', size, 'bytes; gate:', LIMIT, '; deploy-threshold:', 150000)
        check('p2-build-single-file-size', size <= LIMIT, str(size))
        # 150,000 B is Embarko's preferred single-call deploy_app threshold, not a hard app limit;
        # official connectors.md docs support >150 KB via multi-part upload. The 5,000,000 B gate
        # stays hard; if over 150,000 B a recorded byte/scope decision must require that path.
        decision = open('docs/phase-03/byte-scope-decision.md', encoding='utf-8').read() if os.path.exists('docs/phase-03/byte-scope-decision.md') else ''
        transport_ok = (size <= 150000) or (size <= LIMIT and 'multi-part' in decision and '5,000,000' in decision)
        transport = 'single-call deploy_app' if size <= 150000 else ('multi-part upload required per Embarko docs; decision recorded' if transport_ok else 'missing byte-scope decision')
        check('p2-build-transport-path', transport_ok, str(size) + ' bytes; ' + transport)
        # --- Initial home and multi-category search ---
        load('/', 1024, 900, False)
        init = ev("""(() => ({visibleTabs: [...document.querySelectorAll('#category-tabs [role=tab]')]
            .filter(t => !t.hidden).map(t => t.textContent.trim()),
          selected: document.querySelector('[role=tab][aria-selected=true]').dataset.category,
          allHidden: document.getElementById('tab-all').hidden,
          status: document.getElementById('browse-status').textContent,
          cards: document.querySelectorAll('#device-grid .device-card').length,
          live: document.getElementById('browse-status').getAttribute('role') + '|' +
                document.getElementById('browse-status').getAttribute('aria-live')}))()""")
        check('p2-home-initial-categories', init['visibleTabs'] == ['Phones', 'Laptops', 'Headphones'] and
              init['selected'] == 'phones' and init['allHidden'] is True and init['status'] == 'Showing 3 phones' and
              init['cards'] == 3 and init['live'] == 'status|polite', json.dumps(init))
        type_search('battery')
        time.sleep(0.35)
        click('.search-submit')
        wait_for("document.querySelector('[role=tab][aria-selected=true]')?.id === 'tab-all'")
        multi = ev("""(() => ({tab: document.querySelector('[role=tab][aria-selected=true]').id,
          allHidden: document.getElementById('tab-all').hidden,
          status: document.getElementById('browse-status').textContent,
          cards: document.querySelectorAll('#device-grid .device-card').length,
          brands: document.getElementById('device-grid').textContent,
          clearShown: !document.getElementById('browse-clear').hidden,
          focus: document.activeElement.id}))()""")
        check('p2-search-cross-category-all', multi['tab'] == 'tab-all' and multi['allHidden'] is False and
              'across all categories' in multi['status'] and 'battery' in multi['status'] and multi['cards'] == 9 and
              'Phones' in multi['brands'] and 'Laptops' in multi['brands'] and 'Headphones' in multi['brands'] and
              multi['clearShown'] and multi['focus'] == 'browse-title', json.dumps(multi))
        capture('search-all-1024x900.png')
        load('/', 390, 844, True); type_search('battery'); click('.search-submit'); time.sleep(0.35)
        click('#tab-headphones'); time.sleep(0.3)
        wrap_sel = ev("document.querySelector('[role=tab][aria-selected=true]').id + '|' + document.getElementById('browse-status').textContent + '|' + document.getElementById('tab-all').hidden")
        check('p2-search-wrapped-tab-click', wrap_sel == 'tab-headphones|Showing 3 devices for \u201cbattery\u201d|true', wrap_sel)
        load('/', 390, 844, True); type_search('battery'); click('.search-submit'); time.sleep(0.35)
        click('#tab-phones')
        time.sleep(0.3)
        narrowed = ev("document.querySelector('[role=tab][aria-selected=true]').id + '|' + document.getElementById('browse-status').textContent + '|' + document.getElementById('tab-all').hidden + '|' + document.querySelectorAll('#device-grid .device-card').length")
        check('p2-search-narrow-to-category-tab', narrowed == 'tab-phones|Showing 3 devices for \u201cbattery\u201d|true|3', narrowed)
        click('#browse-clear')
        time.sleep(0.3)
        cleared = ev("document.getElementById('browse-status').textContent + '|' + document.getElementById('search-input').value + '|' + document.querySelectorAll('#device-grid .device-card').length + '|' + document.activeElement.id")
        check('p2-search-clear-restores-category', cleared == 'Showing 3 phones||3|search-input', cleared)
        # Editing a multi-category search down to one category re-selects that tab.
        load('/')
        type_search('battery'); click('.search-submit')
        wait_for("document.querySelector('[role=tab][aria-selected=true]')?.id === 'tab-all'")
        type_search('macbook'); click('.search-submit')
        wait_for("document.querySelector('[role=tab][aria-selected=true]')?.dataset.category === 'laptops'")
        refocus = ev("document.querySelector('[role=tab][aria-selected=true]').id + '|' + document.getElementById('tab-all').hidden + '|' + document.getElementById('device-grid').textContent.includes('MacBook Air M1')")
        check('p2-search-all-tab-to-single-category', refocus == 'tab-laptops|true|true', refocus)
        load('/')
        type_search('macbook')
        click('.search-submit')
        wait_for("document.querySelector('[role=tab][aria-selected=true]')?.dataset.category === 'laptops'")
        single = ev("document.getElementById('browse-status').textContent + '|' + document.getElementById('device-grid').textContent.includes('MacBook Air') + '|' + document.querySelectorAll('#device-grid .device-card').length")
        check('p2-search-single-category-switch', 'macbook' in single and single.startswith('Showing 1 device for') and single.endswith('|true|1'), single)
        click('#tab-phones'); time.sleep(0.3)
        scoped_empty = ev("document.getElementById('browse-status').textContent + '|' + document.getElementById('empty-title').textContent + '|' + document.getElementById('empty-state').hidden")
        check('p2-search-narrowed-empty-message', scoped_empty == 'No devices match \u201cmacbook\u201d in Phones.|No devices match \u201cmacbook\u201d in Phones.|false', scoped_empty)
        load('/')
        type_search('iphone13')
        click('.search-submit')
        wait_for("document.getElementById('device-grid').textContent.includes('iPhone 13')")
        alias = ev("document.getElementById('browse-status').textContent + '|' + document.querySelectorAll('#device-grid .device-card').length + '|' + document.getElementById('device-grid').textContent.includes('Samsung')")
        check('p2-search-device-alias-form', alias == 'Showing 1 device for \u201ciphone13\u201d|1|false', alias)
        load('/')
        type_search('nokia 3310')
        click('.search-submit')
        time.sleep(0.35)
        empty = ev("""(() => ({visible: !document.getElementById('empty-state').hidden,
          title: document.getElementById('empty-title').textContent,
          status: document.getElementById('browse-status').textContent,
          clearShown: !document.getElementById('browse-clear').hidden}))()""")
        check('p2-search-no-results-honest', empty['visible'] and 'nokia 3310' in empty['title'] and
              'No devices match' in empty['status'] and empty['clearShown'], json.dumps(empty))
        capture('search-no-results-390x844.png')
        click('#empty-clear')
        type_search('pixel')
        click('.search-submit')
        wait_for("document.getElementById('browse-status').textContent === 'Showing 1 device for \u201cpixel\u201d'")
        check('p2-search-recovery-after-no-results', ev("document.getElementById('empty-state').hidden && document.getElementById('device-grid').textContent.includes('Google Pixel 7')"))
        # --- Suggestions keyboard + navigation to guide / problem ---
        load('/')
        ev("document.getElementById('search-input').focus()")
        type_search('wont charge')
        wait_for("!document.getElementById('search-suggestions').hidden")
        sug = ev("""(() => ({expanded: document.getElementById('search-input').getAttribute('aria-expanded'),
          count: document.querySelectorAll('#search-suggestions [role=option]').length,
          firstProblem: document.querySelector('#search-suggestions [role=option]')?.dataset.problemId,
          kind: document.querySelector('#search-suggestions [role=option]')?.dataset.kind}))()""")
        check('p2-suggestions-problem-alias', sug['expanded'] == 'true' and sug['count'] >= 1 and
              sug['firstProblem'] == 'p-iphone13-port' and sug['kind'] == 'problem', json.dumps(sug))
        key('ArrowDown', 'ArrowDown', 40)
        active = ev("document.getElementById('search-input').getAttribute('aria-activedescendant')")
        check('p2-suggestions-keyboard-active', active == 'suggestion-0', str(active))
        key('Enter', 'Enter', 13)
        wait_for('location.hash === ' + json.dumps(GUIDE) + ' && document.querySelector(".guide-progress")?.textContent === "Step 1 of 7"')
        check('p2-suggestion-problem-opens-guide', ev("!document.getElementById('guide-view').hidden && document.activeElement.id === 'guide-heading'"))
        load('/')
        type_search('screen')
        wait_for("!!document.querySelector('#search-suggestions [data-problem-id=\"p-iphone13-screen\"]')")
        ev("document.querySelector('#search-suggestions [data-problem-id=\"p-iphone13-screen\"]').click()")
        wait_for('location.hash === ' + json.dumps(DEVICE + '/problems/p-iphone13-screen') + ' && !document.getElementById("problem-view").hidden')
        check('p2-suggestion-unguided-problem-opens-problem', ev("document.getElementById('problem-heading').textContent === 'Screen replacement' && document.activeElement.id === 'problem-heading'"))
        ev("document.querySelectorAll('.problem-actions a')[1].click(); true")
        wait_for("location.hash === '#/' && !document.getElementById('home-view').hidden")
        reset_nav = ev("document.getElementById('search-input').value + '|' + document.getElementById('browse-status').textContent + '|' + document.querySelectorAll('#device-grid .device-card').length + '|' + document.getElementById('browse-clear').hidden + '|' + document.getElementById('tab-all').hidden")
        check('p2-browse-all-devices-resets-search', reset_nav == '|Showing 3 phones|3|true|true', reset_nav)
        # --- Category tabs, device browsing, unguided problem ---
        load('/')
        ev("document.getElementById('tab-phones').focus()")
        key('ArrowRight', 'ArrowRight', 39)
        time.sleep(0.3)
        tab1 = ev("document.activeElement.id + '|' + document.querySelector('[role=tab][aria-selected=true]').id + '|' + document.getElementById('browse-status').textContent + '|' + document.getElementById('device-grid').textContent.includes('MacBook Air M1')")
        check('p2-category-tabs-keyboard', tab1 == 'tab-laptops|tab-laptops|Showing 3 laptops|true', tab1)
        key('ArrowRight', 'ArrowRight', 39); time.sleep(0.2)
        key('ArrowRight', 'ArrowRight', 39); time.sleep(0.2)
        wrap_tab = ev("document.activeElement.id + '|' + document.querySelector('[role=tab][aria-selected=true]').id")
        check('p2-category-tabs-skip-hidden-all', wrap_tab == 'tab-phones|tab-phones', wrap_tab)
        key('End', 'End', 35); time.sleep(0.2)
        key('Home', 'Home', 36); time.sleep(0.2)
        key('ArrowRight', 'ArrowRight', 39); time.sleep(0.3)
        click('#device-grid .device-card[data-device-id="lenovo-thinkpad-t14"]')
        wait_for('location.hash === ' + json.dumps(LAPTOP) + ' && !document.getElementById("device-view").hidden')
        device = ev("""(() => ({title: document.getElementById('device-heading').textContent,
          focus: document.activeElement.id,
          rows: document.querySelectorAll('.device-problem').length,
          openLinks: document.querySelectorAll('#device-root a[href*="/guide"]').length,
          problemLinks: document.querySelectorAll('#device-root .problem-link').length,
          noGuide: [...document.querySelectorAll('#device-root .guide-status-chip')].every(n => n.textContent === 'No guide available yet'),
          notice: document.querySelector('.device-view-notice').textContent}))()""")
        check('p2-device-browsing-honest-empty', device['title'] == 'ThinkPad T14' and device['focus'] == 'device-heading' and
              device['rows'] == 5 and device['openLinks'] == 0 and device['problemLinks'] == 5 and device['noGuide'] and
              'No step-by-step guides are available' in device['notice'], json.dumps(device))
        click('#device-root .problem-link')
        wait_for('location.hash === ' + json.dumps(LAPTOP_PROBLEM) + ' && !document.getElementById("problem-view").hidden')
        prob = ev("""(() => ({title: document.getElementById('problem-heading').textContent,
          focus: document.activeElement.id,
          noGuide: document.body.textContent.includes('No guide available yet'),
          guideLinks: document.querySelectorAll('#problem-root a[href*="/guide"]').length,
          actions: [...document.querySelectorAll('.problem-actions a')].map(a => a.textContent.trim())}))()""")
        check('p2-unguided-problem-state', prob['title'] == 'Battery replacement' and prob['focus'] == 'problem-heading' and
              prob['noGuide'] and prob['guideLinks'] == 0 and prob['actions'] == ['Back to ThinkPad T14 issues', 'Browse all devices'], json.dumps(prob))
        capture('problem-no-guide-390x844.png')
        ev('history.back()')
        wait_for('location.hash === ' + json.dumps(LAPTOP) + ' && !document.getElementById("device-view").hidden && document.getElementById("device-heading").textContent === "ThinkPad T14"')
        check('p2-problem-browser-back', ev("document.getElementById('device-heading').textContent === 'ThinkPad T14'"))
        ev('history.forward()')
        wait_for('location.hash === ' + json.dumps(LAPTOP_PROBLEM) + ' && !document.getElementById("problem-view").hidden')
        check('p2-problem-browser-forward', ev("document.getElementById('problem-heading').textContent === 'Battery replacement'"))
        # --- Guided journey: device -> guide -> steps -> Finish -> device ---
        load(DEVICE)
        dev = ev("""(() => ({notice: document.querySelector('.device-view-notice').textContent,
          rows: document.querySelectorAll('.device-problem').length,
          guideLinks: document.querySelectorAll('#device-root a[href*="/guide"]').length,
          chips: [...document.querySelectorAll('.device-problem .guide-status-chip')].map(n => n.textContent.trim())}))()""")
        check('p2-iphone-device-pending-status', 'Guide available for 2 of 3 listed problems' in dev['notice'] and
              'Pending human verification' in dev['notice'] and dev['rows'] == 3 and dev['guideLinks'] == 2 and
              dev['chips'].count('No guide available yet') == 1 and 'Pending human verification' in dev['chips'], json.dumps(dev))
        click('#device-root a[href*="/problems/p-iphone13-port/guide"]')
        time.sleep(0.5)
        wait_for('location.hash === ' + json.dumps(GUIDE) + ' && document.querySelector(".guide-progress")?.textContent === "Step 1 of 7"')
        guide = ev("""(() => ({focus: document.activeElement.id,
          status: document.querySelector('.guide-status').textContent,
          verifiedClaim: document.querySelector('.guide-status').textContent.includes('Guide status: VERIFIED'),
          source: document.querySelector('.guide-source-brief')?.textContent || '',
          safetyVisible: !document.querySelector('.guide-safety').closest('details')}))()""")
        check('p2-guide-pending-and-source-visible', guide['focus'] == 'guide-heading' and
              'PENDING VERIFICATION' in guide['status'] and 'not yet checked and approved' in guide['status'] and
              guide['verifiedClaim'] is False and 'Apple Support' in guide['source'] and '108805' in guide['source'] and
              guide['safetyVisible'], json.dumps(guide))
        capture('guide-step1-390x844.png')
        click('.guide-nav .btn-primary')
        wait_for('location.hash === ' + json.dumps(GUIDE + '/steps/2') + ' && document.querySelector(".guide-progress")?.textContent === "Step 2 of 7"')
        check('p2-guide-next-step', ev("document.activeElement.id === 'guide-step-title' && !!document.querySelector('.guide-illustration svg')"))
        load(GUIDE + '/steps/7')
        check('p2-guide-finish-contract', ev("""(() => { const f = document.querySelector('.guide-finish');
          return !!f && f.textContent.trim() === 'Finish Guide' && f.getAttribute('href') === """ + json.dumps(DEVICE) + """ &&
            !!document.querySelector('.guide-completion') && !document.querySelector('.guide-nav .btn-primary[href*="/steps/"]'); })()"""))
        click('.guide-finish')
        wait_for('location.hash === ' + json.dumps(DEVICE) + ' && !document.getElementById("device-view").hidden && document.activeElement.id === "device-heading"')
        check('p2-guide-finish-returns-device', ev("document.getElementById('device-heading').textContent === 'iPhone 13'"))
        capture('device-iphone13-390x844.png')
        ev('history.back()')
        wait_for('location.hash === ' + json.dumps(GUIDE + '/steps/7') + ' && !!document.querySelector(".guide-finish")')
        check('p2-guide-finish-back', ev("document.querySelector('.guide-progress').textContent === 'Step 7 of 7'"))
        # --- Direct problem routes and guide fallback ---
        load(PROBLEM_GUIDE)
        check('p2-guided-problem-page', ev("""(() => ({title: document.getElementById('problem-heading').textContent,
          open: document.querySelector('.problem-actions .btn-primary')?.getAttribute('href'),
          status: document.querySelector('.problem-guidance .guide-status')?.textContent || ''}))()""")['open'] == GUIDE)
        click('.problem-actions .btn-primary')
        wait_for('location.hash === ' + json.dumps(GUIDE) + ' && document.querySelector(".guide-progress")?.textContent === "Step 1 of 7"')
        check('p2-problem-to-guide', ev("!document.getElementById('guide-view').hidden"))
        viewport(390, 844, True)
        call('Page.navigate', {'url': 'about:blank'})
        time.sleep(0.3)
        go(HTTP + PROBLEM_EMPTY + '/guide', PROBLEM_EMPTY)
        wait_for('!document.getElementById("problem-view").hidden')
        fallback = ev("""(() => ({title: document.getElementById('problem-heading').textContent,
          canonical: location.hash,
          noGuide: document.body.textContent.includes('No guide available yet'),
          otherLinks: [...document.querySelectorAll('.problem-other a')].map(a => a.getAttribute('href')),
          otherText: document.querySelector('.problem-other')?.textContent || ''}))()""")
        check('p2-missing-guide-url-fallback-to-problem', fallback['title'] == 'Screen replacement' and
              fallback['canonical'] == PROBLEM_EMPTY and fallback['noGuide'] and
              fallback['otherLinks'] and GUIDE in fallback['otherLinks'] and 'Pending human verification' in fallback['otherText'], json.dumps(fallback))
        viewport(1024, 900, False); time.sleep(0.25); capture('problem-no-guide-1024x900.png')
        # Battery replacement is listed first; click the port guide explicitly by href.
        # Use the .problem-other section anchor containing the port guide slug.
        ev("""(() => { const links = [...document.querySelectorAll('.problem-other a')];
          const port = links.find(a => a.getAttribute('href')?.includes('p-iphone13-port'));
          return port ? (port.click(), true) : false; })()""")
        wait_for('location.hash === ' + json.dumps(GUIDE) + ' && document.querySelector(".guide-progress")?.textContent === "Step 1 of 7"')
        check('p2-empty-state-recovery-to-device-guide', ev("!document.getElementById('guide-view').hidden"))
        load(DEVICE + '/problems/not-a-real-problem')
        check('p2-invalid-problem-notfound', ev("!document.getElementById('notfound-view').hidden && document.getElementById('problem-view').hidden"))
        load('#/devices/phones/not-a-device')
        check('p2-invalid-device-notfound', ev("!document.getElementById('notfound-view').hidden"))
        # --- Dead dialog removed; device cards remain keyboard-operable ---
        load(DEVICE)
        check('p2-dead-dialog-removed', ev("!document.getElementById('device-dialog') && !document.querySelector('dialog')"))
        load('/')
        ev("document.querySelector('#device-grid .device-card').focus(); true")
        check('p2-device-card-keyboard-focusable', ev("document.activeElement.classList.contains('device-card')"))
        key('Enter', 'Enter', 13, '\r')
        wait_for('location.hash === ' + json.dumps(DEVICE) + ' && !document.getElementById("device-view").hidden', timeout=5)
        check('p2-device-card-keyboard-enter', ev("document.activeElement.id === 'device-heading'"))
        load('/')
        ev("document.querySelector('#device-grid .device-card').focus(); true")
        key(' ', 'Space', 32, ' ')
        wait_for('location.hash === ' + json.dumps(DEVICE) + ' && !document.getElementById("device-view").hidden', timeout=5)
        check('p2-device-card-keyboard-space', ev("document.activeElement.id === 'device-heading'"))
        ev("location.reload(); true")
        wait_for("document.readyState === 'complete'")
        # --- Responsive overflow and fresh screenshots ---
        routes = [('/', 1), (DEVICE, 1), (PROBLEM_EMPTY, 1), (PROBLEM_GUIDE, 1), (GUIDE + '/steps/3', 1), (GUIDE + '/steps/7', 1), (LAPTOP_PROBLEM, 1)]
        viewports = [(320, 700, True), (390, 844, True), (844, 390, True), (768, 1024, False), (1024, 900, False), (1440, 1000, False)]
        for hash_value, _ in routes:
            for width, height, mobile in viewports:
                load(hash_value, width, height, mobile)
                check_overflow(f'p2-overflow-{hash_value.strip("#/").replace("/", "-")[:34]}-{width}x{height}')
        shots = [('/', 390, 844, True, 'home-390x844.png'), ('/', 1440, 1000, False, 'home-1440x1000.png'),
                 (DEVICE, 1024, 900, False, 'device-iphone13-1024x900.png'),
                 (PROBLEM_EMPTY, 390, 844, True, 'problem-no-guide-390x844.png'),
                 (PROBLEM_GUIDE, 390, 844, True, 'problem-guided-390x844.png'),
                 (GUIDE + '/steps/7', 1024, 900, False, 'guide-step7-1024x900.png'),
                 (GUIDE + '/steps/3', 844, 390, True, 'guide-landscape-844x390.png'),
                 (LAPTOP, 390, 844, True, 'device-laptop-390x844.png')]
        for hash_value, width, height, mobile, name in shots:
            load(hash_value, width, height, mobile)
            capture(name)
        load('/', 390, 844, True)
        type_search('battery'); click('.search-submit'); time.sleep(0.45)
        ev("document.getElementById('browse').scrollIntoView({behavior:'auto', block:'start'})"); time.sleep(0.2)
        capture('search-all-390x844.png')
        chip = ev("Math.round(document.getElementById('browse-clear').getBoundingClientRect().height)")
        check('p2-mobile-chip-clear-touch-target', chip >= 44, str(chip))
        load(GUIDE + '/steps/3', 390, 844, True)
        ev("document.querySelector('.guide-step-layout').scrollIntoView({behavior:'auto', block:'center'})"); time.sleep(0.25)
        capture('guide-step3-390x844.png')
        load(GUIDE + '/steps/3', 844, 390, True)
        ev("document.querySelector('.guide-step-layout').scrollIntoView({behavior:'auto', block:'start'})"); time.sleep(0.25)
        capture('guide-step3-landscape-844x390.png')
        load(GUIDE + '/steps/7', 1024, 900, False)
        ev("document.querySelector('.guide-completion').scrollIntoView({behavior:'auto', block:'start'})"); time.sleep(0.2)
        capture('guide-step7-completion-1024x900.png')
        call('Emulation.setEmulatedMedia', {'features': [{'name': 'prefers-color-scheme', 'value': 'light'}]})
        load('/', 1440, 1000, False); capture('home-light-1440x1000.png')
        load(DEVICE, 390, 844, True); capture('device-iphone13-light-390x844.png')
        call('Emulation.setEmulatedMedia', {'features': []})
        load('/', 768, 1024, False); capture('home-768x1024.png')
        load(DEVICE, 320, 700, True); capture('device-iphone13-320x700.png')
        # Touch-target / readability checks on mobile route cards.
        load(PROBLEM_EMPTY, 390, 844, True)
        tap = ev("""(() => { const l = document.querySelector('.guide-back').getBoundingClientRect();
          const b = document.querySelector('.problem-actions .btn').getBoundingClientRect();
          return [Math.round(l.height), Math.round(b.height), Math.round(b.width)]; })()""")
        check('p2-mobile-touch-targets', tap[0] >= 44 and tap[1] >= 44 and tap[2] >= 44, str(tap))
        # --- Reduced motion and forced colors on new views ---
        call('Emulation.setEmulatedMedia', {'features': [{'name': 'prefers-reduced-motion', 'value': 'reduce'}]})
        load(PROBLEM_EMPTY)
        reduced = ev("""(() => ({matches: matchMedia('(prefers-reduced-motion: reduce)').matches,
          reveals: [...document.querySelectorAll('[data-reveal]')].every(n => getComputedStyle(n).opacity === '1'),
          animation: getComputedStyle(document.querySelector('.problem-guidance')).animationName}))()""")
        check('p2-reduced-motion-problem-view', reduced['matches'] and reduced['reveals'] and reduced['animation'] == 'none', json.dumps(reduced))
        call('Emulation.setEmulatedMedia', {'features': [{'name': 'forced-colors', 'value': 'active'}]})
        load(DEVICE)
        fc = ev("""(() => { const row = getComputedStyle(document.querySelector('.device-problem'));
          const btn = getComputedStyle(document.querySelector('.device-problem .btn'));
          return {forced: matchMedia('(forced-colors: active)').matches, row: row.borderTopWidth + ' ' + row.borderTopStyle,
                  btn: btn.borderTopWidth + ' ' + btn.borderTopStyle}; })()""")
        check('p2-forced-colors-device-view', fc['forced'] and fc['row'] == '1px solid' and fc['btn'] == '1px solid', json.dumps(fc))
        load('/')
        tab_fc = ev("""(() => { const sel = getComputedStyle(document.querySelector('.tab[aria-selected="true"]')); const un = getComputedStyle(document.querySelector('.tab[aria-selected="false"]:not([hidden])')); return [sel.borderTopWidth, sel.textDecorationLine, un.borderTopWidth, un.textDecorationLine].join('|'); })()""")
        check('p2-forced-colors-active-tab', tab_fc == '2px|underline|1px|none', tab_fc)
        call('Emulation.setEmulatedMedia', {'features': []})
        load(DEVICE)
        h_device = ev("document.querySelectorAll('#device-view h1').length === 1 && document.getElementById('device-heading').tagName === 'H1' && document.querySelector('#home-view h1').closest('[hidden]') !== null")
        load(PROBLEM_EMPTY)
        h_problem = ev("document.querySelectorAll('#problem-view h1').length === 1 && document.getElementById('problem-heading').tagName === 'H1'")
        load(GUIDE)
        h_guide = ev("document.querySelectorAll('#guide-view h1').length === 1 && document.getElementById('guide-heading').tagName === 'H1'")
        load('#/nope')
        h_nf = ev("document.querySelectorAll('#notfound-view h1').length === 1")
        check('p2-route-headings-are-h1', h_device and h_problem and h_guide and h_nf, json.dumps([h_device, h_problem, h_guide, h_nf]))
        # --- console / network errors ---
        ev('true')
        errors = []
        for event in events:
            method, params = event.get('method'), event.get('params', {})
            if method == 'Runtime.exceptionThrown':
                errors.append('exception: ' + json.dumps(params)[:400])
            elif method == 'Runtime.consoleAPICalled' and params.get('type') == 'error':
                errors.append('console: ' + json.dumps(params)[:400])
            elif method == 'Log.entryAdded' and params.get('entry', {}).get('level') == 'error':
                errors.append('log: ' + json.dumps(params)[:400])
            elif method == 'Network.responseReceived' and params.get('response', {}).get('status', 0) >= 400:
                errors.append('HTTP: ' + json.dumps(params)[:400])
            elif method == 'Network.loadingFailed' and not params.get('canceled'):
                errors.append('network: ' + json.dumps(params)[:400])
        check('p2-console-and-network-errors', not errors, json.dumps(errors[:5]))
        print('phase02-failures:', len(failures), failures)
        if failures:
            raise SystemExit(f'Phase 02 checks failed: {failures}')
    finally:
        chrome.terminate()
        server.terminate()
if __name__ == '__main__':
    main()
