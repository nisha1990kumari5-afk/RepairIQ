/**
 * RepairIQ entry point — load styles in cascade order,
 * then wire motion and UI once the DOM is ready.
 */
// Styles are bundled by Vite from these imports; the build step splits them
// into critical (blocking) and deferred (media="print") at the phase marker.
import './styles/tokens.css';
import './styles/base.css';
import './styles/layout.css';
import './styles/hero.css';
import './styles/components.css';
import './styles/exploded.css';
import './styles/cards.css';
import './styles/guide.css';
import './styles/motion.css';
import './styles/scene.css';
import './styles/interactions.css';

import { initStory } from './lib/exploded-view-trigger.js';
import { initStudio } from './lib/studio.js';
import { initUI } from './lib/ui.js';
import { initScrollProgress, initReveal, initWorldGate } from './lib/motion.js';
import { initMicro } from './lib/micro.js';
import { initRouter } from './lib/router.js';

let booted = false;

function boot() {
  if (booted) return;
  booted = true;
  const track = (init, message) => {
    try {
      init();
    } catch (err) {
      console.error(message, err);
    }
  };
  track(initUI, 'RepairIQ: UI initialization failed');
  // Isolated so one failure cannot leave content stuck invisible.
  track(initReveal, 'RepairIQ: reveal initialization failed');
  track(initScrollProgress, 'RepairIQ: scroll progress initialization failed');
  track(initStudio, 'RepairIQ: shortcuts failed');
  track(initStory, 'RepairIQ: 3D scene initialization failed');
  track(initWorldGate, 'RepairIQ: world initialization failed');
  track(initMicro, 'RepairIQ: micro-interaction initialization failed');
  track(initRouter, 'RepairIQ: router initialization failed');
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
  boot();
}
