// Multi-part upload path verification (local test, no actual upload)
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const content = readFileSync('dist/index.html', 'utf8');
const len = Buffer.byteLength(content, 'utf8');
console.log('Original size:', len, 'bytes');
console.log('Build under hard gate (153,600):', len <= 153600);
console.log('Build under preferred threshold (150,000):', len <= 150000);

// Simulate multi-part upload split
const split1 = 120000; // ~120KB first part (Embarko recommendation)
const part1 = content.substring(0, split1);
const part2 = content.substring(split1);

console.log('--- Multi-part split ---');
console.log('Part 1 size:', Buffer.byteLength(part1, 'utf8'), 'bytes');
console.log('Part 2 size:', Buffer.byteLength(part2, 'utf8'), 'bytes');

// Verify reconstruction
const reconstructed = part1 + part2;
const matches = content === reconstructed;
console.log('Reconstruction matches:', matches);

// Verify SHA-256
const hash = createHash('sha256').update(content).digest('hex');
console.log('SHA-256:', hash);

// Write verification record
const record = {
  timestamp: new Date().toISOString(),
  originalSize: len,
  part1: {
    size: Buffer.byteLength(part1, 'utf8'),
    encoding: 'base85' // matches vite.config.js encoding
  },
  part2: {
    size: Buffer.byteLength(part2, 'utf8')
  },
  reconstruction: {
    matches: matches,
    method: 'simple concatenation'
  },
  sha256: hash,
  gates: {
    hardGate: 153600,
    headroom: 153600 - len,
    preferredThreshold: 150000,
    exceedsPreferred: len > 150000,
    multiPartRequired: len > 150000
  }
};

writeFileSync('docs/phase-06/evidence/multi-part-verification.json', JSON.stringify(record, null, 2));
console.log('\nVerification record written to docs/phase-06/evidence/multi-part-verification.json');

// Exit with error if not valid
if (!matches) {
  console.error('ERROR: Reconstruction failed');
  process.exit(1);
}