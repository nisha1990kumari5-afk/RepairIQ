"""REPAIRIQ — diagnostic flows, routing, history and direct-link journey.

Run from the project root after `npm run build`:
    python -I -u scripts/ui-diagnostic-routing-test.py
Drives headless Chrome via CDP against dist/. Headless emulation only.
"""
import json
import os
import subprocess
import tempfile
import time
import urllib.request

import websocket

PORT = 19273
HTTP_PORT = 14179
HTTP = f'http://127.0.0.1:{HTTP_PORT}/'
IPHONE = '#/devices/phones/apple-iphone-13'
IPHONE_PORT = IPHONE + '/problems/p-iphone13-port'
GALAXY_PORT = '#/devices/phones/samsung-galaxy-s23/problems/p-galaxys23-port'


def main():
    server = subprocess.Popen(
        ['python', '-m', 'http.server', str(HTTP_PORT), '--bind', '127.0.0.1', '--directory', 'dist'],
        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    chrome = subprocess.Popen([
        'C:/Program Files/Google/Chrome/Application/chrome.exe',
        '--headless=new', '--disable-gpu', '--disable-dev-shm-usage', '--no-first-run', '--no-default-browser-check',
        f'--remote-debugging-port={PORT}', '--remote-allow-origins=*',
        '--user-data-dir=' + tempfile.mkdtemp(prefix='repairiq-ui-diag-').replace('\\', '/'),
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
            raise SystemExit('ui-diag: server or Chrome CDP did not start')
        ws = websocket.create_connection(tabs[0]['webSocketDebuggerUrl'], timeout=20)
        counter = [0]

        def call(method, params=None):
            counter[0] += 1
            rid = counter[0]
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
                raise RuntimeError('evaluate: ' + json.dumps(result['exceptionDetails'])[:600])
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

        def load(hashv, w=390, h=844, settle=0.55):
            call('Emulation.setDeviceMetricsOverride', {'width': w, 'height': h, 'deviceScaleFactor': 1, 'mobile': w < 768})
            call('Page.navigate', {'url': 'about:blank'})
            time.sleep(0.08)
            call('Page.navigate', {'url': HTTP + hashv})
            wait_for("document.readyState === 'complete' && document.documentElement.classList.contains('js')", timeout=10)
            time.sleep(settle)

        def go(hashv, settle=0.45):
            ev('location.hash = ' + json.dumps(hashv))
            time.sleep(settle)

        def key(name, code, number, text=None):
            for kind in ('keyDown', 'keyUp'):
                p = {'type': kind, 'key': name, 'code': code, 'windowsVirtualKeyCode': number, 'nativeVirtualKeyCode': number}
                if text and kind == 'keyDown':
                    p['text'] = text
                call('Input.dispatchKeyEvent', p)

        def state():
            return ev('''(() => { const h = document.getElementById('diag-state-heading'), box = document.querySelector('.guide-outcome'), live = document.getElementById('diag-live');
              return { hash: location.hash, view: !document.getElementById('problem-view').hidden, heading: h ? h.textContent : '', progress: document.querySelector('#problem-root .guide-progress')?.textContent || '',
                options: Array.from(document.querySelectorAll('.diag-opt input')).map(i => i.value), checked: document.querySelector('.diag-opt input:checked')?.value || null,
                buttons: Array.from(document.querySelectorAll('#problem-root .problem-actions a.btn, #problem-root .problem-actions button')).map(b => b.textContent.trim() + '|' + (b.getAttribute('href') || b.type)),
                outcome: box ? box.className : '', kindLabel: box ? box.querySelector('.micro-label')?.textContent : '', review: Array.from(document.querySelectorAll('#problem-root .guide-section .problem-link')).map(a => a.getAttribute('aria-label')),
                errorHidden: document.getElementById('diag-error')?.hidden ?? null, described: document.querySelector('.diag-opts')?.getAttribute('aria-describedby') || null,
                focus: document.activeElement.id || document.activeElement.className || document.activeElement.name, live: live ? live.textContent : '', stopNote: !!document.querySelector('#problem-root .guide-step-stop'),
                errRole: document.getElementById('diag-error')?.getAttribute('role') || null }; })()''')

        call('Runtime.enable')
        call('Log.enable')

        # ---------- iPhone diagnostic flow ----------
        load(IPHONE_PORT + '/diagnose')
        s1 = state()
        check('diag-iphone-question-1-renders', s1['view'] and s1['progress'] == 'Question 1 of up to 6' and s1['options'] == ['y', 'n'] and s1['focus'] == 'diag-state-heading' and len(s1['heading']) > 20, json.dumps(s1))
        check('diag-iphone-buttons-initial', s1['buttons'] == ['Continue|submit'], json.dumps(s1['buttons']))
        check('diag-iphone-live-region-attributes', ev("(() => { const l = document.getElementById('diag-live'); return l.getAttribute('role') === 'status' && l.getAttribute('aria-live') === 'polite' && l.getAttribute('aria-atomic') === 'true'; })()"))
        # submit with no answer -> inline error + focus first radio
        ev("document.querySelector('#problem-root form button[type=submit]').click()"); time.sleep(0.15)
        e1 = state()
        check('diag-empty-submit-shows-error-and-focuses-first-radio', (not e1['errorHidden']) and e1['described'] == 'diag-error' and e1['errRole'] == 'alert' and e1['focus'] == 'diag-answer' and e1['hash'] == IPHONE_PORT + '/diagnose', json.dumps(e1))
        check('diag-error-message-text', ev("document.getElementById('diag-error').textContent") == 'Choose an answer to continue.')
        # select via real label click, error clears
        c = ev("(() => { const l = document.querySelector('.diag-opt'); const r = l.getBoundingClientRect(); l.scrollIntoView({block:'center'}); const r2 = l.getBoundingClientRect(); return {x: r2.left + 40, y: r2.top + r2.height/2}; })()")
        for t in ('mouseMoved', 'mousePressed', 'mouseReleased'):
            call('Input.dispatchMouseEvent', {'type': t, 'x': c['x'], 'y': c['y'], 'button': 'left', 'clickCount': 1})
        time.sleep(0.15)
        check('diag-label-click-selects-radio-and-clears-error', state()['checked'] == 'y' and state()['errorHidden'] and state()['described'] is None)
        # keyboard: first radio ArrowDown selects 'n', Tab to Continue, Enter submits
        ev("document.querySelector('.diag-opt input').focus()")
        key('ArrowDown', 'ArrowDown', 40); time.sleep(0.1)
        check('diag-keyboard-arrow-moves-radio-selection', state()['checked'] == 'n')
        key('Tab', 'Tab', 9); time.sleep(0.05)
        check('diag-keyboard-tab-to-continue', ev("document.activeElement.type") == 'submit' and ev("document.activeElement.textContent") == 'Continue')
        key('Enter', 'Enter', 13, '\r'); time.sleep(0.5)
        s2 = state()
        check('diag-keyboard-enter-submits-to-question-2', s2['hash'] == IPHONE_PORT + '/diagnose/n' and s2['progress'] == 'Question 2 of up to 6' and s2['focus'] == 'diag-state-heading' and s2['options'] == ['y', 'u', 'n'], json.dumps(s2)[:300])
        check('diag-q2-back-restart-and-review-links', s2['buttons'] == ['Back|' + IPHONE_PORT + '/diagnose/n', 'Continue|submit', 'Restart|' + IPHONE_PORT + '/diagnose'] or s2['buttons'] == ['Back|' + IPHONE_PORT + '/diagnose', 'Continue|submit', 'Restart|' + IPHONE_PORT + '/diagnose'], json.dumps(s2['buttons']))
        check('diag-review-change-link-present', len(s2['review']) == 1 and s2['review'][0].startswith('Change answer 1:'), json.dumps(s2['review']))
        check('diag-live-region-question-update', 'Question 2 of up to 6' in s2['live'], s2['live'])
        # Change link returns to first question
        ev("document.querySelector('#problem-root .guide-section .problem-link').click()"); time.sleep(0.45)
        ch = state()
        check('diag-change-link-returns-to-question-1', ch['hash'] == IPHONE_PORT + '/diagnose' and ch['progress'] == 'Question 1 of up to 6' and not ch['review'], json.dumps(ch)[:260])
        # Back link from q2
        go(IPHONE_PORT + '/diagnose/n')
        ev("Array.from(document.querySelectorAll('#problem-root .problem-actions a.btn')).find(a => a.textContent.trim() === 'Back').click()"); time.sleep(0.45)
        check('diag-back-link-returns-to-previous-question', state()['hash'] == IPHONE_PORT + '/diagnose' and state()['progress'] == 'Question 1 of up to 6')
        # Restart link from q2
        go(IPHONE_PORT + '/diagnose/n')
        ev("Array.from(document.querySelectorAll('#problem-root .problem-actions a.btn')).find(a => a.textContent.trim() === 'Restart').click()"); time.sleep(0.45)
        check('diag-restart-link-returns-to-start', state()['hash'] == IPHONE_PORT + '/diagnose' and not state()['review'])

        def answer(value, expect_hash_suffix):
            ev("(() => { const r = document.querySelector('.diag-opt input[value=' + " + json.dumps(value) + " + ']'); r.click(); })()")
            time.sleep(0.08)
            ev("document.querySelector('#problem-root form button[type=submit]').click()")
            time.sleep(0.45)
            return state()

        load(IPHONE_PORT + '/diagnose')
        q2 = answer('n', '/n')
        q3 = answer('n', '/n/n')
        check('diag-walk-reaches-question-3', q2['hash'].endswith('/diagnose/n') and q3['hash'].endswith('/diagnose/n/n') and len(q3['review']) == 2, json.dumps(q3)[:260])
        out = answer('ok', '/n/n/ok')
        check('diag-resolved-outcome-renders', out['hash'].endswith('/diagnose/n/n/ok') and out['heading'] == 'Charging normally again' and out['outcome'] == 'guide-outcome diag-resolved' and out['kindLabel'] == 'Resolved' and out['progress'] == 'Result after 3 answers' and out['live'] == 'Outcome: Resolved', json.dumps(out)[:420])
        check('diag-resolved-actions-hide-guide', out['buttons'] == ['Restart questions|' + IPHONE_PORT + '/diagnose', 'Back to problem page|' + IPHONE_PORT], json.dumps(out['buttons']))
        check('diag-outcome-heading-describedby-body', ev("document.getElementById('diag-state-heading').getAttribute('aria-describedby') === 'diag-outcome-body' && document.getElementById('diag-outcome-body').textContent.length > 20"))
        check('diag-review-lists-all-three-answers', len(out['review']) == 3 and out['review'][2].startswith('Change answer 3:'), json.dumps(out['review']))

        # Safe-check outcome routes to the guide; its button opens guide step 1.
        load(IPHONE_PORT + '/diagnose')
        for val in ('n', 'n', 'none', 'notyet'):
            answer(val, '')
        chk = state()
        check('diag-safe-check-outcome-offers-guide', chk['heading'] == 'Next safe checks' and chk['outcome'] == 'guide-outcome diag-check' and chk['kindLabel'] == 'Safe check' and chk['buttons'] == ['Open step-by-step guide|' + IPHONE_PORT + '/guide', 'Restart questions|' + IPHONE_PORT + '/diagnose', 'Back to problem page|' + IPHONE_PORT], json.dumps(chk)[:420])
        load(IPHONE_PORT + '/diagnose/n/n/none/notyet')
        ev("Array.from(document.querySelectorAll('#problem-root .problem-actions a.btn')).find(a => a.textContent === 'Open step-by-step guide').click()"); time.sleep(0.5)
        check('diag-check-outcome-guide-link-opens-guide-step-1', ev('location.hash') == IPHONE_PORT + '/guide' and ev("document.getElementById('guide-heading').textContent.length > 5"))

        load(IPHONE_PORT + '/diagnose/n/n/ok')
        ev("Array.from(document.querySelectorAll('#problem-root .problem-actions a.btn')).find(a => a.textContent === 'Restart questions').click()"); time.sleep(0.45)
        check('diag-outcome-restart-returns-to-start', state()['hash'] == IPHONE_PORT + '/diagnose' and state()['progress'] == 'Question 1 of up to 6')
        load(IPHONE_PORT + '/diagnose/n/n/ok')
        ev("Array.from(document.querySelectorAll('#problem-root .problem-actions a.btn')).find(a => a.textContent === 'Back to problem page').click()"); time.sleep(0.5)
        check('diag-outcome-back-to-problem', ev('location.hash') == IPHONE_PORT and ev("document.getElementById('problem-heading').textContent") == 'Charging port issue')

        load(IPHONE_PORT + '/diagnose/y')
        stop = state()
        check('diag-stop-outcome-hides-guide-and-shows-escalation', stop['outcome'] == 'guide-outcome diag-stop' and stop['kindLabel'] == 'Stop' and 'Open step-by-step guide' not in ' '.join(stop['buttons']) and 'Restart questions|' + IPHONE_PORT + '/diagnose' in stop['buttons'] and stop['live'] == 'Outcome: Stop', json.dumps(stop)[:400])

        load(IPHONE_PORT + '/diagnose/zzz')
        inv = state()
        check('diag-invalid-trail-fails-closed', inv['heading'] == 'This diagnostic link is not valid' and inv['options'] == [] and not inv['review'] and inv['buttons'] == ['Restart questions|' + IPHONE_PORT + '/diagnose', 'Back to problem page|' + IPHONE_PORT] and inv['live'] == 'Diagnostic link is not valid.', json.dumps(inv)[:400])
        load(IPHONE_PORT + '/diagnose/n/zzz')
        check('diag-partial-invalid-trail-fails-closed', state()['heading'] == 'This diagnostic link is not valid' and state()['options'] == [])

        # ---------- Galaxy diagnostic flow ----------
        load(GALAXY_PORT + '/diagnose')
        g1 = state()
        check('diag-galaxy-question-1-renders', g1['progress'] == 'Question 1 of up to 4' and g1['options'] == ['y', 'n'] and len(g1['heading']) > 20, json.dumps(g1)[:250])
        answer('n', '/n')
        answer('n', '/n/n')
        gout = answer('ok', '/n/n/ok')
        check('diag-galaxy-resolved-outcome', gout['heading'] == 'Charging normally again' and gout['outcome'] == 'guide-outcome diag-resolved' and gout['kindLabel'] == 'Resolved' and len(gout['buttons']) == 2, json.dumps(gout)[:380])
        load(GALAXY_PORT + '/diagnose/y')
        check('diag-galaxy-stop-outcome', state()['outcome'] == 'guide-outcome diag-stop' and 'Open step-by-step guide' not in ' '.join(state()['buttons']))
        load(GALAXY_PORT + '/diagnose/n/n/slow/still')
        gsv = state()
        check('diag-galaxy-service-outcome-offers-guide', gsv['outcome'] == 'guide-outcome diag-service' and gsv['kindLabel'] == 'Service' and gsv['buttons'][0] == 'Open step-by-step guide|' + GALAXY_PORT + '/guide' and 'Open step-by-step guide' not in ' '.join(gout['buttons']), json.dumps(gsv)[:380])

        # ---------- Canonicalization / direct links / 404 ----------
        load('#/devices/phones/google-pixel-7/problems/p-pixel7-port/diagnose')
        check('missing-diagnostic-canonicalizes-to-problem', ev('location.hash') == '#/devices/phones/google-pixel-7/problems/p-pixel7-port' and ev("document.querySelector('#problem-root h2').textContent.length > 4") and ev("document.getElementById('problem-root').textContent").find('No guided diagnostic questions yet.') >= 0, ev('location.hash'))
        load(IPHONE + '/problems/p-iphone13-screen/guide')
        check('missing-guide-canonicalizes-to-problem', ev('location.hash') == IPHONE + '/problems/p-iphone13-screen' and ev("document.querySelector('#problem-root h2').textContent") == 'No guide available yet', ev('location.hash'))
        load(IPHONE_PORT + '/guide/steps/1')
        check('guide-step-1-canonicalizes-to-guide', ev('location.hash') == IPHONE_PORT + '/guide' and ev("document.querySelector('.guide-progress').textContent") == 'Step 1 of 7', ev('location.hash'))
        load(IPHONE_PORT + '/guide/steps/99')
        check('guide-step-out-of-range-clamps-to-last', ev('location.hash') == IPHONE_PORT + '/guide/steps/7' and ev("document.querySelector('.guide-progress').textContent") == 'Step 7 of 7', ev('location.hash'))
        load(IPHONE_PORT + '/guide/steps/abc')
        check('guide-step-non-numeric-falls-back-to-step-1', ev('location.hash') == IPHONE_PORT + '/guide' and ev("document.querySelector('.guide-progress').textContent") == 'Step 1 of 7', ev('location.hash'))
        for bad, label in [(IPHONE + '/problems/nope', 'bad-problem-id'), ('#/devices/laptops/apple-iphone-13', 'device-wrong-category'), ('#/devices/phones/nope', 'bad-device-id'), (IPHONE_PORT + '/unknown', 'bad-subroute'), ('#/devices/phones/apple-iphone-13/problems/p-iphone13-port/guide/steps/2/extra', 'extra-guide-segment'), ('#/unknown/path/here', 'bad-root-route')]:
            load(bad)
            check('notfound-' + label, ev("document.getElementById('notfound-view').hidden === false && document.getElementById('notfound-heading').textContent === 'That page does not exist' && ['home-view','device-view','problem-view','guide-view'].every(id => document.getElementById(id).hidden)"), ev('location.hash'))
        load('#/browse')
        check('home-section-direct-link', ev("location.hash === '#/browse' && !document.getElementById('home-view').hidden && document.getElementById('browse').getBoundingClientRect().top >= 69 && document.getElementById('browse').getBoundingClientRect().top < 140"), str(ev("Math.round(document.getElementById('browse').getBoundingClientRect().top)")))
        load('#/main')
        check('legacy-main-alias-focuses-hero', ev("location.hash === '#/main' && document.activeElement.id === 'hero-title' && Math.round(scrollY) === 0"))

        # ---------- History: forward, back, forward, reload ----------
        load('#/')
        call('Page.resetNavigationHistory')
        steps = []
        ev("document.querySelector('#device-grid .device-card').click()"); time.sleep(0.45); steps.append(ev('location.hash'))
        ev("document.querySelector('.problem-title[href*=\"p-iphone13-port\"]').click()"); time.sleep(0.45); steps.append(ev('location.hash'))
        ev("Array.from(document.querySelectorAll('#problem-root a.btn')).find(a => a.textContent === 'Open step-by-step guide').click()"); time.sleep(0.5); steps.append(ev('location.hash'))
        ev("document.querySelector('.guide-nav .btn-primary').click()"); time.sleep(0.45); steps.append(ev('location.hash'))
        ev("document.querySelector('.guide-nav .btn-primary').click()"); time.sleep(0.45); steps.append(ev('location.hash'))
        check('history-forward-chain', steps == [IPHONE, IPHONE_PORT, IPHONE_PORT + '/guide', IPHONE_PORT + '/guide/steps/2', IPHONE_PORT + '/guide/steps/3'], json.dumps(steps))
        back = []
        for _ in range(4):
            ev('setTimeout(() => history.back(), 0); true'); time.sleep(0.5)
            back.append(ev("({ hash: location.hash, vis: document.getElementById('device-view') ? ['home-view','device-view','problem-view','guide-view'].filter(id => !document.getElementById(id).hidden).join(',') : 'LEFT-PAGE:' + location.href })"))
        check('history-back-chain-views', [b['hash'] + '|' + b['vis'] for b in back] == [IPHONE_PORT + '/guide/steps/2|guide-view', IPHONE_PORT + '/guide|guide-view', IPHONE_PORT + '|problem-view', IPHONE + '|device-view'], json.dumps(back))
        ev('setTimeout(() => history.forward(), 0); true'); time.sleep(0.5)
        check('history-forward-after-back', ev('location.hash') == IPHONE_PORT and not ev("document.getElementById('problem-view').hidden"))
        ev('setTimeout(() => history.forward(), 0); true'); time.sleep(0.5)
        check('history-forward-to-guide', ev('location.hash') == IPHONE_PORT + '/guide' and ev("document.querySelector('.guide-progress').textContent") == 'Step 1 of 7')
        call('Page.reload'); time.sleep(1.0)
        check('refresh-keeps-guide-route', ev('location.hash') == IPHONE_PORT + '/guide' and ev("document.querySelector('.guide-progress').textContent") == 'Step 1 of 7' and ev("document.activeElement.id") == 'guide-heading')
        load(IPHONE_PORT + '/guide/steps/5')
        check('direct-link-to-guide-step', ev("document.querySelector('.guide-progress').textContent") == 'Step 5 of 7' and ev("document.querySelector('.guide-step-title').textContent.length > 4"))

        check('diag-routing-no-console-errors', not console_errors, json.dumps(console_errors[:5]))
        print(f'ui-diagnostic-routing: {len(passed)} passed, {len(failures)} failed')
        if failures:
            print('ui-diagnostic-routing-failures:', json.dumps(failures[:30]))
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
