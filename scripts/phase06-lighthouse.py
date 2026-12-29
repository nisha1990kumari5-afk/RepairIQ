"""Run Lighthouse 13.9.1 against dist/ for the Phase 06 route set.
Usage: python -I scripts/phase06-lighthouse.py <baseline|final> [route-key ...] [--desktop]
Lighthouse comes from the npx cache (not a project dependency). Outputs JSON +
summary under docs/phase-06/evidence/lighthouse/.
"""
import json
import os
import shutil
import subprocess
import sys
import time
import urllib.request

ROUTES = {
    'home': '',
    'device': '#/devices/phones/apple-iphone-13',
    'problem': '#/devices/phones/apple-iphone-13/problems/p-iphone13-port',
    'guide': '#/devices/phones/apple-iphone-13/problems/p-iphone13-port/guide',
    'diagnostic-question': '#/devices/phones/apple-iphone-13/problems/p-iphone13-port/diagnose',
    'diagnostic-outcome': '#/devices/phones/apple-iphone-13/problems/p-iphone13-port/diagnose/y',
}

tag = sys.argv[1] if len(sys.argv) > 1 else 'baseline'
args = [a for a in sys.argv[2:] if not a.startswith('--')]
desktop = '--desktop' in sys.argv
keys = args or list(ROUTES)
outdir = 'docs/phase-06/evidence/lighthouse'
os.makedirs(outdir, exist_ok=True)
port = 14180
server = subprocess.Popen(
    ['python', '-m', 'http.server', str(port), '--bind', '127.0.0.1', '--directory', 'dist'],
    stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
summary = {}
try:
    for _ in range(20):
        try:
            urllib.request.urlopen(f'http://127.0.0.1:{port}/', timeout=1).read(1)
            break
        except Exception:
            time.sleep(0.5)
    npx = shutil.which('npx') or 'npx.cmd'
    ver = subprocess.run([npx, '-y', 'lighthouse@13.9.1', '--version'],
                         capture_output=True, text=True, timeout=120)
    version = ver.stdout.strip().splitlines()[-1] if ver.stdout.strip() else 'unknown'
    print('lighthouse-version:', version)
    for key in keys:
        if key not in ROUTES:
            print('unknown route:', key)
            continue
        url = f'http://127.0.0.1:{port}/{ROUTES[key]}'
        piece = 'desktop' if desktop else 'mobile'
        out = f'{outdir}/{tag}-{key}-{piece}.json'
        cmd = [npx, '-y', 'lighthouse@13.9.1', url,
               '--chrome-path=C:/Program Files/Google/Chrome/Application/chrome.exe',
               '--only-categories=performance,accessibility,best-practices,seo',
               '--output=json', f'--output-path={out}', '--quiet']
        if desktop:
            cmd.append('--preset=desktop')
        proc = subprocess.run(cmd, capture_output=True, text=True, timeout=600)
        if proc.returncode != 0:
            print(f'{key}: lighthouse-exit {proc.returncode}')
            print(proc.stderr.strip()[-500:])
            summary[key] = {'error': proc.returncode}
            continue
        with open(out, encoding='utf-8') as fh:
            report = json.load(fh)
        cats = {k: (round(c['score'] * 100) if c.get('score') is not None else None)
                for k, c in report['categories'].items()}
        audits = report['audits']
        metrics = {
            'fcp': audits.get('first-contentful-paint', {}).get('numericValue'),
            'lcp': audits.get('largest-contentful-paint', {}).get('numericValue'),
            'tbt': audits.get('total-blocking-time', {}).get('numericValue'),
            'cls': audits.get('cumulative-layout-shift', {}).get('numericValue'),
            'si': audits.get('speed-index', {}).get('numericValue'),
            'tti': audits.get('interactive', {}).get('numericValue'),
            'pt': audits.get('performance-budget', {}).get('numericValue'),
        }
        row = {'scores': cats, 'metrics': metrics}
        summary[key] = row
        print(key, piece, json.dumps(row, sort_keys=True))
finally:
    server.terminate()
with open(f'{outdir}/{tag}-{("desktop" if desktop else "mobile")}-summary.json', 'w', encoding='utf-8') as fh:
    json.dump({'version': version, 'tag': tag, 'preset': 'desktop' if desktop else 'mobile-default',
               'routes': summary}, fh, indent=2)
print('exit:0')
