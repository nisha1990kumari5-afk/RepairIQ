"""REPAIRIQ — responsive matrix browser checks (headless Chrome via CDP).

Run from the project root after `npm run build`:
    python -I -u scripts/ui-responsiveness-test.py
Serves dist/ and checks 18 viewports (320-2560, portrait, landscape, short
windows) across every route family plus search, menu and rotation states.
Headless emulation is not physical-device proof.
"""
import json
import os
import subprocess
import sys
import tempfile
import time
import urllib.request

import websocket

PORT = 19271
HTTP_PORT = 14177
HTTP = f'http://127.0.0.1:{HTTP_PORT}/'
OUT = os.path.join('docs', 'ui-overhaul', 'evidence')
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

VIEWPORTS = [
    ('phone-320x568', 320, 568, True), ('phone-360x640', 360, 640, True), ('phone-390x844', 390, 844, True),
    ('phone-430x932', 430, 932, True), ('phone-480x854', 480, 854, True), ('tablet-768x1024', 768, 1024, False),
    ('tablet-820x1180', 820, 1180, False), ('laptop-1024x768', 1024, 768, False), ('laptop-1366x768', 1366, 768, False),
    ('desktop-1440x900', 1440, 900, False), ('desktop-1920x1080', 1920, 1080, False),
    ('landscape-568x320', 568, 320, True), ('landscape-640x360', 640, 360, True), ('landscape-844x390', 844, 390, True),
    ('landscape-932x430', 932, 430, True), ('landscape-1180x820', 1180, 820, False),
    ('short-window-1024x600', 1024, 600, False), ('desktop-2560x1440', 2560, 1440, False),
]
ROUTES = [
    ('home', '#/'),
    ('device-iphone', '#/devices/phones/apple-iphone-13'),
    ('device-xps', '#/devices/laptops/dell-xps-13'),
    ('problem-guided', '#/devices/phones/apple-iphone-13/problems/p-iphone13-port'),
    ('problem-empty', '#/devices/phones/apple-iphone-13/problems/p-iphone13-screen'),
    ('guide-iphone-step1', '#/devices/phones/apple-iphone-13/problems/p-iphone13-port/guide'),
    ('guide-iphone-step7', '#/devices/phones/apple-iphone-13/problems/p-iphone13-port/guide/steps/7'),
    ('guide-galaxy-step1', '#/devices/phones/samsung-galaxy-s23/problems/p-galaxys23-port/guide'),
    ('guide-pixel-step1', '#/devices/phones/google-pixel-7/problems/p-pixel7-port/guide'),
    ('guide-mba-step1', '#/devices/laptops/apple-macbook-air-m1/problems/p-mba-m1-battery/guide'),
    ('guide-airpods-step1', '#/devices/headphones/apple-airpods-pro-2/problems/p-airpods2-charge/guide'),
    ('guide-airpods-step6', '#/devices/headphones/apple-airpods-pro-2/problems/p-airpods2-charge/guide/steps/6'),
    ('guide-airpods-pads', '#/devices/headphones/apple-airpods-pro-2/problems/p-airpods2-pads/guide'),
    ('guide-xm5', '#/devices/headphones/sony-wh-1000xm5/problems/p-xm5-charge/guide'),
    ('guide-qc45', '#/devices/headphones/bose-qc-45/problems/p-qc45-charge/guide'),
    ('guide-iphone-battery', '#/devices/phones/apple-iphone-13/problems/p-iphone13-battery/guide'),
    ('guide-xps-ssd', '#/devices/laptops/dell-xps-13/problems/p-xps13-ssd/guide'),
    ('diagnostic-question', '#/devices/phones/apple-iphone-13/problems/p-iphone13-port/diagnose'),
    ('diagnostic-outcome', '#/devices/phones/apple-iphone-13/problems/p-iphone13-port/diagnose/n/n/ok'),
    ('diagnostic-invalid', '#/devices/phones/apple-iphone-13/problems/p-iphone13-port/diagnose/zzz'),
    ('notfound', '#/nope'),
]

