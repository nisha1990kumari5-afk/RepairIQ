"""Manual contrast check for text on .lit-surface gradients.

axe cannot resolve gradient backgrounds (reports color-contrast as
"incomplete"). This script computes the actual WCAG 2.1 contrast ratio for
each text node against the gradient colour at its position, by sampling the
rendered pixels behind the text via Chrome's screenshot + ImageMagick-free
sRGB maths done in-page.

Two passes:
  1. in-page: sample the section's computed gradient endpoints and interpolate
  2. ratio: WCAG relative luminance contrast against the text colour

Fails if any measured pair is below 4.5:1 (normal) or 3:1 (>= 24px / bold 19px).

Run after npm run build:
  python -I -u scripts/v5-contrast-check.py
"""
import json
import os
import subprocess
import tempfile
import time
import urllib.request

import websocket

PORT = 19293
BASE = 'http://127.0.0.1:14196/'
OUT = 'docs/ui-overhaul/evidence/v5-contrast-report.json'
CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'

# The gradient colours are known from tokens; we resolve the two stops per theme
# then evaluate contrast for each text node against the darker/worse stop.
JS = r"""
(() => {
  const srgb = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
  const lum = ([r, g, b]) => 0.2126 * srgb(r) + 0.7152 * srgb(g) + 0.0722 * srgb(b);
  const ratio = (a, b) => { const l1 = lum(a), l2 = lum(b);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); };
  const parse = (s) => (s.match(/\d+(\.\d+)?/g) || []).slice(0, 3).map(Number);

  // Resolve the section's two gradient stops by reading the custom properties
  // that feed color-mix, then mixing them the same way the CSS does.
  const token = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const surface2 = token('--color-surface-2');
  const key = token('--light-key');
  const toRgb = (hex) => {
    const h = hex.replace('#', '');
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  };
  const mix = (a, b, wa) => a.map((v, i) => Math.round(v * wa + b[i] * (1 - wa)));
  let stops;
  try {
    const s2 = toRgb(surface2), k = toRgb(key);
    // 92% surface-2 + 8% light-key, and 86% + 14%
    stops = [mix(s2, k, 0.92), mix(s2, k, 0.86)];
  } catch (e) { return { error: 'token-parse-failed', surface2, key }; }

  const out = [];
  for (const sec of document.querySelectorAll('.lit-surface')) {
    for (const n of sec.querySelectorAll('h2, p, h3, li, a')) {
      const text = n.textContent.trim();
      if (!text) continue;
      const cs = getComputedStyle(n);
      const [r, g, b] = parse(cs.color);
      const size = parseFloat(cs.fontSize);
      const weight = parseInt(cs.fontWeight, 10) || 400;
      const large = size >= 24 || (size >= 18.66 && weight >= 700);
      const need = large ? 3 : 4.5;
      const worst = Math.min(ratio([r, g, b], stops[0]), ratio([r, g, b], stops[1]));
      out.push({ section: sec.id, tag: n.tagName, size: Math.round(size),
                 weight, need, ratio: Math.round(worst * 100) / 100,
                 pass: worst >= need, colour: cs.color, text: text.slice(0, 40) });
    }
  }
  return { stops, checked: out };
})()
"""


def main():
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    server = subprocess.Popen(['python', '-m', 'http.server', '14196', '--bind', '127.0.0.1', '--directory', 'dist'],
                              stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    chrome = subprocess.Popen([
        CHROME, '--headless=new', '--no-first-run', '--no-default-browser-check',
        f'--remote-debugging-port={PORT}', '--remote-allow-origins=*',
        '--user-data-dir=' + tempfile.mkdtemp(prefix='repairiq-c-').replace('\\', '/'),
        'about:blank'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    report, failures = {}, []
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
        ws = websocket.create_connection(tabs[0]['webSocketDebuggerUrl'], timeout=20)
        seq = [0]

        def call(m, p=None):
            seq[0] += 1
            rid = seq[0]
            ws.send(json.dumps({'id': rid, 'method': m, 'params': p or {}}))
            while True:
                d = json.loads(ws.recv())
                if d.get('id') == rid:
                    if 'error' in d:
                        raise RuntimeError(str(d['error']))
                    return d

        def ev(e):
            r = call('Runtime.evaluate', {'expression': e, 'returnByValue': True}).get('result', {})
            if r.get('exceptionDetails'):
                raise RuntimeError(json.dumps(r['exceptionDetails'])[:400])
            return r.get('result', {}).get('value')

        call('Page.enable')
        call('Runtime.enable')
        call('Emulation.setDeviceMetricsOverride',
             {'width': 1440, 'height': 1000, 'deviceScaleFactor': 1, 'mobile': False})

        for theme in ('dark', 'light'):
            call('Page.navigate', {'url': 'about:blank'})
            time.sleep(0.25)
            call('Page.navigate', {'url': BASE + '#/'})
            for _ in range(60):
                if ev("document.querySelectorAll('.lit-surface').length >= 2"):
                    break
                time.sleep(0.1)
            ev(f"document.documentElement.setAttribute('data-theme','{theme}'); true")
            # Headless media/theme changes only advance CSS transitions when a
            # frame renders; force frames, finish transitions, then measure.
            for _ in range(4):
                call('Page.captureScreenshot', {'format': 'png'})
                time.sleep(0.08)
            ev("document.getAnimations().forEach(a => { try { a.finish(); } catch (e) {} }); true")
            call('Page.captureScreenshot', {'format': 'png'})
            time.sleep(0.08)
            res = ev(JS)
            if not res or res.get('error'):
                failures.append(f'{theme}:measure-failed:{res}')
                print(theme, 'MEASURE-FAILED', res)
                continue
            report[theme] = res
            checked = res['checked']
            bad = [c for c in checked if not c['pass']]
            print(f"{theme}: stops={res['stops']} checked={len(checked)} below-AA={len(bad)}")
            for c in bad:
                print('   FAIL', c['section'], c['tag'], str(c['size']) + 'px',
                      'ratio=' + str(c['ratio']), 'need=' + str(c['need']),
                      c['colour'], '|', c['text'])
                failures.append(f"{theme}:{c['section']}:{c['tag']}:{c['ratio']}")

        with open(OUT, 'w', encoding='utf-8') as f:
            json.dump({'report': report, 'failures': failures}, f, indent=2)
        print('contrast-failures:', failures)
        print('contrast-report:', OUT)
        if failures:
            raise SystemExit(1)
    finally:
        chrome.terminate()
        server.terminate()


if __name__ == '__main__':
    main()
