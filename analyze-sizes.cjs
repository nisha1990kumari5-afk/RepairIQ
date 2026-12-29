const fs = require('fs');
const { DEVICES } = require('./src/data/catalog-data.js');
const { GUIDES } = require('./src/data/guides-data.js');
const { DIAGNOSTICS } = require('./src/data/diagnostics-data.js');

const catalogJson = JSON.stringify(DEVICES);
const guidesJson = JSON.stringify(GUIDES);
const diagnosticsJson = JSON.stringify(DIAGNOSTICS);

console.log('Catalogue JSON:', Buffer.byteLength(catalogJson, 'utf8'), 'bytes');
console.log('Guides JSON:', Buffer.byteLength(guidesJson, 'utf8'), 'bytes');
console.log('Diagnostics JSON:', Buffer.byteLength(diagnosticsJson, 'utf8'), 'bytes');
console.log('Total content JSON:', Buffer.byteLength(catalogJson + guidesJson + diagnosticsJson, 'utf8'), 'bytes');

const zlib = require('zlib');
const catalogGz = zlib.gzipSync(catalogJson, { level: 9 });
const guidesGz = zlib.gzipSync(guidesJson, { level: 9 });
const diagnosticsGz = zlib.gzipSync(diagnosticsJson, { level: 9 });
console.log('Catalogue gzip:', catalogGz.length, 'bytes');
console.log('Guides gzip:', guidesGz.length, 'bytes');
console.log('Diagnostics gzip:', diagnosticsGz.length, 'bytes');
console.log('Combined gzip:', (catalogGz.length + guidesGz.length + diagnosticsGz.length), 'bytes');

// Base85 encoding size (rough estimate: 4 bytes → 5 chars)
const b85Size = (n) => Math.ceil(n / 4) * 5;
console.log('Catalogue base85 (est):', b85Size(catalogGz.length), 'chars');
console.log('Guides base85 (est):', b85Size(guidesGz.length), 'chars');
console.log('Diagnostics base85 (est):', b85Size(diagnosticsGz.length), 'chars');
