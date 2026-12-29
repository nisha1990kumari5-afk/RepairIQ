/**
 * Post-build step: inline all local CSS and JS into a single dist/index.html.
 * Dependency-free, ESM, Windows-safe paths. Exits non-zero if over 150KB.
 */
import { readFile, writeFile, rm } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const LIMIT = 150 * 1024; // 153600 bytes
const here = dirname(fileURLToPath(import.meta.url));
const distDir = resolve(here, '..', 'dist');
const htmlPath = resolve(distDir, 'index.html');

const isLocalRef = (ref) =>
  Boolean(ref) && !/^(https?:)?\/\//i.test(ref) && !ref.startsWith('data:') && !ref.startsWith('#');

const toDiskPath = (ref) => {
  const clean = ref.replace(/^\.\//, '').replace(/^\//, '').split('?')[0].split('#')[0];
  return resolve(distDir, clean);
};

const escapeCloseTag = (content, tag) =>
  content.replace(new RegExp(`</${tag}`, 'gi'), `<\\/${tag}`);

// Collapse whitespace inside one markup tag while preserving quoted values.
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

let html;
try {
  html = await readFile(htmlPath, 'utf8');
} catch (err) {
  console.error(`inline-build: cannot read ${htmlPath}`);
  console.error(err.message);
  process.exit(1);
}

let out = html;

// 1. Drop every local preload/modulepreload link (all assets are inlined below).
out = out.replace(/<link\b[^>]*rel="(?:modulepreload|preload)"[^>]*>\s*/gi, (tag) => {
  const href = (tag.match(/href="([^"]+)"/) || [])[1];
  return !href || isLocalRef(href) ? '' : tag;
});

// 2. Inline local stylesheets into <style>…</style>.
const linkPattern = /<link\b[^>]*rel="stylesheet"[^>]*>/gi;
const links = [...out.matchAll(linkPattern)];
for (const [full, href] of links.map((m) => [m[0], (m[0].match(/href="([^"]+)"/) || [])[1]])) {
  if (!isLocalRef(href)) continue;
  let css;
  try {
    css = await readFile(toDiskPath(href), 'utf8');
  } catch {
    console.error(`inline-build: missing stylesheet "${href}"`);
    process.exit(1);
  }
  out = out.replace(full, () => `<style>${escapeCloseTag(css, 'style')}</style>`);
}

// 3. Inline local module scripts into <script type="module">…</script>.
const scriptPattern = /<script\b[^>]*\bsrc="([^"]+)"[^>]*>\s*<\/script>/gi;
const scripts = [...out.matchAll(scriptPattern)];
for (const [full, src] of scripts) {
  if (!isLocalRef(src)) continue;
  let js;
  try {
    js = await readFile(toDiskPath(src), 'utf8');
  } catch {
    console.error(`inline-build: missing script "${src}"`);
    process.exit(1);
  }
  out = out.replace(full, () => `<script type="module">${escapeCloseTag(js, 'script')}</script>`);
}

// 4. Remove any leftover local stylesheet/script references (safety net).
// Normalize newline+indent whitespace between markup tags to one space. This
// preserves rendered HTML whitespace semantics (no <pre>/<textarea> here)
// while avoiding the byte cost of source indentation; style/script bodies
// are left untouched by matching them first.
out = out.replace(/(<(?:style|script)\b[^>]*>[\s\S]*?<\/(?:style|script)>)|>\s*\n\s*</g,
  (match, block) => block || '> <');

out = out.replace(/<link\b[^>]*rel="stylesheet"[^>]*>\s*/gi, (tag) =>
  /href="([^"]+)"/.test(tag) && isLocalRef((tag.match(/href="([^"]+)"/) || [])[1]) ? '' : tag
);

// 5. Fail if any local src/href reference survived inlining.
const localRefs = [...out.matchAll(/\b(?:src|href)\s*=\s*["']([^"']+)["']/gi)]
  .map((match) => match[1]).filter(isLocalRef);
if (localRefs.length) {
  console.error(`inline-build: FAIL — local references remain in dist/index.html: ${localRefs.join(', ')}`);
  process.exit(1);
}

// 5b. Compact markup outside style/script tags: strip comments, collapse
// whitespace inside tags, unquote simple attribute values, drop the XML slash
// on HTML void elements, and fold block-boundary whitespace. Quoted values and
// style/script bodies are preserved; rendered HTML is unchanged on this markup.
const compactMarkup = (part) => part
  .replace(/<!--[\s\S]*?-->/g, '')
  .replace(/<[^>]*>/g, (tag) => compactTag(tag)
    .replace(/="([^\s"'=<>`]+)"/g, '=$1')
    .replace(/<((?:meta|link|input|br|img|hr)\b[^>]*?) \/>/gi, '<$1>'))
  .replace(/(<\/(?:div|section|header|footer|main|nav|ul|ol|li|dl|h[1-6]|p|dialog|form)>)\s+(?=<)/g, '$1');
out = out.split(/(<(?:style|script)\b[^>]*>[\s\S]*?<\/(?:style|script)>)/g)
  .map((part, i) => (i % 2 ? part : compactMarkup(part))).join('');
// Experimental optional end-tag compaction (HTML5 optional tags only, markup parts).
out = out.split(/(<(?:style|script)\b[^>]*>[\s\S]*?<\/(?:style|script)>)/g)
  .map((part, i) => (i % 2 ? part : part
    .replace(/<\/(li|dt|dd)>(?=\s*<(?:li|dt|dd)\b|\s*<\/(?:ul|ol|dl)>)/gi, '')
    .replace(/<\/p>(?=\s*<(?:address|article|aside|blockquote|details|div|dl|fieldset|figcaption|figure|footer|form|h[1-6]|header|hgroup|hr|main|menu|nav|ol|p|pre|section|table|ul)\b|\s*<\/(?:div|section|header|footer|main|nav|li|td|th|dialog|form|aside|article|blockquote|details|fieldset|figcaption|figure|h[1-6])>)/gi, ''))).join('');

// 5c. Re-check local references on the markup actually written (quoted or not).
const localRefsAfter = out.split(/(<(?:style|script)\b[^>]*>[\s\S]*?<\/(?:style|script)>)/g)
  .filter((_, i) => i % 2 === 0)
  .flatMap((part) => [...part.matchAll(/\b(?:src|href)\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s>]+))/gi)]
    .map((m) => m[1] || m[2] || m[3]))
  .filter(isLocalRef);
if (localRefsAfter.length) {
  console.error(`inline-build: FAIL — local references remain after compaction: ${localRefsAfter.join(', ')}`);
  process.exit(1);
}

await writeFile(htmlPath, out, 'utf8');

const size = Buffer.byteLength(out, 'utf8');
const kb = (size / 1024).toFixed(2);
console.log(`inline-build: dist/index.html = ${size} bytes (${kb} KB) after inlining`);

if (size > LIMIT) {
  console.error(`inline-build: FAIL — ${size} bytes exceeds the ${LIMIT} byte (150KB) limit.`);
  process.exit(1);
}

// Single-file deployable: drop the now-inlined asset chunks.
await rm(resolve(distDir, 'assets'), { recursive: true, force: true });
console.log('inline-build: PASS — single-file output within 150KB, dist/assets removed.');