AUDIT_JS = r'''(() => {
  const vw = innerWidth, vh = innerHeight, de = document.documentElement;
  const out = { docOverflow: Math.max(de.scrollWidth, document.body.scrollWidth) - vw, wide: [], clipped: [], small: [], hiddenBelowFold: 0 };
  const visible = (e) => {
    const cs = getComputedStyle(e);
    if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) return false;
    const r = e.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };
  const skip = '.sr-only,.skip-link,.hero-atmosphere,.hero-atmosphere *,.scene-canvas,.tab-ink,.nav-indicator,.scroll-progress,.scroll-progress *,.explode-scene *,.explode-layer,.scene-label,.hero-scroll-cue,.suggestions,.suggestions *';
  for (const e of document.querySelectorAll('body *')) {
    if (!visible(e) || e.closest(skip)) continue;
    const r = e.getBoundingClientRect();
    const cls = typeof e.className === 'string' ? e.className : '';
    if ((r.left < -1 || r.right > vw + 1) && !e.closest('.diag-chip')) {
      out.wide.push((e.tagName + '.' + cls).slice(0, 60) + ':' + Math.round(r.left) + '..' + Math.round(r.right));
    }
    if ((cls === 'hero-stage' || cls === 'guide-illustration' || cls === 'guide-nav' || cls === 'device-card' || cls === 'guide-section') && (r.left < -1 || r.right > vw + 1)) {
      out.wide.push('KEY:' + cls);
    }
    const cs = getComputedStyle(e);
    if ((cs.overflowX === 'hidden' || cs.overflowX === 'clip') && e.clientWidth > 0 && e.scrollWidth > e.clientWidth + 2 && !e.querySelector('*')) {
      const t = (e.textContent || '').trim();
      if (t) out.clipped.push((e.tagName + '.' + cls).slice(0, 50) + ' ' + e.clientWidth + '<' + e.scrollWidth);
    }
    if (e.matches('a[href],button,summary,[role="tab"],[role="option"]')) {
      const inlineLink = e.tagName === 'A' && cs.display === 'inline' && e.closest('p,li,dd,figcaption');
      if (!inlineLink && !e.closest('.sr-only')) {
        const tr = (e.matches('input') ? e.closest('label') || e : e).getBoundingClientRect();
        if (tr.width < 44 || tr.height < 44) out.small.push((e.tagName + '.' + cls).slice(0, 40) + ':' + Math.round(tr.width) + 'x' + Math.round(tr.height));
      }
    }
  }
  const header = document.querySelector('.site-header');
  const brand = document.querySelector('.brand').getBoundingClientRect();
  const actions = document.querySelector('.header-actions').getBoundingClientRect();
  const hr = header.getBoundingClientRect();
  out.header = { h: Math.round(hr.height), brandIn: brand.top >= hr.top - 1 && brand.bottom <= hr.bottom + 1, actionsIn: actions.left >= hr.left && actions.right <= hr.right + 1 && actions.bottom <= hr.bottom + 1 };
  const h1 = document.querySelector('main section:not([hidden]) h1');
  if (!h1) out.noH1 = true;
  else {
    const hr1 = h1.getBoundingClientRect();
    if (hr1.right > vw + 1 || hr1.left < -1) out.wide.push('H1:' + Math.round(hr1.left) + '..' + Math.round(hr1.right));
  }
  const illus = document.querySelector('section:not([hidden]) .illus-svg');
  if (illus) {
    const ir = illus.getBoundingClientRect();
    if (ir.width < 200 || ir.right > vw + 1 || ir.left < -1) out.wide.push('ILLUS:' + Math.round(ir.width) + '@' + Math.round(ir.left) + '..' + Math.round(ir.right));
  }
  const navBtns = Array.from(document.querySelectorAll('section:not([hidden]) .guide-nav .btn'));
  for (const b of navBtns) {
    const br = b.getBoundingClientRect();
    if (br.width < 44 || br.height < 44 || br.right > vw + 1 || br.left < -1) out.wide.push('NAVBTN:' + Math.round(br.left) + '..' + Math.round(br.right) + ' ' + Math.round(br.height));
  }
  out.wide = [...new Set(out.wide)].slice(0, 8);
  out.clipped = out.clipped.slice(0, 6);
  out.small = [...new Set(out.small)].slice(0, 8);
  return out;
})()'''


