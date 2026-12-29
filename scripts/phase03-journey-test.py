"""REPAIRIQ Phase 03 Interactive Diagnostic Paths browser journey / a11y / responsive checks.
Run from the project root: npm run build && python -I -u scripts/phase03-journey-test.py
Serves dist/ and drives headless Chrome via CDP. Screenshots go to
docs/phase-03/evidence/. Headless emulation is not physical-device, screen-reader
or human visual proof.
"""
import base64
import json
import os
import subprocess
import tempfile
import time
import urllib.request
import websocket
PORT = 19265
HTTP = 'http://127.0.0.1:14177/'
LIMIT = 5000000
DEVICE = '#/devices/phones/apple-iphone-13'
PROBLEM = DEVICE + '/problems/p-iphone13-port'
DIAG = PROBLEM + '/diagnose'
GUIDE = PROBLEM + '/guide'
EMPTY_PROBLEM = DEVICE + '/problems/p-iphone13-screen'
NO_FLOW_DIAG = EMPTY_PROBLEM + '/diagnose'
OUT = os.path.join('docs', 'phase-03', 'evidence')
STATE_JS = """(() => {
  const root = document.getElementById('problem-root');
  const outcomes = document.querySelector('.guide-outcome');
  return {hash: location.hash,
    problemView: !document.getElementById('problem-view').hidden,
    notFound: !document.getElementById('notfound-view').hidden,
    guideView: !document.getElementById('guide-view').hidden,
    title: document.getElementById('problem-heading')?.textContent || '',
    focus: document.activeElement.id,
    heading: document.getElementById('diag-state-heading')?.textContent || '',
    headingTag: document.getElementById('diag-state-heading')?.tagName || '',
    progress: document.querySelector('.guide-progress')?.textContent || '',
    live: document.getElementById('diag-live')?.textContent || '',
    radios: [...document.querySelectorAll('input[name=diag-answer]')].map(n => n.value),
    checked: [...document.querySelectorAll('input[name=diag-answer]')].filter(n => n.checked).map(n => n.value),
    errorHidden: document.getElementById('diag-error')?.hidden,
    errorText: document.getElementById('diag-error')?.textContent || '',
    reviews: [...document.querySelectorAll('.guide-section .guide-list li')].map(n => n.textContent.replace(/\\s+/g, ' ').trim()),
    actions: [...document.querySelectorAll('.problem-actions a')].map(n => n.textContent.trim()),
    guideLinks: [...document.querySelectorAll('.problem-actions a')].filter(n => (n.getAttribute('href') || '').includes('/guide')).map(n => n.getAttribute('href')),
    kind: outcomes ? outcomes.querySelector('.micro-label')?.textContent || '' : '',
    body: outcomes ? outcomes.textContent.replace(/\\s+/g, ' ').trim() : '',
    stopNotes: [...document.querySelectorAll('.guide-step-stop p')].map(n => n.textContent.trim()),
    describedby: document.getElementById('diag-state-heading')?.getAttribute('aria-describedby') || '',
    status: document.querySelector('.guide-status')?.textContent || '',
    source: document.querySelector('.guide-source-brief')?.textContent || '',
    summary: document.querySelector('.problem-symptom')?.textContent || '',
    hasForm: !!document.querySelector('#problem-root form'),
    rootText: root ? root.textContent : ''};
})()"""
def main():
    os.makedirs(OUT, exist_ok=True)
    server = subprocess.Popen(
        ['python', '-m', 'http.server', '14177', '--bind', '127.0.0.1', '--directory', 'dist'],
        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    chrome = subprocess.Popen([
        'C:/Program Files/Google/Chrome/Application/chrome.exe',
        '--headless=new', '--disable-gpu', '--disable-dev-shm-usage', '--no-first-run', '--no-default-browser-check',
        f'--remote-debugging-port={PORT}', '--remote-allow-origins=*',
        '--user-data-dir=' + tempfile.mkdtemp(prefix='repairiq-p3-cdp-').replace('\\', '/'),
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
            raise SystemExit('phase03: page server or Chrome CDP did not start in 20s')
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
        def key(name, code, number, text=None):
            base = {'key': name, 'code': code, 'windowsVirtualKeyCode': number, 'nativeVirtualKeyCode': number}
            down = dict(base, type='keyDown')
            if text:
                down['text'] = text
            call('Input.dispatchKeyEvent', down)
            call('Input.dispatchKeyEvent', dict(base, type='keyUp'))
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
            time.sleep(0.25)
        def viewport(width, height, mobile=False):
            call('Emulation.setDeviceMetricsOverride', {'width': width, 'height': height, 'deviceScaleFactor': 1, 'mobile': mobile})

        def load(hash_value, width=390, height=844, mobile=True, wait_extra='', expect_hash=None):
            viewport(width, height, mobile)
            call('Page.navigate', {'url': 'about:blank'})
            time.sleep(0.12)
            expected = '#' + (expect_hash or hash_value).lstrip('#')
            go(HTTP + '#' + hash_value.lstrip('#'), expected)
            if wait_extra:
                wait_for(wait_extra)

        def click(selector):
            return ev('(() => { const n = document.querySelector(' + json.dumps(selector) + '); if (!n) return false; n.click(); return true; })()')

        def click_text(selector, text):
            return ev('(() => { const n = [...document.querySelectorAll(' + json.dumps(selector) + ')]' +
                      '.find(x => x.textContent.trim() === ' + json.dumps(text) + '); if (!n) return false; n.click(); return true; })()')

        def type_search(value):
            ev('(() => { const i = document.getElementById("search-input"); i.value = ' + json.dumps(value) +
               '; i.dispatchEvent(new Event("input", {bubbles:true})); })()')

        def capture(name):
            resp = call('Page.captureScreenshot', {'format': 'png'})
            path = os.path.join(OUT, name)
            with open(path, 'wb') as f:
                f.write(base64.b64decode(resp['result']['data']))
            print('screenshot:', path.replace('\\', '/'), os.path.getsize(path), 'bytes')

        def state():
            return ev(STATE_JS)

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

        def answer(value, expect_hash):
            ok = ev('(() => { const n = document.querySelector(' + json.dumps(f'input[name=diag-answer][value="{value}"]') + '); if (!n) return false; n.click(); return true; })()')
            if not ok:
                raise RuntimeError('missing radio ' + value)
            click('#problem-root form button[type=submit]')
            wait_for('location.hash === ' + json.dumps(expect_hash))
            time.sleep(0.15)

        for m in ('Page.enable', 'Runtime.enable', 'Log.enable', 'Network.enable'):
            call(m)
        call('Emulation.setEmulatedMedia', {'features': []})
        size = os.path.getsize('dist/index.html')
        dist_files = sorted(os.listdir('dist'))
        # Entry-file build: dist/index.html plus exactly the lazy Three.js
        # chunks under dist/assets/. Any other top-level file fails.
        lazy = sorted(os.listdir('dist/assets')) if os.path.isdir('dist/assets') else []
        lazy_ok = len(lazy) == 2 and any(f.startswith('three-') for f in lazy) \
            and any(f.startswith('world3d-') for f in lazy)
        layout_ok = dist_files == ['assets', 'index.html'] and lazy_ok
        print('build-size:', size, 'bytes; gate:', LIMIT, '; preferred-single-call:', 150000)
        print('dist-layout:', dist_files, 'lazy:', lazy)
        check('p3-build-single-file-size', size <= LIMIT and layout_ok,
              str(size) + ' layout=' + str(dist_files) + ' lazy=' + str(lazy))
        # --- Device -> problem -> diagnostic entry journey ---
        load('/', 1024, 900, False)
        type_search('iphone13')
        click('.search-submit')
        wait_for("document.getElementById('device-grid').textContent.includes('iPhone 13')")
        click('#device-grid .device-card[data-device-id="apple-iphone-13"]')
        wait_for('location.hash === ' + json.dumps(DEVICE) + ' && !document.getElementById("device-view").hidden')
        ev("document.querySelector('#device-root .problem-link[href$=\"/problems/p-iphone13-port\"]').click(); true")
        wait_for('location.hash === ' + json.dumps(PROBLEM) + ' && !document.getElementById("problem-view").hidden')
        entry = ev("""(() => ({title: document.getElementById('problem-heading').textContent,
          focus: document.activeElement.id,
          guidePrimary: document.querySelector('.problem-actions .btn-primary')?.getAttribute('href'),
          startHref: [...document.querySelectorAll('#problem-root a')].find(a => a.textContent.trim() === 'Start troubleshooting')?.getAttribute('href'),
          chips: [...document.querySelectorAll('.problem-actions .guide-status-chip')].map(n => n.textContent).join(' | '),
          sections: document.querySelectorAll('#problem-root .problem-guidance').length,
          sevColor: getComputedStyle(document.querySelector('.sev-medium')).color,
          guideLinks: document.querySelectorAll('#problem-root a[href*="/guide"]').length}))()""")
        check('p3-device-to-problem-entry', entry['title'] == 'Charging port issue' and entry['focus'] == 'problem-heading' and
              entry['guidePrimary'] == GUIDE and entry['startHref'] == DIAG and entry['guideLinks'] >= 1 and
              entry['sections'] == 1 and 'Guided questions: Pending human verification' in entry['chips'] and
              entry['sevColor'] == 'rgb(243, 199, 123)', json.dumps(entry))
        load(PROBLEM, 390, 844, True)
        capture('problem-diagnostic-entry-390x844.png')
        click_text('#problem-root a', 'Start troubleshooting')
        wait_for('location.hash === ' + json.dumps(DIAG) + ' && !!document.getElementById("diag-state-heading")')
        time.sleep(0.18)
        s = state()
        check('p3-start-question-1', s['hash'] == DIAG and s['title'] == 'iPhone 13 charging checks' and
              s['focus'] == 'diag-state-heading' and s['heading'].startswith('Any heat, swelling') and
              s['headingTag'] == 'H2' and s['progress'] == 'Question 1 of up to 6' and
              s['radios'] == ['y', 'n'] and s['checked'] == [] and s['hasForm'] and
              'PENDING VERIFICATION' in s['status'] and 'not yet checked and approved' in s['status'] and
              'Apple Support' in s['source'] and '108805' in s['source'] and s['live'] == 'Question 1 of up to 6', json.dumps(s))
        ev("window.__diagLive = document.getElementById('diag-live'); true")
        sem = ev("""(() => ({
          h1: document.querySelectorAll('#problem-view h1').length,
          h2: document.querySelectorAll('#problem-view h2').length,
          fieldset: !!document.querySelector('fieldset[aria-labelledby="diag-state-heading"]'),
          legend: document.querySelector('fieldset legend')?.textContent || '',
          labels: [...document.querySelectorAll('.diag-opt')].every(l => l.querySelector('input[type=radio]') && l.textContent.trim().length > 3),
          sameName: [...document.querySelectorAll('input[name=diag-answer]')].every(i => i.name === 'diag-answer'),
          live: ['role', 'aria-live', 'aria-atomic'].map(a => document.getElementById('diag-live').getAttribute(a)).join('|'),
          panelLabel: document.querySelector('.guide-section').getAttribute('aria-labelledby') === 'diag-state-heading',
          empty: [...document.querySelectorAll('#problem-root a, #problem-root button')].filter(n => !n.textContent.trim() && !n.getAttribute('aria-label')).length}))()""")
        check('p3-semantic-a11y-markup', sem['h1'] == 1 and sem['h2'] == 1 and sem['fieldset'] and sem['legend'] == 'Choose one answer' and
              sem['labels'] and sem['sameName'] and sem['live'] == 'status|polite|true' and sem['panelLabel'] and sem['empty'] == 0, json.dumps(sem))
        capture('diag-question-1-390x844.png')
        # --- Form validation + question-to-question progression ---
        click('#problem-root form button[type=submit]'); time.sleep(0.25)
        err = state()
        check('p3-form-requires-answer', err['hash'] == DIAG and err['errorHidden'] is False and
              'Choose an answer' in err['errorText'] and ev("document.activeElement.value === 'y'") and
              ev("document.querySelector('.diag-opts').getAttribute('aria-describedby') === 'diag-error'"), json.dumps(err))
        answer('n', DIAG + '/n')
        s2 = state()
        check('p3-question-2-progression', s2['heading'].startswith('Is the cable or adapter visibly damaged') and
              s2['focus'] == 'diag-state-heading' and s2['progress'] == 'Question 2 of up to 6' and
              s2['checked'] == [] and len(s2['reviews']) == 1 and 'No - none of these' in s2['reviews'][0] and
              s2['live'] == 'Question 2 of up to 6' and s2['errorHidden'] is True and
              ev("window.__diagLive === document.getElementById('diag-live')"), json.dumps(s2))
        answer('n', DIAG + '/n/n')
        s3 = state()
        check('p3-question-3-progression', s3['heading'].startswith('What happens when you plug in') and
              s3['focus'] == 'diag-state-heading' and s3['progress'] == 'Question 3 of up to 6' and
              len(s3['radios']) == 5 and len(s3['reviews']) == 2, json.dumps(s3))
        capture('diag-question-3-390x844.png')
        # --- Branch to guide-linked outcome + guide navigation/back ---
        answer('p80', DIAG + '/n/n/p80')
        out = state()
        check('p3-outcome-p80-info', out['heading'] == 'Charging stops at 80%' and out['kind'] == 'Info' and
              'Optimised Battery Charging' in out['body'] and 'expected behaviour' in out['body'] and
              out['guideLinks'] == [] and out['actions'] == ['Restart questions', 'Back to problem page'] and
              out['focus'] == 'diag-state-heading' and out['live'] == 'Outcome: Info' and
              out['describedby'] == 'diag-outcome-body' and len(out['reviews']) == 3 and
              'PENDING VERIFICATION' in out['status'], json.dumps(out))
        capture('diag-outcome-info-390x844.png')
        # --- Other branch outcomes (direct routes) ---
        load(DIAG + '/y')
        stop = state()
        check('p3-stop-hazard-no-guide', stop['heading'] == 'Stop - do not continue' and stop['kind'] == 'Stop' and
              'burning smell' in stop['body'] and 'not sure' in stop['body'] and stop['guideLinks'] == [] and
              stop['actions'] == ['Restart questions', 'Back to problem page'] and stop['focus'] == 'diag-state-heading' and
              stop['live'] == 'Outcome: Stop', json.dumps(stop))
        capture('diag-outcome-stop-390x844.png')
        load(DIAG + '/n/n/none/still/n')
        port = state()
        check('p3-stop-port-hazard', port['heading'] == 'Stop - port may need service' and port['kind'] == 'Stop' and
              'Never insert tools or liquid' in port['body'] and port['guideLinks'] == [] and
              port['live'] == 'Outcome: Stop', json.dumps(port))
        load(DIAG + '/n/u')
        lim = state()
        check('p3-outcome-limited', lim['heading'] == 'Not enough information' and lim['kind'] == 'Limited' and
              'No diagnosis' in lim['body'] and lim['guideLinks'] == [GUIDE] and lim['live'] == 'Outcome: Limited', json.dumps(lim))
        capture('diag-outcome-limited-390x844.png')
        load(DIAG + '/n/n/none/still/y/dmg')
        svc = state()
        check('p3-outcome-service', svc['heading'] == 'Contact professional service' and svc['kind'] == 'Service' and
              'Contact Apple Support' in svc['body'] and svc['guideLinks'] == [GUIDE] and svc['live'] == 'Outcome: Service', json.dumps(svc))
        capture('diag-outcome-service-390x844.png')
        load(DIAG + '/n/n/ok')
        res = state()
        check('p3-outcome-resolved-not-diagnosis', res['heading'] == 'Charging normally again' and res['kind'] == 'Resolved' and
              'Not a confirmed diagnosis' in res['body'] and res['guideLinks'] == [] and
              res['actions'] == ['Restart questions', 'Back to problem page'] and res['live'] == 'Outcome: Resolved', json.dumps(res))
        capture('diag-outcome-resolved-390x844.png')
        # --- Guide-linked outcome navigation and back ---
        load(DIAG + '/n/n/none/notyet')
        chk = state()
        check('p3-outcome-safe-check', chk['heading'] == 'Next safe checks' and chk['kind'] == 'Safe check' and
              'Never insert tools or liquid' in chk['body'] and chk['guideLinks'] == [GUIDE] and
              chk['live'] == 'Outcome: Safe check' and chk['focus'] == 'diag-state-heading' and
              chk['describedby'] == 'diag-outcome-body' and len(chk['reviews']) == 4, json.dumps(chk))
        capture('diag-outcome-check-390x844.png')
        clicked = click('.problem-actions a[href*="/guide"]')
        if not clicked:
            raise RuntimeError('guide action link not found: ' + json.dumps(state()))
        wait_for('location.hash === ' + json.dumps(GUIDE) + ' && document.querySelector("#guide-view .guide-progress")?.textContent === "Step 1 of 7"')
        guide = ev("""(() => ({steps: document.querySelectorAll('#guide-view .guide-index li').length,
          status: document.querySelector('#guide-view .guide-status')?.textContent || '',
          safety: !document.querySelector('#guide-view .guide-safety').closest('details')}))()""")
        check('p3-guide-outcome-opens-pending-guide', guide['steps'] == 7 and 'PENDING VERIFICATION' in guide['status'] and guide['safety'], json.dumps(guide))
        ev('history.back()')
        wait_for('location.hash === ' + json.dumps(DIAG + '/n/n/none/notyet') + ' && document.getElementById("diag-state-heading")?.textContent === "Next safe checks"')
        check('p3-guide-outcome-browser-back', ev("!document.getElementById('problem-view').hidden"))
        # --- Backtracking, changed answers, restart, history, refresh ---
        load(DIAG + '/n/n/none/still')
        q5 = state()
        check('p3-question-5-port-stop-visible', q5['heading'].startswith('With the cable unplugged, is the port clear') and
              any('Debris is stuck deep' in n for n in q5['stopNotes']), json.dumps(q5['stopNotes']))
        capture('diag-question-5-390x844.png')
        click_text('.problem-actions a', 'Back')
        wait_for('location.hash === ' + json.dumps(DIAG + '/n/n/none'))
        back = state()
        check('p3-back-to-previous-question', back['heading'].startswith('Have you seated all connections') and
              back['progress'] == 'Question 4 of up to 6' and len(back['reviews']) == 3 and
              any('hot' in n or 'burning' in n for n in back['stopNotes']), json.dumps(back))
        load(DIAG + '/n/n/none/still/y')
        q6 = state()
        check('p3-question-6-stop-visible', q6['heading'].startswith('After a 30-minute charge') and
              any('hot' in n for n in q6['stopNotes']) and 'Buttons damaged or stuck' in q6['rootText'], json.dumps(q6['stopNotes']))
        capture('diag-question-6-390x844.png')
        load(DIAG + '/n/n/none')
        answer('ok', DIAG + '/n/n/none/ok')
        changed = state()
        check('p3-changed-answer-follows-new-branch', changed['heading'] == 'Charging normally again' and
              len(changed['reviews']) == 4 and 'Yes, it now charges normally or turns on' in changed['reviews'][-1] and
              'still not charging' not in changed['body'], json.dumps(changed))
        load(DIAG + '/n/n/none/still/y/still')
        check('p3-service-before-change', state()['heading'] == 'Contact professional service')
        click('.guide-section .problem-link[aria-label^="Change answer 3:"]')
        wait_for('location.hash === ' + json.dumps(DIAG + '/n/n'))
        chg = state()
        check('p3-review-change-reopens-question', chg['heading'].startswith('What happens when you plug in') and
              chg['checked'] == [] and len(chg['reviews']) == 2 and chg['focus'] == 'diag-state-heading', json.dumps(chg))
        answer('p80', DIAG + '/n/n/p80')
        check('p3-changed-earlier-answer-new-outcome', state()['heading'] == 'Charging stops at 80%')
        click_text('.problem-actions a', 'Restart questions')
        wait_for('location.hash === ' + json.dumps(DIAG) + ' && !!document.querySelector("#problem-root form")')
        rs = state()
        check('p3-restart-clears-state', rs['heading'].startswith('Any heat, swelling') and rs['checked'] == [] and
              rs['reviews'] == [] and rs['progress'] == 'Question 1 of up to 6', json.dumps(rs))
        load(DIAG + '/n/n')
        click_text('.problem-actions a', 'Restart')
        wait_for('location.hash === ' + json.dumps(DIAG) + ' && !!document.querySelector("#problem-root form")')
        check('p3-question-nav-restart', state()['reviews'] == [] and state()['checked'] == [])
        load(DIAG)
        answer('n', DIAG + '/n')
        answer('n', DIAG + '/n/n')
        ev('history.back()')
        wait_for('location.hash === ' + json.dumps(DIAG + '/n') + ' && document.getElementById("diag-state-heading")?.textContent.startsWith("Is the cable")')
        check('p3-browser-back-question', state()['progress'] == 'Question 2 of up to 6')
        ev('history.forward()')
        wait_for('location.hash === ' + json.dumps(DIAG + '/n/n') + ' && document.getElementById("diag-state-heading")?.textContent.startsWith("What happens")')
        check('p3-browser-forward-question', state()['progress'] == 'Question 3 of up to 6')
        ev('location.reload(); true')
        wait_for('document.readyState === "complete" && !!document.getElementById("diag-state-heading")')
        time.sleep(0.3)
        ref = state()
        check('p3-refresh-keeps-route-state', ref['hash'] == DIAG + '/n/n' and ref['heading'].startswith('What happens') and
              len(ref['reviews']) == 2 and ref['focus'] == 'diag-state-heading', json.dumps(ref))
        # --- Invalid routes, unsupported problem flows, direct deep links ---
        load(DIAG + '/bogus')
        bad = state()
        check('p3-invalid-answer-trail-safe-state', bad['heading'] == 'This diagnostic link is not valid' and
              bad['body'] == '' and 'Restart questions' in bad['actions'] and 'Back to problem page' in bad['actions'] and
              bad['guideLinks'] == [] and 'not valid' in bad['live'] and bad['focus'] == 'diag-state-heading' and
              'PENDING VERIFICATION' in bad['status'], json.dumps(bad))
        capture('diag-invalid-390x844.png')
        load(DIAG + '/n/n/ok/n')
        check('p3-answer-after-outcome-invalid', state()['heading'] == 'This diagnostic link is not valid')
        load(EMPTY_PROBLEM + '/diagnose', wait_extra='location.hash === ' + json.dumps(EMPTY_PROBLEM), expect_hash=EMPTY_PROBLEM)
        noflow = state()
        check('p3-unsupported-flow-honest-unavailable', noflow['hash'] == EMPTY_PROBLEM and noflow['title'] == 'Screen replacement' and
              noflow['focus'] == 'problem-heading' and 'No guided diagnostic questions yet.' in noflow['rootText'] and
              'Start troubleshooting' not in noflow['rootText'] and not noflow['hasForm'] and
              'No guide available yet' in noflow['rootText'], json.dumps(noflow))
        capture('problem-no-diagnostic-390x844.png')
        load(DEVICE + '/problems/not-real/diagnose')
        check('p3-invalid-problem-notfound', state()['notFound'])
        load('#/devices/phones/not-a-device/problems/p-iphone13-port/diagnose')
        check('p3-invalid-device-notfound', state()['notFound'])
        load(DIAG + '/n/n/p80', 1024, 900, False)
        check('p3-direct-outcome-route', state()['heading'] == 'Charging stops at 80%' and state()['focus'] == 'diag-state-heading')
        capture('diag-outcome-info-1024x900.png')
        # --- Keyboard operation, focus indicator, screen-reader announcements ---
        load(DIAG)
        ev("document.querySelector('input[type=radio]').focus()")
        time.sleep(0.15)
        focus_ring = ev("""(() => { const l = document.querySelector('.diag-opt');
          const s = getComputedStyle(l); return s.outlineStyle + '|' + s.outlineWidth; })()""")
        check('p3-keyboard-focus-indicator', focus_ring == 'solid|2px', focus_ring)
        key('ArrowDown', 'ArrowDown', 40)
        time.sleep(0.2)
        check('p3-keyboard-radio-arrow-select', ev("document.querySelectorAll('input[name=diag-answer]')[1].checked && document.querySelectorAll('input[name=diag-answer]')[0].checked === false"))
        key('Tab', 'Tab', 9)
        time.sleep(0.25)
        tabbed = ev("document.activeElement.tagName + '|' + document.activeElement.textContent.trim() + '|' + document.activeElement.type")
        key('Enter', 'Enter', 13, '\r')
        wait_for('location.hash === ' + json.dumps(DIAG + '/n') + ' && document.getElementById("diag-state-heading")?.textContent.startsWith("Is the cable")')
        check('p3-keyboard-only-submit', tabbed == 'BUTTON|Continue|submit' and state()['focus'] == 'diag-state-heading', tabbed)
        # --- Reduced motion, forced colors, touch targets, landscape ---
        call('Emulation.setEmulatedMedia', {'features': [{'name': 'prefers-reduced-motion', 'value': 'reduce'}]})
        load(DIAG)
        reduced = ev("""(() => ({matches: matchMedia('(prefers-reduced-motion: reduce)').matches,
          reveals: [...document.querySelectorAll('[data-reveal]')].every(n => getComputedStyle(n).opacity === '1'),
          anim: getComputedStyle(document.getElementById('problem-view')).animationName}))()""")
        check('p3-reduced-motion', reduced['matches'] and reduced['reveals'] and reduced['anim'] == 'none', json.dumps(reduced))
        call('Emulation.setEmulatedMedia', {'features': [{'name': 'forced-colors', 'value': 'active'}]})
        load(DIAG)
        fc_opt = ev("""(() => { const s = getComputedStyle(document.querySelector('.diag-opt')); return s.borderTopWidth + '|' + s.borderTopStyle; })()""")
        load(DIAG + '/y')
        fc_out = ev("""(() => { const s = getComputedStyle(document.querySelector('.guide-outcome')); return s.borderTopWidth + '|' + s.borderTopStyle; })()""")
        check('p3-forced-colors', fc_opt == '1px|solid' and fc_out == '1px|solid', fc_opt + '|' + fc_out)
        call('Emulation.setEmulatedMedia', {'features': []})
        load(DIAG + '/n/n', 390, 844, True)
        tap = ev("""(() => { const opts = [...document.querySelectorAll('.diag-opt')].map(n => Math.round(n.getBoundingClientRect().height));
          const nav = [...document.querySelectorAll('.problem-actions .btn')].map(n => Math.round(n.getBoundingClientRect().height));
          return {opts, nav}; })()""")
        check('p3-mobile-touch-targets', min(tap['opts']) >= 44 and min(tap['nav']) >= 44, json.dumps(tap))
        load(DIAG + '/n/n/p80', 390, 844, True)
        tap2 = ev("""(() => { const acts = [...document.querySelectorAll('.problem-actions .btn, .guide-section .problem-link')].map(n => Math.round(n.getBoundingClientRect().height)); return acts; })()""")
        check('p3-outcome-touch-targets', min(tap2) >= 44, str(tap2))
        load(DIAG + '/n/n', 844, 390, True)
        land = ev("""(() => { const r = document.querySelector('.diag-opt').getBoundingClientRect();
          const h = document.getElementById('diag-state-heading').getBoundingClientRect();
          return {opt: [Math.round(r.left), Math.round(r.right), Math.round(r.height), Math.round(r.top)],
                  head: [Math.round(h.left), Math.round(h.right), Math.round(h.top)], w: innerWidth,
                  docH: document.documentElement.scrollHeight}; })()""")
        check('p3-landscape-844x390-usable', land['opt'][0] >= 0 and land['opt'][1] <= land['w'] and land['opt'][2] >= 44 and
              land['head'][0] >= 0 and land['head'][1] <= land['w'] and land['head'][2] < 390 and
              land['opt'][3] < 390 and land['docH'] > 390, json.dumps(land))
        # --- Responsive overflow sweep ---
        routes = [PROBLEM, DIAG, DIAG + '/n/n', DIAG + '/n/n/p80', DIAG + '/y', DIAG + '/bogus', EMPTY_PROBLEM]
        viewports = [(320, 700, True), (390, 844, True), (844, 390, True), (768, 1024, False), (1024, 900, False), (1440, 1000, False)]
        for hv in routes:
            for w, h, m in viewports:
                load(hv, w, h, m)
                check_overflow('p3-overflow-' + hv.strip('#/').replace('/', '-')[:32] + f'-{w}x{h}')
        # --- Fresh evidence screenshots ---
        shots = [
            (DIAG + '/n/n', 844, 390, True, 'diag-question-landscape-844x390.png', ''),
            (DIAG + '/n/n', 1024, 900, False, 'diag-question-1024x900.png', ''),
            (DIAG, 320, 700, True, 'diag-question-320x700.png', ''),
            (DIAG + '/n/n', 768, 1024, False, 'diag-question-768x1024.png', ''),
        ]
        for hv, w, h, m, name, extra in shots:
            load(hv, w, h, m, extra); capture(name)
        call('Emulation.setEmulatedMedia', {'features': [{'name': 'prefers-color-scheme', 'value': 'light'}]})
        load(DIAG, 390, 844, True); capture('diag-question-light-390x844.png')
        load(DIAG + '/n/n/none/notyet', 1024, 900, False); capture('diag-outcome-check-light-1024x900.png')
        call('Emulation.setEmulatedMedia', {'features': []})
        # --- Privacy: no storage of answers, no external requests ---
        load(DIAG + '/n/n/p80', 390, 844, True)
        storage = ev("JSON.stringify({local: Object.keys(localStorage), session: Object.keys(sessionStorage)})")
        check('p3-no-answer-persistence', storage == '{"local":[],"session":[]}', storage)
        external = [u for u in requests if not u.startswith(HTTP) and not u.startswith('data:') and u != 'about:blank']
        check('p3-no-external-network-requests', not external, json.dumps(external[:5]))
        # --- Console / network errors ---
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
        check('p3-console-and-network-errors', not errors, json.dumps(errors[:5]))
        print('phase03-failures:', len(failures), failures)
        if failures:
            raise SystemExit(f'Phase 03 checks failed: {failures}')
    finally:
        chrome.terminate()
        server.terminate()


if __name__ == '__main__':
    main()
