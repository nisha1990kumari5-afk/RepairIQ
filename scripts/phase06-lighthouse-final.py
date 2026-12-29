"""Run Lighthouse 13.9.1 multiple times per route and report median scores.
Usage: python -I scripts/phase06-lighthouse-final.py [mobile|desktop] [route ...]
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
    'guide': '#/devices/phones/apple-iphone-13/problems/p-iphone13-port/guide',
    'diagnostic': '#/devices/phones/apple-iphone-13/problems/p-iphone13-port/diagnose',
}

preset = 'mobile' if len(sys.argv) < 2 or sys.argv[1] == 'mobile' else 'desktop'
keys = sys.argv[2:] if len(sys.argv) > 2 else list(ROUTES.keys())

outdir = 'docs/phase-06/evidence/lighthouse-final'
os.makedirs(outdir, exist_ok=True)

port = 14180
server = subprocess.Popen(
    ['python', '-m', 'http.server', str(port), '--bind', '127.0.0.1', '--directory', 'dist'],
    stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

try:
    for _ in range(20):
        try:
            urllib.request.urlopen(f'http://127.0.0.1:{port}/', timeout=1).read(1)
            break
        except Exception:
            time.sleep(0.5)

    npx = shutil.which('npx') or 'npx.cmd'
    version = subprocess.run([npx, '-y', 'lighthouse@13.9.1', '--version'],
                             capture_output=True, text=True, timeout=120)
    ver = version.stdout.strip().splitlines()[-1] if version.stdout.strip() else 'unknown'
    print(f'lighthouse-version: {ver} ({preset})')
    print('')

    results = {}
    for key in keys:
        if key not in ROUTES:
            print('unknown route:', key)
            continue
        url = f'http://127.0.0.1:{port}/{ROUTES[key]}'
        scores = []
        metrics_list = []
        for run in range(3):
            out = f'{outdir}/{preset}-{key}-run{run}.json'
            cmd = [npx, '-y', 'lighthouse@13.9.1', url,
                   '--chrome-path=C:/Program Files/Google/Chrome/Application/chrome.exe',
                   '--only-categories=performance,accessibility,best-practices,seo',
                   '--output=json', f'--output-path={out}', '--quiet']
            if preset == 'desktop':
                cmd.append('--preset=desktop')
            proc = subprocess.run(cmd, capture_output=True, text=True, timeout=600)
            if proc.returncode != 0:
                print(f'{key} run{run}: lighthouse-exit {proc.returncode}')
                continue
            with open(out, encoding='utf-8') as fh:
                report = json.load(fh)
            perf = report['categories']['performance']['score'] * 100
            fcp = report['audits'].get('first-contentful-paint', {}).get('numericValue')
            lcp = report['audits'].get('largest-contentful-paint', {}).get('numericValue')
            tbt = report['audits'].get('total-blocking-time', {}).get('numericValue')
            cls = report['audits'].get('cumulative-layout-shift', {}).get('numericValue')
            scores.append(round(perf))
            metrics_list.append({'fcp': fcp, 'lcp': lcp, 'tbt': tbt, 'cls': cls})
            print(f'{key} run{run}: perf={round(perf)}, FCP={fcp:.0f}ms, LCP={lcp:.0f}ms, TBT={tbt:.0f}ms, CLS={cls:.3f}')
        if scores:
            scores.sort()
            median = scores[len(scores) // 2]
            results[key] = {
                'scores': scores,
                'median': median,
                'metrics': metrics_list[len(scores) // 2] if metrics_list else {}
            }
            print(f'{key} MEDIAN perf: {median} (runs: {scores})')
        print('')

    with open(f'{outdir}/{preset}-summary.json', 'w', encoding='utf-8') as fh:
        json.dump({'version': ver, 'preset': preset, 'routes': results}, fh, indent=2)

    print('SUMMARY:')
    all_pass = True
    for key in keys:
        if key in results:
            r = results[key]
            status = 'PASS' if r['median'] >= 90 else 'FAIL'
            if r['median'] < 90:
                all_pass = False
            print(f'  {key}: median perf = {r["median"]} ({status})')
    print('')
    print(f'All routes ≥90: {all_pass}')
finally:
    server.terminate()
