/**
 * Post-build step: inline the entry CSS and JS into dist/index.html and
 * enforce byte gates. Lazy chunks under dist/assets/ (Three.js world,
 * exploded-view module) stay external and are NOT inlined.
 *
 * Embarko platform capabilities (verified from official docs):
 *   - Single-call deploy_app: ≤150 KB total transport limit
 *   - Multipart upload (start_upload→add_upload_files→deploy_upload):
 *     25 MB / 2,000 files per upload session, 60-min expiry
 *
 * The 150 KB limit is a transport limit for single-call upload only.
 * Multipart upload handles builds up to 25 MB, so entry and total gates
 * are set well below that to keep headroom.
 *
 * Gates (hard): entry dist/index.html <= 5,000,000 B; each dist/assets/*
 * <= 5,000,000 B; dist/ total <= 15,000,000 B. Any failure removes dist/.
 */
import { readFile, writeFile, rm, readdir, stat } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { resolve, dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const LIMIT = 5000000; // hard gate (entry): 5 MB, well under 25 MB multipart
const ASSET_LIMIT = 5000000; // hard gate per lazy chunk: 5 MB
const TOTAL_LIMIT = 15000000; // hard gate for all of dist/: 15 MB
// Every failure path removes dist/ so a stale/broken artifact can never be
// deployed by mistake (previously only byte-gate failures cleaned up).
const fail = async (msg) => {
  console.error(msg);
  await rm(resolve(here, '..', 'dist'), { recursive: true, force: true });
  process.exit(1);
};
const here = dirname(fileURLToPath(import.meta.url));
const distDir = resolve(here, '..', 'dist');
const srcDir = resolve(here, '..', 'src');
const htmlPath = resolve(distDir, 'index.html');

const gz = (buf) => gzipSync(buf, { level: 9 }).length;

// List every emitted file under a directory (recursive).
const listFiles = async (dir) => {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...await listFiles(full));
    else out.push(full);
  }
  return out;
};
const assetsDir = resolve(distDir, 'assets');
let assetFiles = [];
try { assetFiles = await listFiles(assetsDir); } catch { assetFiles = []; }
const assetNames = assetFiles.map((f) => relative(assetsDir, f).replace(/\\/g, '/'));

// CSS files that must block the initial render (above-the-fold home).
const CRITICAL_CSS = [
  'tokens.css', 'base.css', 'layout.css', 'hero.css', 'components.css'
];
// CSS files deferred until after load (non-blocking, media="print" → "all").
const DEFERRED_CSS = [
  'exploded.css', 'cards.css', 'guide.css', 'motion.css', 'scene.css', 'interactions.css'
];
const cssFile = (name) => resolve(srcDir, 'styles', name);

const isLocalRef = (ref) =>
  Boolean(ref) && !/^(https?:)?\/\//i.test(ref) && !ref.startsWith('data:') && !ref.startsWith('#');

