"""Regenerate docs/phase-06/evidence/source-manifest.json (source/script hashes)."""
import glob
import hashlib
import json
import os

files = ['index.html', 'package.json', 'package-lock.json', 'vite.config.js']
files += sorted(f for f in glob.glob('scripts/*') if os.path.isfile(f) and not f.endswith('.pyc'))
files += sorted(glob.glob('src/**/*', recursive=True))
files = [f for f in files if os.path.isfile(f)]
hashes = {f: hashlib.sha256(open(f, 'rb').read()).hexdigest() for f in files}
with open('docs/phase-06/evidence/source-manifest.json', 'w', encoding='utf-8') as fh:
    json.dump({'date': '2026-12-24/25', 'files': hashes}, fh, indent=2)
print('manifest files:', len(hashes))
