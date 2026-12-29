const fs = require('fs');
const html = fs.readFileSync('dist/index.html', 'utf8');
// Extract all class names from HTML
const classMatches = [...html.matchAll(/class="([^"]+)"/g)];
const htmlClasses = new Set();
classMatches.forEach(m => {
  m[1].split(/\s+/).forEach(c => htmlClasses.add(c));
});
console.log('HTML class names (' + htmlClasses.size + '):');
console.log([...htmlClasses].sort().join('\n'));

// Extract all CSS class selectors from the inline style tag
const styleMatch = html.match(/<style>([\s\S]*?)<\/style>/);
if (styleMatch) {
  const css = styleMatch[1];
  const cssSelectors = [...css.matchAll(/([.#][\w-]+)/g)];
  const cssClasses = new Set();
  cssSelectors.forEach(m => cssClasses.add(m[1]));
  console.log('\nCSS class selectors (' + cssClasses.size + '):');
  console.log([...cssClasses].sort().join('\n'));
  
  // Find CSS classes not used in HTML
  const unused = [...cssClasses].filter(c => !htmlClasses.has(c.slice(1)));
  console.log('\nUnused CSS selectors (' + unused.length + '):');
  console.log(unused.join('\n'));
}