// Minify JavaScript for the inlined entry.
// Zero-dependency, semantics-preserving:
//   - Strip // and /* */ comments (string/regex aware)
//   - Collapse whitespace outside strings/regex/template literals
//   - Remove semicolons before closing braces
//   - Remove trailing commas in arrays/objects
//   - Drop (function wrappers) -> keep as-is (safer than arrow conversion)
// Returns null if the result does not parse (caller keeps original).
const minifyJs = (js) => {
  let out = '';
  let i = 0;
  const len = js.length;
  while (i < len) {
    const ch = js[i];
    // String literal (single or double quote)
    if (ch === "'" || ch === '"') {
      out += ch;
      i++;
      while (i < len) {
        const c = js[i];
        out += c;
        i++;
        if (c === '\\') { if (i < len) { out += js[i]; i++; } continue; }
        if (c === ch) break;
      }
      continue;
    }
    // Template literal
    if (ch === '`') {
      out += ch;
      i++;
      while (i < len) {
        const c = js[i];
        out += c;
        i++;
        if (c === '\\') { if (i < len) { out += js[i]; i++; } continue; }
        if (c === '$' && i < len && js[i] === '{') {
          // ${...} — skip to matching brace, tracking nesting
          let depth = 1;
          out += js[i]; i++;
          while (i < len && depth > 0) {
            const d = js[i];
            out += d;
            i++;
            if (d === '\\') { if (i < len) { out += js[i]; i++; } continue; }
            if (d === '`') { /* template inside — shouldn't nest, but be safe */ }
            if (d === '$' && i < len && js[i] === '{') depth++;
            if (d === '}') depth--;
          }
          continue;
        }
        if (c === '`') break;
      }
      continue;
    }
    // Block comment
    if (ch === '/' && i + 1 < len && js[i + 1] === '*') {
      i += 2;
      while (i + 1 < len && !(js[i] === '*' && js[i + 1] === '/')) i++;
      i += 2;
      continue;
    }
    // Line comment
    if (ch === '/' && i + 1 < len && js[i + 1] === '/') {
      i += 2;
      while (i < len && js[i] !== '\n' && js[i] !== '\r') i++;
      continue;
    }
    // Regex literal: starts after ( , = , : , [ , ! , & , | , ? , : , , , return , throw
    const prev = out.trimEnd().slice(-1);
    const regexStart = ch === '/' &&
      (i === 0 || /[\(=\:[!&|?,,>]/.test(prev) || prev === 'return' || prev === 'throw' || out.endsWith('return') || out.endsWith('throw'));
    if (regexStart) {
      out += ch;
      i++;
      let inClass = false;
      while (i < len) {
        const c = js[i];
        out += c;
        i++;
        if (c === '\\') { if (i < len) { out += js[i]; i++; } continue; }
        if (!inClass && c === '/') break;
        if (c === '[') inClass = true;
        if (inClass && c === ']') inClass = false;
      }
      // trailing flags
      while (i < len && /[a-zA-Z0-9]/.test(js[i])) { out += js[i]; i++; }
      continue;
    }
    out += ch;
    i++;
  }
  // Collapse whitespace: sequences of whitespace -> single space, except inside
  // strings (already copied verbatim). Whitespace between non-word chars can drop.
  let collapsed = '';
  let prevChar = '';
  for (const c of out) {
    if (/\s/.test(c)) {
      if (!/\s/.test(prevChar) && prevChar !== '') collapsed += ' ';
    } else {
      collapsed += c;
    }
    prevChar = c;
  }
  // Remove spaces around non-word punctuation
  collapsed = collapsed
    .replace(/\s+([{}();,><=+\-*/%&|^!~?:\[\]\\.])\s*/g, '$1')
    .replace(/([{}();,><=+\-*/%&|^!~?:\[\]\\.])\s+/g, '$1')
    .replace(/;\s*}/g, '}')
    .replace(/,\s*([}\]])/g, '$1'); // trailing commas
  return collapsed.trim();
};

const toDiskPath = (ref) => {
  const clean = ref.replace(/^\.\//, '').replace(/^\//, '').split('?')[0].split('#')[0];
  return resolve(distDir, clean);
};

const escapeCloseTag = (content, tag) =>
  content.replace(new RegExp(`</${tag}`, 'gi'), `<\\/${tag}`);

// Minify CSS: strip comments, collapse whitespace around delimiters,
// drop semicolons before closing braces.
const minifyCss = (css) => css
  .replace(/\/\*[\s\S]*?\*\//g, '')                              // block comments
  // Never strip spaces around + / -: `calc()` and `clamp()` need them.
  .replace(/\s*([{};,>~])\s*/g, '$1')                           // ws around delimiters (never [ ] * :: spaces there are combinators)
  .replace(/;\s*}/g, '}')                                        // semicolon before }
  .replace(/\s+/g, ' ')                                          // collapse whitespace
  .replace(/([{}])\s+/g, '$1')                                   // ws after { or }
  .replace(/\s+(})/g, '$1');                                     // ws before }

