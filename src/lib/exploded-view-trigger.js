/**
 * Lazy trigger for the interactive exploded device view.
 * Loads exploded-view.js on first user interaction with the exploded section.
 * Keeps the entry bundle small by deferring all 3D code until needed.
 */
document.getElementById('ev-container')?.addEventListener('click', () => {
  import('./exploded-view.js').then((m) => {
    m.initExplodedView('ev-container', 'apple-iphone-13');
  });
});
