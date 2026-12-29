/**
 * Page motion: scroll progress, the scroll-driven --explode custom property
 * for the CSS-3D exploded-stage fallback, and IntersectionObserver reveals.
 *
 * The WebGL scenes (scene.js, gl-core.js) were removed to recover byte
 * budget. The static SVG/CSS fallbacks already in index.html are now the
 * only exploded-stage rendering. --explode is still driven by scroll so the
 * CSS-3D layers separate/reassemble on the exploded section.
 */
import { isHomeRoute } from './routes.js';

const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)');

/** Write --scroll-progress. Returns cleanup. */
export function initScrollProgress() {
  const root = document.documentElement;
  const header = document.getElementById('site-header');
  const stage = document.querySelector('.hero-stage');
  const reduce = reduceMotion();
  let queued = false;
  let raf = 0;
  const update = () => {
    queued = false; raf = 0;
    const max = root.scrollHeight - window.innerHeight;
    const y = window.scrollY || 0;
    const progress = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
    root.style.setProperty('--scroll-progress', String(progress));
    root.style.setProperty('--page-scroll', progress.toFixed(4));
    window.dispatchEvent(new CustomEvent('repairiq:scroll-progress', { detail: progress }));
    header?.classList.toggle('is-scrolled', y > 8);
    if (stage) {
      // Scroll opens the CSS-3D hero device from a partly separated rest pose
      // to a full exploded view over the first 85% of the viewport height.
      const open = reduce.matches ? 0.9 : 0.45 + Math.min(1, y / Math.max(1, window.innerHeight * 0.85)) * 0.55;
      stage.style.setProperty('--display-open', open.toFixed(3));
    }
  };
  const onScroll = () => {
    if (queued) return;
    queued = true; raf = requestAnimationFrame(update);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  update();
  return () => {
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onScroll);
    if (raf) cancelAnimationFrame(raf);
  };
}

/** Scroll-driven --explode for the CSS-3D exploded stage. Initializes on
 *  first user intent so the initial load stays free of layout work. */
export function initScenes() {
  const reduce = reduceMotion();
  const section = document.getElementById('exploded');
  const INTENTS = ['pointerdown', 'pointermove', 'keydown', 'scroll', 'touchstart'];
  let listening = false;
  let disposed = false;
  let armed = false;
  let activated = false;
  let scrollQueued = false;
  let scrollRaf = 0;
  let lastExplode = null;

  const scrollValue = () => {
    if (reduce.matches) return 1;
    if (!section) return 0;
    const rect = section.getBoundingClientRect();
    const vh = window.innerHeight || 1;
    const start = vh * 0.9;
    const end = -rect.height * 0.35 + vh * 0.35;
    return Math.min(1, Math.max(0, (start - rect.top) / Math.max(1, start - end)));
  };

  const updateScroll = () => {
    scrollQueued = false; scrollRaf = 0;
    if (disposed || !isHomeRoute()) return;
    const value = Math.round(scrollValue() * 1000) / 1000;
    if (value === lastExplode) return;
    lastExplode = value;
    section?.style.setProperty('--explode', value.toFixed(3));
  };

  const onScroll = () => {
    if (scrollQueued) return;
    scrollQueued = true; scrollRaf = requestAnimationFrame(updateScroll);
  };

  const startScroll = () => {
    if (listening || disposed || reduce.matches || !isHomeRoute()) return;
    listening = true;
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    updateScroll();
  };

  const stopScroll = () => {
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onScroll);
    listening = false;
    if (scrollRaf) cancelAnimationFrame(scrollRaf);
    scrollRaf = 0; scrollQueued = false;
  };

  const teardown = () => {
    stopScroll();
  };

  const setup = () => {
    if (disposed || !isHomeRoute()) return;
    if (reduce.matches) {
      lastExplode = 1;
      section?.style.setProperty('--explode', '1');
    } else {
      startScroll();
    }
  };

  function disarm() {
    if (!armed) return;
    armed = false;
    INTENTS.forEach((type) => window.removeEventListener(type, activate));
  }

  function activate() {
    if (activated || disposed) return;
    activated = true;
    disarm();
    if (isHomeRoute()) setup();
  }

  function arm() {
    if (armed || activated || disposed) return;
    armed = true;
    INTENTS.forEach((type) => window.addEventListener(type, activate, { passive: true }));
  }

  const onHashChange = () => {
    if (isHomeRoute()) {
      if (activated) setup();
      else if (reduce.matches) section?.style.setProperty('--explode', '1');
    } else teardown();
  };

  const onReduceChange = () => {
    if (disposed) return;
    if (!activated) {
      if (reduce.matches) section?.style.setProperty('--explode', '1');
      else section?.style.removeProperty('--explode');
      return;
    }
    if (!isHomeRoute()) return;
    if (reduce.matches) {
      stopScroll(); lastExplode = 1;
      section?.style.setProperty('--explode', '1');
    } else {
      startScroll();
      updateScroll();
    }
  };

  window.addEventListener('hashchange', onHashChange);
  reduce.addEventListener('change', onReduceChange);
  if (reduce.matches) section?.style.setProperty('--explode', '1');
  arm();

  return () => {
    if (disposed) return;
    disposed = true;
    disarm();
    window.removeEventListener('hashchange', onHashChange);
    reduce.removeEventListener('change', onReduceChange);
    teardown();
  };
}

