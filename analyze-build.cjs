const fs = require('fs');
const html = fs.readFileSync('dist/index.html', 'utf8');

// Find all const variable assignments at the top of script 1
const scripts = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)];
const script1 = scripts[1][1];

// Find variable declarations like const kt="..." or const fn="..." etc.
const varDecls = [...script1.matchAll(/const (\w+)="([^"]+)"/g)];
varDecls.forEach(m => {
  console.log(m[1] + ':', m[2].length, 'chars');
});

// Check where decoder starts
const decIdx = script1.indexOf('let D;');
console.log('Decoder starts at:', decIdx);

// Everything before decoder is blob data + variable declarations
const preDecoder = script1.substring(0, decIdx);
console.log('Pre-decoder section:', Buffer.byteLength(preDecoder, 'utf8'), 'bytes');
const appCode = script1.substring(decIdx);
console.log('App code (decoder+):', Buffer.byteLength(appCode, 'utf8'), 'bytes');