let html;
try {
  html = await readFile(htmlPath, 'utf8');
} catch (err) {
  console.error(`inline-build: cannot read ${htmlPath}`);
  console.error(err.message);
  await fail('inline-build: FAIL');
}

let out = html;

// 1. Drop every local preload/modulepreload link (all assets are inlined below).
out = out.replace(/<link\b[^>]*rel="(?:modulepreload|preload)"[^>]*>\s*/gi, (tag) => {
  const href = (tag.match(/href="([^"]+)"/) || [])[1];
  return !href || isLocalRef(href) ? '' : tag;
});

// 2. Inline CSS from source files (not the Vite bundle) so we can split
//    critical vs deferred without relying on comment markers that minification
//    strips. Critical CSS blocks render; deferred uses media="print" → "all".
const inlineCss = async (names, deferred) => {
  let css = '';
  for (const name of names) {
    try {
      css += await readFile(cssFile(name), 'utf8') + '\n';
    } catch {
      console.error(`inline-build: missing stylesheet "src/styles/${name}"`);
      await fail('inline-build: FAIL');
    }
  }
  // Retain the leading CSS audit record separately from ordinary source comments.
  const audit = css.match(/^\/\* Hallmark[^\n]*?\*\//u)?.[0] || '';
  css = audit + minifyCss(css).trim().replaceAll('url(/assets/', 'url(./assets/');
  if (!css) return '';
  const attr = deferred ? ' media="print" onload="this.media=\'all\'"' : '';
  return `<style${attr}>${escapeCloseTag(css, 'style')}</style>`;
};

const linkPattern = /<link\b[^>]*rel="stylesheet"[^>]*>/gi;
const links = [...out.matchAll(linkPattern)];
for (const [full] of links) {
  const href = (full.match(/href="([^"]+)"/) || [])[1];
  if (!href || !isLocalRef(href)) continue;
  // Replace the Vite CSS bundle link with our split critical + deferred styles.
  const critical = await inlineCss(CRITICAL_CSS, false);
  const deferred = await inlineCss(DEFERRED_CSS, true);
  out = out.replace(full, () => critical + deferred);
}

// 3. Inline local module scripts into <script type="module">…</script>.
// Track which asset files were inlined (delete after) and which lazy chunks
// the entry references (keep).
const inlinedFiles = new Set();
const lazyChunks = new Set();
const scriptPattern = /<script\b[^>]*\bsrc="([^"]+)"[^>]*>\s*<\/script>/gi;
const scripts = [...out.matchAll(scriptPattern)];
for (const [full, src] of scripts) {
  if (!isLocalRef(src)) continue;
  let js;
  try {
    js = await readFile(toDiskPath(src), 'utf8');
    inlinedFiles.add(toDiskPath(src));
  } catch {
    console.error(`inline-build: missing script "${src}"`);
    await fail('inline-build: FAIL');
  }
  // Emitted asset URLs (images) are relative to the chunk in dist/assets/;
  // after inlining the entry at dist/index.html they need the assets/ prefix.
  js = js.split('"./images/').join('"./assets/images/').split("'./images/").join("'./assets/images/");
  // Rewrite sibling lazy-chunk imports: the entry moved from dist/assets/ to
  // dist/index.html, so `./chunk.js` must become `./assets/chunk.js`.
  for (const name of assetNames) {
    if (!name.endsWith('.js') && !name.endsWith('.webp')) continue;
    const base = name.split('/').pop();
    const before = js;
    js = js.split(`"./${base}"`).join(`"./assets/${name}"`).split(`'./${base}'`).join(`'./assets/${name}'`);
    if (name.endsWith('.webp')) {
      js = js.split(`new URL("${base}"`).join(`new URL("./assets/${name}"`).split(`new URL('${base}'`).join(`new URL('./assets/${name}'`);
    }
    if (js !== before && name.endsWith('.js')) lazyChunks.add(resolve(assetsDir, name));
  }
  // Minify entry JS; keep the unminified original if minification changes parseability.
  try {
    new Function(js);
    const minified = minifyJs(js);
    try { new Function(minified); js = minified; } catch { /* keep unminified */ }
  } catch { /* keep unminified */ }
  out = out.replace(full, () => `<script type="module">${escapeCloseTag(js, 'script')}</script>`);
}

