const fs = require('fs');
const content = fs.readFileSync('src/data/guides-data.js', 'utf8');

// Find each guide entry by searching for its ID
const guideIds = ['p-iphone13-port', 'p-galaxys23-port', 'p-pixel7-port', 'p-mba-m1-battery', 'p-airpods2-charge', 'p-airpods2-pads', 'p-xm5-charge', 'p-qc45-charge', 'p-iphone13-battery', 'p-xps13-ssd'];

for (const id of guideIds) {
  const idx = content.indexOf('"' + id + '":');
  if (idx >= 0) {
    // Find the end of this entry (next "p-" at same indentation or closing })
    const entryStart = idx;
    const afterId = content.substring(idx + id.length + 3); // skip ": "
    // Find the end: look for }\n  " or }\n};
    let entryEnd = afterId.indexOf('}\n  "');
    if (entryEnd < 0) entryEnd = afterId.indexOf('}\n}');
    if (entryEnd < 0) entryEnd = afterId.length;
    const entry = afterId.substring(0, entryEnd + 1);
    
    const hasSteps = entry.includes('"steps"');
    const hasIllustration = entry.includes('illustration');
    const hasSafetyWarnings = entry.includes('safetyWarnings');
    const hasStopConditions = entry.includes('stopConditions');
    const hasExpectedResult = entry.includes('expectedResult');
    
    console.log(id + ': length=' + entry.length + ' bytes');
    console.log('  steps:', hasSteps, '| illustration:', hasIllustration, '| safetyWarnings:', hasSafetyWarnings);
    console.log('  stopConditions:', hasStopConditions, '| expectedResult:', hasExpectedResult);
  } else {
    console.log(id + ': NOT FOUND');
  }
}
