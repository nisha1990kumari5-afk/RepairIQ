import { readFileSync } from 'fs';
const content = readFileSync('dist/assets/index-DCCmkyDh.js', 'utf-8');
// Search for various guide-related terms
const terms = ['getGuide', 'GUIDES', 'guide-', 'problemId', 'guideHash', 'renderGuide', 'guide-view', 'guide-section', 'guide-step', 'illustration', 'safetyWarnings', 'stopConditions', 'expectedResult', 'sources', 'diagnostic', 'DIAGNOSTICS', 'stepDiagnostic'];
terms.forEach(t => {
  const count = (content.match(new RegExp(t, 'g')) || []).length;
  if (count > 0) console.log(t + ':', count, 'occurrences');
});
console.log('\nTotal JS size:', content.length, 'bytes');

// Look for 'Ne.' usage (the decompressed content)
const neMatches = [...content.matchAll(/Ne\.\w/g)];
console.log('\nNe.* accesses:', neMatches.map(m => m[0]));

// Look for 'te.' (catalogue)
const teMatches = [...content.matchAll(/te\.\w/g)];
console.log('te.* accesses:', teMatches.map(m => m[0]));
