import { readFileSync } from 'fs';
const content = readFileSync('dist/assets/index-DCCmkyDh.js', 'utf-8');
// Check for base85 characters (the blob starts with B85 alphabet chars)
const b85Chars = '!#$%()*+,-./0123456789:;=?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[]^_`abcdefghijklmnopqrstuvwxyz{';
// Look for long strings of b85 chars
const longStrings = content.match(/[!#$%()*+,\-.\/0-9:;=?@A-Z\[\]\^_`a-z{]{100,}/g);
if (longStrings) {
  console.log('Long b85-like strings found:', longStrings.length);
  longStrings.forEach((s, i) => console.log(`  ${i}: ${s.length} chars, starts: ${s.substring(0, 50)}`));
} else {
  console.log('No long b85 strings found');
}
// Check for DecompressionStream context
const idx = content.indexOf('DecompressionStream');
console.log('\nDecompressionStream context:');
console.log(content.substring(Math.max(0, idx-300), idx+300));
// Check for 'CONTENT' anywhere
const contentIdx = content.indexOf('CONTENT');
console.log('\nCONTENT at:', contentIdx);
if (contentIdx >= 0) {
  console.log(content.substring(Math.max(0, contentIdx-100), contentIdx+100));
}
// Check file size
console.log('\nJS file size:', content.length, 'bytes');