// 4. Remove any leftover local stylesheet/script references (safety net).
out = out.replace(/<link\b[^>]*rel="stylesheet"[^>]*>\s*/gi, (tag) =>
  /href="([^"]+)"/.test(tag) && isLocalRef((tag.match(/href="([^"]+)"/) || [])[1]) ? '' : tag
);

// Normalize newline+indent whitespace between markup tags to one space.
out = out.replace(/(<(?:style|script)\b[^>]*>[\s\S]*?<\/(?:style|script)>)|>\s*\n\s*</g,
  (match, block) => block || '> <');

// 5. Only packaged WebP files may remain as local image references.
// Gate 3 also checks every asset path after pruning the output.
const unresolvedLocal = (ref) => isLocalRef(ref) &&
  !(/^(?:\.\/)?assets\/[\w.-]+\.webp$/.test(ref) && assetNames.includes(ref.split('/').pop()));
// Only check markup OUTSIDE style/script tags — inlined JS/CSS may contain
// string literals that look like attribute assignments.
const markupParts = out.split(/(<(?:style|script)\b[^>]*>[\s\S]*?<\/(?:style|script)>)/g);
const localRefs = markupParts
  .filter((_, i) => i % 2 === 0)
  .flatMap((part) => [...part.matchAll(/\b(?:src|srcset|href)\s*=\s*["']([^"']+)["']/gi)]
    .map((match) => match[1]))
  .filter(unresolvedLocal);
if (localRefs.length) {
  console.error(`inline-build: FAIL — local references remain in dist/index.html: ${localRefs.join(', ')}`);
  await fail('inline-build: FAIL');
}

// 5b. Compact markup outside style/script tags: strip comments, collapse
// whitespace inside tags, unquote simple attribute values, drop the XML slash
// on HTML void elements, and fold block-boundary whitespace.
const compactTag = (tag) => {
  let res = '';
  let quote = null;
  let pending = false;
  for (const ch of tag) {
    if (quote) {
      res += ch;
      if (ch === quote) quote = null;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
      pending = false;
      res += ch;
    } else if (/\s/.test(ch)) {
      pending = true;
    } else {
      if (pending && res.length > 1 && ch !== '>') res += ' ';
      pending = false;
      res += ch;
    }
  }
  return res;
};

const compactMarkup = (part) => part
  .replace(/<!--[\s\S]*?-->/g, '')
  .replace(/<[^>]*>/g, (tag) => compactTag(tag)
    .replace(/="([^\s"'=<>`]+)"/g, '=$1')
    .replace(/<((?:meta|link|input|br|img|hr)\b[^>]*?) \/>/gi, '<$1>'))
  .replace(/(<\/(?:div|section|header|footer|main|nav|ul|ol|li|dl|h[1-6]|p|dialog|form)>)\s+(?=<)/g, '$1');
out = out.split(/(<(?:style|script)\b[^>]*>[\s\S]*?<\/(?:style|script)>)/g)
  .map((part, i) => (i % 2 ? part : compactMarkup(part))).join('');

// 5c. Re-check local references on the markup actually written (quoted or not).
const localRefsAfter = out.split(/(<(?:style|script)\b[^>]*>[\s\S]*?<\/(?:style|script)>)/g)
  .filter((_, i) => i % 2 === 0)
  .flatMap((part) => [...part.matchAll(/\b(?:src|srcset|href)\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s>]+))/gi)]
    .map((m) => m[1] || m[2] || m[3]))
  .filter(unresolvedLocal);
if (localRefsAfter.length) {
  console.error(`inline-build: FAIL — local references remain after compaction: ${localRefsAfter.join(', ')}`);
  await fail('inline-build: FAIL');
}

