"""Run Lighthouse against the local dist/ server and print category scores.
Run: python -I scripts/phase05-lighthouse.py [--desktop]
Lighthouse comes from the npx cache, version-pinned (not a project dependency).
"""
import json
import shutil
import subprocess
import sys
import time
import urllib.request

server = subprocess.Popen(
    ['python', '-m', 'http.server', '14179', '--bind', '127.0.0.1', '--directory', 'dist'],
    stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
try:
    for _ in range(20):
        try:
            urllib.request.urlopen('http://127.0.0.1:14179/', timeout=1).read(1)
            break
        except Exception:
            time.sleep(0.5)
    desktop = '--desktop' in sys.argv
    out = 'docs/phase-05/lighthouse-desktop.json' if desktop else 'docs/phase-05/lighthouse-final.json'
    ver = subprocess.run([shutil.which('npx') or 'npx.cmd', '-y', 'lighthouse@13.9.1', '--version'],
                         capture_output=True, text=True, timeout=120)
    print('lighthouse-version:', ver.stdout.strip().splitlines()[-1] if ver.stdout.strip() else 'unknown')
    cmd = [shutil.which('npx') or 'npx.cmd', '-y', 'lighthouse@13.9.1', 'http://127.0.0.1:14179/',
           '--chrome-path=C:/Program Files/Google/Chrome/Application/chrome.exe',
           '--only-categories=performance,accessibility,best-practices,seo',
           '--output=json', f'--output-path={out}',
           '--quiet']
    if desktop:
        cmd.append('--preset=desktop')
    proc = subprocess.run(cmd, capture_output=True, text=True, timeout=600)
    print('lighthouse-exit:', proc.returncode)
    if proc.stderr.strip():
        print('stderr-tail:', proc.stderr.strip()[-500:])
    with open(out, encoding='utf-8') as fh:
        report = json.load(fh)
    for key, cat in report['categories'].items():
        score = cat.get('score')
        print(f"{key}: {round(score * 100) if score is not None else 'n/a'}")
finally:
    server.terminate()
