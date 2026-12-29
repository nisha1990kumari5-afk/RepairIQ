import { defineConfig } from 'vite';
import { gzipSync } from 'node:zlib';

// RepairIQ — vanilla JS + Vite. Entry dist/index.html is inlined by
// scripts/inline-build.mjs under the owner-approved 5,000,000-byte gate
// (15,000,000-byte total); the full dist/ tree is the deploy unit.
// Catalogue, guide and diagnostic records are stored uncompressed in
// src/data/*-data.js for editing and tests, then gzip-embedded as one blob at
// build time (decoded natively via DecompressionStream) without losing safety information.
// The gzip stream is carried in ASCII85-style base85 (85 safe characters)
// instead of base64: ~6% smaller in the single HTML file, decoded with a few
// lines of plain JS before the existing gzip decode.
const B85 = '!#$%()*+,-./0123456789:;=?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[]^_`abcdefghijklmnopqrstuvwxyz{';
const blob = (value) => {
  const gz = gzipSync(JSON.stringify(value), { level: 9 });
  const buf = Buffer.alloc(4 + gz.length + ((4 - (gz.length % 4)) % 4));
  buf.writeUInt32BE(gz.length, 0);
  gz.copy(buf, 4);
  let b85 = '';
  for (let i = 0; i < buf.length; i += 4) {
    let n = buf.readUInt32BE(i);
    let chunk = '';
    for (let j = 0; j < 5; j++) { chunk = B85[n % 85] + chunk; n = Math.floor(n / 85); }
    b85 += chunk;
  }
  const dec = `const A="${B85}";let n=0,k=0,o=[];for(const c of B){n=n*85+A.indexOf(c);if(++k===5){o.push(n>>>24,n>>>16&255,n>>>8&255,n&255);n=k=0}}const L=((o[0]<<24)|(o[1]<<16)|(o[2]<<8)|o[3])>>>0;`;
  return `const B="${b85}";${dec}let D;try{D=JSON.parse(await new Response(new Blob([Uint8Array.from(o.slice(4,4+L))]).stream().pipeThrough(new DecompressionStream('gzip'))).text())}catch(e){const m=document.getElementById('catalog-notice');if(m)m.textContent='Repair data could not load in this browser. Update your browser or try another.';throw e}export const CONTENT=D;`;
};

export default defineConfig(async () => {
  const [{ DEVICES }, { GUIDES }, { DIAGNOSTICS }] = await Promise.all([
    import('./src/data/catalog-data.js'),
    import('./src/data/guides-data.js'),
    import('./src/data/diagnostics-data.js')
  ]);
  const virtualId = 'virtual:repairiq-content';
  const resolvedVirtualId = virtualId;
  const rewrites = [
    ['/src/data/catalog-data.js', `import { CONTENT } from '${virtualId}';export const DEVICES=CONTENT.c;`],
    ['/src/data/guides-data.js', `import { CONTENT } from '${virtualId}';export const GUIDES=CONTENT.g;`],
    ['/src/data/diagnostics-data.js', `import { CONTENT } from '${virtualId}';export const DIAGNOSTICS=CONTENT.d;`]
  ];
  return {
    base: './',
    plugins: [
      {
        name: 'repairiq-content-blob',
        apply: 'build',
        enforce: 'pre',
        resolveId(id) {
          return id === virtualId ? resolvedVirtualId : null;
        },
        load(id) {
          return id === resolvedVirtualId ? blob({ c: DEVICES, g: GUIDES, d: DIAGNOSTICS }) : null;
        },
        transform(code, id) {
          const norm = id.replace(/\\/g, '/').split('?')[0];
          const hit = rewrites.find(([suffix]) => norm.endsWith(suffix));
          return hit ? { code: hit[1], map: null } : null;
        }
      }
    ],
    build: {
      target: 'esnext',
      cssCodeSplit: false,
      modulePreload: false,
      // 0 = emit images as lazy dist/assets files instead of base64-inflating
      // the entry (was 100000000: ~213 KB of photos inlined into index.html,
      // which tanked simulated LCP/TTFB). inline-build keeps + rewrites them.
      assetsInlineLimit: 0,
      emptyOutDir: true,
      rollupOptions: {
        output: {
          // Entry is inlined into dist/index.html by scripts/inline-build.mjs.
          // The lazy Three.js world (src/lib/world3d.js dynamic import) stays
          // as external chunks under dist/assets/ — never inlined.
          manualChunks(id) {
            if (id.includes('node_modules/three')) return 'three';
            return undefined;
          }
        }
      }
    }
  };
});