const size = Buffer.byteLength(out, 'utf8');
const kb = (size / 1024).toFixed(2);
const gzEntry = gz(Buffer.from(out, 'utf8'));
console.log(`inline-build: gate1 entry dist/index.html: ${size} B raw / ${gzEntry} B gzip (hard ${LIMIT})`);

// Delete inlined artifacts (entry chunk + CSS bundle). Lazy chunks are the
// entry-referenced chunks plus everything they transitively import.
const keep = new Set(lazyChunks);
let grew = true;
while (grew) {
  grew = false;
  for (const file of [...keep]) {
    let code = '';
    try { code = await readFile(file, 'utf8'); } catch { continue; }
    for (const m of code.matchAll(/(?:from|import)\s*\(?\s*["'](\.\/[^"']+\.js)["']/g)) {
      const target = resolve(dirname(file), m[1]);
      if (!keep.has(target) && assetFiles.includes(target)) { keep.add(target); grew = true; }
    }
  }
}
// Runtime images (now emitted, not inlined) are referenced from the entry
// bundle; keep the images tree so cards can load them lazily.
for (const file of assetFiles) {
  if (file.endsWith('.webp')) keep.add(file);
}
const removed = [];
for (const file of assetFiles) {
  if (!keep.has(file)) {
    await rm(file, { force: true });
    removed.push(relative(assetsDir, file).replace(/\\/g, '/'));
  }
}
assetFiles = await listFiles(assetsDir).catch(() => []);

// Gate 2 and 3: per-asset and total caps (raw + gzip reported).
let totalRaw = size;
let totalGz = gzEntry;
const assetRows = [];
for (const file of assetFiles) {
  const buf = await readFile(file);
  const g = gz(buf);
  totalRaw += buf.length;
  totalGz += g;
  assetRows.push({ name: relative(distDir, file).replace(/\\/g, '/'), raw: buf.length, gz: g });
  console.log(`inline-build: gate2 asset ${relative(distDir, file).replace(/\\/g, '/')}: ${buf.length} B raw / ${g} B gzip (hard ${ASSET_LIMIT})`);
}
console.log(`inline-build: gate3 dist total: ${totalRaw} B raw / ${totalGz} B gzip (hard ${TOTAL_LIMIT})`);
if (removed.length) console.log(`inline-build: removed inlined artifacts: ${removed.join(', ')}`);

const failures = [];
if (size > LIMIT) failures.push(`entry ${size} B exceeds ${LIMIT} B hard gate`);
for (const row of assetRows) if (row.raw > ASSET_LIMIT) failures.push(`asset ${row.name} ${row.raw} B exceeds ${ASSET_LIMIT} B`);
if (totalRaw > TOTAL_LIMIT) failures.push(`dist total ${totalRaw} B exceeds ${TOTAL_LIMIT} B`);

// Every rewritten ./assets/* reference in the output must resolve to a kept
// file — otherwise the deploy would 404 at runtime while gates still pass.
for (const m of out.matchAll(/\.\/assets\/([A-Za-z0-9._-]+\.(?:js|webp))/g)) {
  if (!keep.has(resolve(assetsDir, m[1]))) failures.push(`unresolved asset reference ./assets/${m[1]}`);
}
if (failures.length) {
  await fail(`inline-build: FAIL — ${failures.join('; ')}; dist artifact removed.`);
}

await writeFile(htmlPath, out, 'utf8');
const singleCallEligible = size <= 150000;
console.log(`inline-build: PASS — entry within hard gate (${LIMIT - size} B margin)`);
console.log(`inline-build: ${singleCallEligible ? 'Entry under 150,000 B: Embarko single-call deploy_app eligible.' : 'Entry over 150,000 B: Embarko multi-part upload path required (start_upload→add_upload_files→deploy_upload).'}`);
console.log(`inline-build: lazy chunks kept: ${assetRows.length ? assetRows.map((r) => r.name).join(', ') : 'none'}`);
