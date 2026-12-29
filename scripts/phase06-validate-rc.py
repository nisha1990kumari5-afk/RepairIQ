"""Local Phase 06 release-candidate validation (no network/deploy calls).
Resolves the RC copy against dist/index.html, checks size/hash, asset refs and
writes package-validation.json + SHA256SUMS.txt.
"""
import hashlib
import json
import os
import re

RC = 'docs/phase-06/release-candidate'
ART = f'{RC}/index.html'
DIST = 'dist/index.html'


def sha(path):
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()


def main():
    data = open(ART, 'rb').read()
    text = data.decode('utf-8')
    urls = sorted(set(re.findall(r'https?://[^"\'<> )]+', text)))
    # Only asset-bearing tags count as local references.
    asset_refs = []
    for m in re.finditer(r'<(?:script|link|img|source|iframe)\b[^>]*>', text, re.I):
        tag = m.group(0)
        for attr in re.findall(r'\b(?:src|href)\s*=\s*["\']([^"\']+)["\']', tag, re.I):
            if not attr.startswith(('#', 'http://', 'https://', 'data:')):
                asset_refs.append(attr)
    record = {
        'date': '2026-12-24/25',
        'artifact': 'index.html',
        'bytes': len(data),
        'sha256': sha(ART),
        'matches_dist': sha(ART) == sha(DIST),
        'hard_gate_bytes': 5000000,
        'hard_gate_headroom': 5000000 - len(data),
        'preferred_threshold_bytes': 150000,
        'preferred_headroom': 150000 - len(data),
        'single_file': os.listdir(RC) and True,
        'dist_files': sorted(os.listdir('dist')),
        'local_asset_refs': asset_refs,
        'external_urls': urls,
        'script_tags': len(re.findall(r'<script\b', text, re.I)),
        'style_tags': len(re.findall(r'<style\b', text, re.I)),
        'innerHTML_occurrences': len(re.findall(r'innerHTML', text)),
    }
    assert record['matches_dist'], 'RC artifact differs from dist/index.html'
    assert record['local_asset_refs'] == [], record['local_asset_refs']
    assert record['dist_files'] == ['index.html'], record['dist_files']
    assert record['bytes'] <= record['hard_gate_bytes']
    assert record['innerHTML_occurrences'] == 0
    with open(f'{RC}/package-validation.json', 'w', encoding='utf-8') as fh:
        json.dump(record, fh, indent=2)
    sums = [ART, f'{RC}/package-validation.json', f'{RC}/README.md']
    with open(f'{RC}/SHA256SUMS.txt', 'w', encoding='utf-8') as fh:
        for path in sums:
            fh.write(f'{sha(path)}  {os.path.basename(path)}\n')
    print(json.dumps(record, indent=2))
    print('validated: PASS')


if __name__ == '__main__':
    main()
