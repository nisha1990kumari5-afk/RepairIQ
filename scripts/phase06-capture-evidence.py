"""Capture fresh Phase 06 screenshots of the final build (headless CDP)."""
import base64
import json
import os
import subprocess
import tempfile
import time
import urllib.request

import websocket

PORT = 19290
HTTP = 'http://127.0.0.1:14191/'
CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
OUT = 'docs/phase-06/evidence/screenshots'
D = '#/devices/phones/apple-iphone-13'
P = D + '/problems/p-iphone13-port'
SHOTS = [
    ('home-dark-390x844.png', '#/', 390, 844, True, None),
    ('home-dark-1440x1000.png', '#/', 1440, 1000, False, None),
    ('home-light-1440x1000.png', '#/', 1440, 1000, False, 'light'),
    ('device-390x844.png', D, 390, 844, True, None),
    ('problem-guided-390x844.png', P, 390, 844, True, None),
    ('problem-unguided-390x844.png', D + '/problems/p-iphone13-screen', 390, 844, True, None),
    ('guide-step1-390x844.png', P + '/guide', 390, 844, True, None),
    ('guide-step3-landscape-844x390.png', P + '/guide/steps/3', 844, 390, True, None),
    ('diagnostic-question-390x844.png', P + '/diagnose', 390, 844, True, None),
    ('diagnostic-stop-390x844.png', P + '/diagnose/y', 390, 844, True, None),
    ('diagnostic-service-390x844.png', P + '/diagnose/n/n/none/still/y/still', 390, 844, True, None),
    ('notfound-390x844.png', '#/does-not-exist', 390, 844, True, None),
]


def main():
    os.makedirs(OUT, exist_ok=True)
    server = subprocess.Popen(['python', '-m', 'http.server', '14191', '--bind', '127.0.0.1', '--directory', 'dist'],
                              stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    chrome = subprocess.Popen([
        CHROME, '--headless=new', '--disable-gpu', '--disable-dev-shm-usage', '--no-first-run',
        '--no-default-browser-check', f'--remote-debugging-port={PORT}', '--remote-allow-origins=*',
        '--user-data-dir=' + tempfile.mkdtemp(prefix='repairiq-p6-shots-').replace('\\', '/'), 'about:blank'],
        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        for _ in range(40):
            try:
                urllib.request.urlopen(HTTP, timeout=1).read(1)
                tabs = [t for t in json.load(urllib.request.urlopen(f'http://localhost:{PORT}/json', timeout=1))
                        if t.get('type') == 'page']
                if tabs:
                    break
            except Exception:
                pass
            time.sleep(0.5)
        ws = websocket.create_connection(tabs[0]['webSocketDebuggerUrl'], timeout=30)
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

        def ev(expression):
            r = call('Runtime.evaluate', {'expression': expression, 'returnByValue': True})
            return r.get('result', {}).get('result', {}).get('value')

        call('Page.enable')
        call('Runtime.enable')
        for name, hash_value, width, height, mobile, theme in SHOTS:
            call('Emulation.setDeviceMetricsOverride', {'width': width, 'height': height,
                                                       'deviceScaleFactor': 1, 'mobile': mobile})
            call('Page.navigate', {'url': 'about:blank'})
            time.sleep(0.25)
            call('Page.navigate', {'url': HTTP + hash_value})
            for _ in range(80):
                if ev('document.readyState === "complete"'):
                    break
                time.sleep(0.1)
            time.sleep(0.8)
            if theme:
                ev("document.documentElement.setAttribute('data-theme','light'); true")
                time.sleep(0.25)
            # Exercise the lazy scene so evidence shows the upgraded hero where relevant.
            ev("window.dispatchEvent(new Event('pointerdown')); true")
            time.sleep(1.4)
            resp = call('Page.captureScreenshot', {'format': 'png'})
            path = os.path.join(OUT, name)
            with open(path, 'wb') as fh:
                fh.write(base64.b64decode(resp['result']['data']))
            print('screenshot:', path, os.path.getsize(path), 'bytes')
        print('screenshots-total:', len(SHOTS))
    finally:
        chrome.terminate()
        server.terminate()


if __name__ == '__main__':
    main()