/* ---- Lazy scroll-driven 3D world (home route only) ----
   All gates must pass: home route + hero in view, >= 4 cores, WebGL2,
   fine pointer, no reduced motion, viewport >= 768. Any failure leaves the
   CSS-3D hero + parallax in place: no error, no fallback UI, no load. */
export function initWorldGate() {
  const reduce = reduceMotion();
  const hero = document.querySelector('.hero');
  if (!hero) return () => {};
  let dispose = null;
  let loading = false;
  let io = null;

  const webgl2 = () => {
    try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; }
  };

  // Disabled 2026-12-29: screenshot evidence (3 compositions tried) shows the
  // canvas device cannot match the CSS-3D plate (RoomEnvironment washout /
  // misaligned slabs). The CSS-3D hero is the settled visual; exploded-view
  // 3D on device pages is unaffected. Re-enable after a camera/material rework.
  const eligible = () => false && isHomeRoute() &&
    window.innerWidth >= 768 &&
    (navigator.hardwareConcurrency || 0) >= 4 &&
    window.matchMedia('(pointer: fine)').matches &&
    !reduce.matches;

  const load = () => {
    if (dispose || loading || !eligible() || !webgl2()) return;
    loading = true;
    document.documentElement.setAttribute('data-world', 'loading');
    import('./world3d.js')
      .then((mod) => { loading = false; if (!dispose && isHomeRoute()) dispose = mod.initWorld(); })
      .catch(() => { loading = false; document.documentElement.removeAttribute('data-world'); });
  };

  const unload = () => {
    if (dispose) { dispose(); dispose = null; }
    document.documentElement.removeAttribute('data-world');
  };

  if (typeof IntersectionObserver === 'function') {
    io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) load();
    }, { threshold: 0.05 });
    io.observe(hero);
  }

  const onHash = () => {
    if (!isHomeRoute()) { unload(); return; }
    // Returning home: reload if the hero is in view (the IO may not re-fire).
    if (!dispose && hero.getBoundingClientRect().top < window.innerHeight) load();
  };
  window.addEventListener('hashchange', onHash);
  const onReduce = () => { if (reduce.matches) unload(); };
  reduce.addEventListener('change', onReduce);
  window.addEventListener('pagehide', unload, { once: true });

  return () => {
    io?.disconnect();
    window.removeEventListener('hashchange', onHash);
    reduce.removeEventListener('change', onReduce);
    unload();
  };
}

