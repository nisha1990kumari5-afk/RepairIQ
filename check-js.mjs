import { readFileSync } from 'fs';
const content = readFileSync('dist/assets/index-DCCmkyDh.js', 'utf-8');
console.log('export const GUIDES:', content.includes('export const GUIDES'));
console.log('CONTENT.g:', content.includes('CONTENT.g'));
console.log('virtual:repairiq-content:', content.includes('virtual:repairiq-content'));
console.log('import { CONTENT }:', content.includes('import { CONTENT }'));
console.log('CONTENT=D:', content.includes('CONTENT=D'));
console.log('p-iphone13-port:', content.includes('p-iphone13-port'));
console.log('p-xps13-ssd:', content.includes('p-xps13-ssd'));
// Check what imports exist
const importMatches = [...content.matchAll(/import\s*\{[^}]*\}\s*from\s*['"][^'"]*['"]/g)];
console.log('\nAll imports:');
importMatches.forEach(m => console.log('  ', m[0].substring(0, 120)));
// Find GUIDES usage
const guidesMatches = [...content.matchAll(/GUIDES/g)];
console.log('\nGUIDES occurrences:', guidesMatches.length);
