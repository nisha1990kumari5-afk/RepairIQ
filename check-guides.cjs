const fs = require('fs');
const content = fs.readFileSync('src/data/guides-data.js', 'utf8');

// Count steps occurrences
const stepsCount = (content.match(/steps/g) || []).length;
console.log('"steps" occurrences:', stepsCount);

// Count guide entries
const guideStarts = content.match(/"p-[a-z0-9-]+":\{/g) || [];
console.log('Guide entries:', guideStarts.length);
guideStarts.forEach(g => console.log('  ' + g));

// Check which guides have illustration fields
const illustrationCount = (content.match(/illustration/g) || []).length;
console.log('"illustration" occurrences:', illustrationCount);

// Check which guides have status field
const statusCount = (content.match(/PENDING_VERIFICATION/g) || []).length;
console.log('PENDING_VERIFICATION count:', statusCount);