def main():
    os.makedirs(OUT, exist_ok=True)
    server = subprocess.Popen(
        ['python', '-m', 'http.server', str(HTTP_PORT), '--bind', '127.0.0.1', '--directory', 'dist'],
        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    chrome = subprocess.Popen([
        'C:/Program Files/Google/Chrome/Application/chrome.exe',
        '--headless=new', '--disable-gpu', '--disable-dev-shm-usage', '--no-first-run', '--no-default-browser-check',
        f'--remote-debugging-port={PORT}', '--remote-allow-origins=*',
        '--user-data-dir=' + tempfile.mkdtemp(prefix='repairiq-ui-resp-').replace('\\', '/'),
        'about:blank'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    passed, failures = [], []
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
            raise SystemExit('ui-responsive: server or Chrome CDP did not start')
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
                    return
                time.sleep(0.08)
            raise RuntimeError('timeout waiting for ' + expr)

        def check(name, ok, detail=''):
            (passed if ok else failures).append(name)
            if not ok or os.environ.get('UI_VERBOSE'):
                print(f'{name}:', 'PASS' if ok else 'FAIL', detail)

        def viewport(w, h, mobile):
            call('Emulation.setDeviceMetricsOverride', {'width': w, 'height': h, 'deviceScaleFactor': 1, 'mobile': mobile})

        def load(hashv, w, h, mobile, settle=0.55):
            viewport(w, h, mobile)
            call('Page.navigate', {'url': 'about:blank'})
            time.sleep(0.08)
            call('Page.navigate', {'url': HTTP + hashv})
            wait_for("document.readyState === 'complete' && document.documentElement.classList.contains('js')", timeout=10)
            time.sleep(settle)

        def type_search(value):
            ev('(() => { const i = document.getElementById("search-input"); i.focus(); i.value = ' + json.dumps(value) + '; i.dispatchEvent(new Event("input", {bubbles:true})); })()')

        def key(name, code, number, text=None):
            for kind in ('keyDown', 'keyUp'):
                p = {'type': kind, 'key': name, 'code': code, 'windowsVirtualKeyCode': number, 'nativeVirtualKeyCode': number}
                if text and kind == 'keyDown':
                    p['text'] = text
                call('Input.dispatchKeyEvent', p)

        # 1) Route x viewport matrix.
        for vname, w, h, mobile in VIEWPORTS:
            for rname, hashv in ROUTES:
                load(hashv, w, h, mobile)
                r = ev(AUDIT_JS)
                prefix = f"resp-{vname}-{rname}"
                check(prefix + '-no-horizontal-overflow', r['docOverflow'] <= 1, str(r['docOverflow']))
                check(prefix + '-no-outside-elements', not r['wide'], str(r['wide']))
                check(prefix + '-no-clipped-text', not r['clipped'], str(r['clipped']))
                check(prefix + '-touch-targets', not r['small'], str(r['small']))
                check(prefix + '-header-intact', r['header']['brandIn'] and r['header']['actionsIn'] and r['header']['h'] <= 76, json.dumps(r['header']))
                check(prefix + '-h1-present', not r.get('noH1'), '')

            # 2) Search suggestions fit + stacking at this viewport.
            load('#/', w, h, mobile)
            type_search('charging')
            time.sleep(0.2)
            sr = ev('''(() => {
              const lb = document.getElementById('search-suggestions'), f = document.querySelector('.search-field');
              const r = lb.getBoundingClientRect(), fr = f.getBoundingClientRect();
              const pts = [[r.left + r.width/2, r.top + Math.min(18, r.height/2)], [r.left + 12, r.top + Math.max(4, r.height - 12)], [r.right - 20, r.top + 12]];
              const hits = pts.map(([x, y]) => { const e = document.elementFromPoint(Math.max(1, Math.min(innerWidth-1, x)), Math.max(1, Math.min(innerHeight-1, y))); return !!(e && lb.contains(e)); });
              return { hidden: lb.hidden, count: lb.children.length, inside: r.left >= 0 && r.right <= innerWidth + 1 && r.top >= fr.bottom - 1 && r.bottom <= innerHeight + 1,
                hit: hits.every(Boolean), hits, rect: [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)], vw: innerWidth, vh: innerHeight,
                overflow: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - innerWidth, labels: Array.from(lb.children).map(o => o.firstChild.textContent) };
            })()''')
            sp = f'search-{vname}'
            check(sp + '-panel-open-matches-query', (not sr['hidden']) and sr['count'] == 5 and all('harging' in x or 'harging' in x for x in sr['labels']), json.dumps(sr['labels']))
            check(sp + '-panel-inside-viewport', sr['inside'], json.dumps(sr['rect']) + ' ' + str(sr['vw']) + 'x' + str(sr['vh']))
            check(sp + '-panel-topmost', sr['hit'], str(sr['hits']))
            check(sp + '-no-overflow-with-panel', sr['overflow'] <= 1, str(sr['overflow']))

            # 3) Mobile drawer geometry (only where the menu toggle is shown).
            if w <= 767:
                ev("document.getElementById('menu-toggle').click()")
                time.sleep(0.25)
                mr = ev('''(() => { const n = document.getElementById('site-nav'), h = document.querySelector('.site-header'), t = document.getElementById('menu-toggle');
                  const r = n.getBoundingClientRect(), hr = h.getBoundingClientRect(), cs = getComputedStyle(n);
                  return { fixed: cs.position === 'fixed', left: Math.round(r.left), width: Math.round(r.width), top: Math.round(r.top), hb: Math.round(hr.bottom), h: Math.round(r.height), room: Math.round(innerHeight - hr.bottom), overflowY: cs.overflowY, exp: t.getAttribute('aria-expanded'), focus: document.activeElement && document.activeElement.closest('#site-nav') !== null, docOverflow: document.documentElement.scrollWidth - innerWidth };
                })()''')
                mp = f'menu-{vname}'
                check(mp + '-drawer-fixed-below-header', mr['fixed'] and mr['left'] == 0 and mr['width'] == w and abs(mr['top'] - mr['hb']) <= 1, json.dumps(mr))
                check(mp + '-drawer-fits-or-scrolls', mr['h'] <= mr['room'] + 1 and mr['overflowY'] == 'auto', json.dumps(mr))
                check(mp + '-focus-and-state', mr['exp'] == 'true' and mr['focus'] and mr['docOverflow'] <= 1, json.dumps(mr))
                key('Escape', 'Escape', 27)
                time.sleep(0.15)
                closed = ev("document.getElementById('site-nav').hidden && document.getElementById('menu-toggle').getAttribute('aria-expanded') === 'false' && document.activeElement.id === 'menu-toggle'")
                check(mp + '-escape-closes-restores-focus', closed)

        # 4) 320px long suggestion names: all five reachable and inside viewport.
        load('#/', 320, 568, True)
        type_search('replacement')
        time.sleep(0.2)
        for _ in range(5):
            key('ArrowDown', 'ArrowDown', 40)
            time.sleep(0.04)
        lr = ev('''(() => { const lb = document.getElementById('search-suggestions'), a = lb.children[4], lr = lb.getBoundingClientRect(), ar = a.getBoundingClientRect();
          return { active: a.getAttribute('aria-selected'), inView: ar.top >= lr.top - 1 && ar.bottom <= lr.bottom + 1, panelBottom: Math.round(lr.bottom), vh: innerHeight, overflow: document.documentElement.scrollWidth - innerWidth, wraps: Array.from(lb.children).every(o => o.scrollWidth <= o.clientWidth + 1) }; })()''')
        check('search-320-long-labels-all-reachable', lr['active'] == 'true' and lr['inView'] and lr['panelBottom'] <= lr['vh'] + 1 and lr['overflow'] <= 1 and lr['wraps'], json.dumps(lr))

        # 5) Rotation while reading a guide step.
        load('#/devices/phones/apple-iphone-13/problems/p-iphone13-port/guide/steps/3', 390, 844, True, settle=0.7)
        cols = "getComputedStyle(document.querySelector('.guide-step-layout')).gridTemplateColumns.split(' ').length"
        check('rotate-guide-portrait-single-column', ev(cols) == 1)
        viewport(844, 390, True); time.sleep(0.4)
        rot = ev('''(() => ({ cols: %s, overflow: document.documentElement.scrollWidth - innerWidth, hash: location.hash, step: document.querySelector('.guide-step-title').textContent, sticky: getComputedStyle(document.querySelector('.guide-nav')).position, btnH: Math.round(document.querySelector('.guide-nav .btn').getBoundingClientRect().height) }))()''' % cols)
        check('rotate-guide-landscape-reflows', rot['cols'] == 1 and rot['overflow'] <= 1 and rot['step'].startswith('3.') and rot['hash'].endswith('/steps/3') and rot['btnH'] >= 44, json.dumps(rot))
        viewport(820, 1180, True); time.sleep(0.4)
        rot2 = ev('''(() => ({ cols: %s, overflow: document.documentElement.scrollWidth - innerWidth, step: document.querySelector('.guide-step-title').textContent, detailsOpen: Array.from(document.querySelectorAll('.guide-disclosure')).every(d => d.open) }))()''' % cols)
        check('rotate-guide-tablet-two-columns', rot2['cols'] == 2 and rot2['overflow'] <= 1 and rot2['step'].startswith('3.') and rot2['detailsOpen'], json.dumps(rot2))
        viewport(390, 844, True); time.sleep(0.4)
        rot3 = ev('''(() => ({ cols: %s, overflow: document.documentElement.scrollWidth - innerWidth, step: document.querySelector('.guide-step-title').textContent, detailsClosed: Array.from(document.querySelectorAll('.guide-disclosure')).every(d => !d.open) }))()''' % cols)
        check('rotate-guide-back-to-phone', rot3['cols'] == 1 and rot3['overflow'] <= 1 and rot3['step'].startswith('3.') and rot3['detailsClosed'], json.dumps(rot3))

        # 6) Resize desktop <-> phone with the suggestion panel open.
        load('#/', 1440, 900, False)
        type_search('battery'); time.sleep(0.2)
        for (w, h, mob, tag) in [(768, 1024, False, '768'), (390, 844, True, '390'), (844, 390, True, '844x390')]:
            viewport(w, h, mob); time.sleep(0.35)
            rr = ev('''(() => { const lb = document.getElementById('search-suggestions'), r = lb.getBoundingClientRect(), lr = document.getElementById('search-input').value;
              return { hidden: lb.hidden, labels: Array.from(lb.children).map(o => o.firstChild.textContent), inside: r.left >= 0 && r.right <= innerWidth + 1 && r.top >= document.querySelector('.search-field').getBoundingClientRect().bottom - 1 && r.bottom <= innerHeight + 1, overflow: document.documentElement.scrollWidth - innerWidth }; })()''')
            check(f'resize-search-{tag}-stays-open-fit', (not rr['hidden']) and len(rr['labels']) == 5 and rr['labels'][2].startswith('Battery replacement') and rr['inside'] and rr['overflow'] <= 1, json.dumps(rr))

        # 7) Evidence screenshots at key sizes (portrait + landscape).
        for name, hashv, w, h, mob in [
            ('final-home-320x568', '#/', 320, 568, True), ('final-home-390x844', '#/', 390, 844, True),
            ('final-home-768x1024', '#/', 768, 1024, False), ('final-home-1024x768', '#/', 1024, 768, False),
            ('final-home-1440x900', '#/', 1440, 900, False), ('final-guide-390x844', '#/devices/phones/apple-iphone-13/problems/p-iphone13-port/guide/steps/3', 390, 844, True),
            ('final-guide-844x390', '#/devices/phones/apple-iphone-13/problems/p-iphone13-port/guide/steps/3', 844, 390, True),
            ('final-device-768x1024', '#/devices/laptops/dell-xps-13', 768, 1024, False),
            ('final-diag-390x844', '#/devices/phones/apple-iphone-13/problems/p-iphone13-port/diagnose', 390, 844, True),
        ]:
            load(hashv, w, h, mob, settle=0.7)
            data = call('Page.captureScreenshot', {'format': 'png'})['result']['data']
            with open(os.path.join(OUT, name + '.png'), 'wb') as f:
                f.write(__import__('base64').b64decode(data))

        print(f'ui-responsive: {len(passed)} passed, {len(failures)} failed')
        if failures:
            print('ui-responsive-failures:', json.dumps(failures[:30]))
    finally:
        try:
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
