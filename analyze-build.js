const fs = require('fs');
const html = fs.readFileSync('dist/index.html', 'utf8');
const len = Buffer.byteLength(html, 'utf8');
console.log('Total bytes:', len);

// Find the content blob
const blobMatch = html.match(/const B="([^"]+)"/);
if (blobMatch) {
  console.log('Base85 blob length:', blobMatch[1].length);
}

// Find script sizes
const scripts = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)];
scripts.forEach((s, i) => {
  console.log('Script ' + i + ':', Buffer.byteLength(s[1], 'utf8'), 'bytes');
});