/* Lazy interactive 3D exploded device view. Loads a device model behind the
   world3d gate (>=768px, >=4 cores, fine pointer, no reduced motion, WebGL2).
   Falls back to static CSS-3D if the gate fails. */
export function initExplodedViewGate() {
  const reduce = reduceMotion();
  const container = document.getElementById('ev-container');
  if (!container || !document.getElementById('exploded')) return () => {};
  let dispose = null;
  let armed = true;
  const eligible = () => window.innerWidth >= 768 && (navigator.hardwareConcurrency || 0) >= 4
    && window.matchMedia('(pointer: fine)').matches && !reduce.matches
    && (() => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } })();

  const load = () => {
    if (dispose || !eligible()) return;
    container.setAttribute('aria-hidden', 'false');
    import('./exploded-view.js').then((ev) => {
      if (!eligible()) return;
      dispose = ev.initExplodedView('ev-container', 'apple-iphone-13');
    }).catch(() => { container.setAttribute('aria-hidden', 'true'); });
  };

  const unload = () => { if (dispose) { dispose(); dispose = null; } container.setAttribute('aria-hidden', 'true'); };

  const onHash = () => { if (!isHomeRoute()) unload(); };
  window.addEventListener('hashchange', onHash);
  reduce.addEventListener('change', () => { if (reduce.matches) unload(); });
  window.addEventListener('pagehide', unload, { once: true });

  const INTENTS = ['pointerdown', 'pointermove', 'keydown', 'scroll', 'touchstart'];
  INTENTS.forEach((type) => window.addEventListener(type, function activate() {
    if (!armed) return;
    armed = false;
    INTENTS.forEach((t) => window.removeEventListener(t, activate));
    if (isHomeRoute() && eligible()) load();
  }, { passive: true }));

  return () => {
    INTENTS.forEach((type) => window.removeEventListener(type, activate));
    window.removeEventListener('hashchange', onHash);
    reduce.removeEventListener('change', () => { if (reduce.matches) unload(); });
    unload();
  };
}

/* Reveal observers are page-global because routes render new guide nodes. */
let revealObserver = null;
const revealTargets = new Set();

export function refreshReveals(root = document) {
  revealTargets.forEach((node) => {
    if (!node.isConnected) { revealObserver?.unobserve(node); revealTargets.delete(node); }
  });
  const nodes = Array.from(root.querySelectorAll('[data-reveal]:not(.is-visible)'))
    .filter((node) => !node.dataset.revealObserved);
  if (!nodes.length) return;
  const reduce = reduceMotion();
  if (reduce.matches || typeof IntersectionObserver !== 'function') {
    nodes.forEach((node) => { node.dataset.revealObserved = '1'; node.classList.add('is-visible'); });
    return;
  }
  if (!revealObserver) {
    revealObserver = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      revealObserver?.unobserve(entry.target);
      revealTargets.delete(entry.target);
    }), { rootMargin: '0px 0px -6% 0px', threshold: 0.12 });
  }
  document.documentElement.classList.add('reveal-ready');
  const groups = new Map();
  nodes.forEach((node) => {
    const parent = node.parentElement;
    const index = groups.get(parent) ?? 0;
    node.style.setProperty('--reveal-delay', `${Math.min(index * 70, 280)}ms`);
    groups.set(parent, index + 1);
    node.dataset.revealObserved = '1';
    revealTargets.add(node); revealObserver.observe(node);
  });
}

function onReduceChange(event) {
  if (event.matches) {
    revealObserver?.disconnect(); revealObserver = null; revealTargets.clear();
    document.querySelectorAll('[data-reveal]').forEach((node) => node.classList.add('is-visible'));
  } else refreshReveals(document);
}

export function initReveal() {
  const reduce = reduceMotion();
  reduce.addEventListener('change', onReduceChange);
  refreshReveals(document);
  return () => {
    reduce.removeEventListener('change', onReduceChange);
    revealObserver?.disconnect(); revealObserver = null; revealTargets.clear();
  };
}
