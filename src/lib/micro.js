/**
 * Micro-interaction layer (vanilla, zero dependencies).
 * Ripples, magnetic primary CTAs, and the "/" search shortcut.
 * Every effect is opt-in by selector and disabled for touch-first devices
 * or reduced motion where applicable.
 */

const FINE = window.matchMedia('(hover: hover) and (pointer: fine)');
const REDUCE = window.matchMedia('(prefers-reduced-motion: reduce)');
const MAGNETIC = '.btn-magnetic, .guide-nav .btn-primary';
const RIPPLE = '.btn, .tab, .icon-btn, .search-submit, .search-clear, .suggestion, .diag-opt';

function initRipple() {
  document.addEventListener('pointerdown', (event) => {
    if (REDUCE.matches || (event.pointerType === 'mouse' && event.button !== 0)) return;
    const host = event.target.closest?.(RIPPLE);
    if (!host || host.disabled || host.getAttribute('aria-disabled') === 'true') return;
    const rect = host.getBoundingClientRect();
    const size = Math.ceil(Math.max(rect.width, rect.height) * 2.2);
    const drop = document.createElement('span');
    drop.className = 'ripple';
    drop.style.width = `${size}px`;
    drop.style.height = `${size}px`;
    drop.style.left = `${event.clientX - rect.left}px`;
    drop.style.top = `${event.clientY - rect.top}px`;
    drop.addEventListener('animationend', () => drop.remove(), { once: true });
    host.append(drop);
    // Safety net if animationend never fires (e.g. display switched mid-press).
    setTimeout(() => drop.remove(), 900);
  }, { passive: true });
}

function initMagnetic() {
  if (!FINE.matches) return;
  let active = null;
  let raf = 0;
  let last = null;

  const apply = () => {
    raf = 0;
    if (!active || !last) return;
    if (REDUCE.matches) { active.style.removeProperty('--mx'); active.style.removeProperty('--my'); return; }
    const rect = last.rect;
    const pull = 5;
    const x = ((last.x - rect.left) / rect.width - 0.5) * pull * 2;
    const y = ((last.y - rect.top) / rect.height - 0.5) * pull * 2;
    active.style.setProperty('--mx', `${x.toFixed(2)}px`);
    active.style.setProperty('--my', `${y.toFixed(2)}px`);
  };

  document.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    const host = event.target.closest?.(MAGNETIC);
    if (host !== active) {
      if (active) { active.style.removeProperty('--mx'); active.style.removeProperty('--my'); }
      active = host || null;
      last = null;
    }
    if (!active) return;
    last = { x: event.clientX, y: event.clientY, rect: active.getBoundingClientRect() };
    if (!raf) raf = requestAnimationFrame(apply);
  }, { passive: true });

  document.addEventListener('pointerout', (event) => {
    if (!active || event.pointerType !== 'mouse') return;
    const to = event.relatedTarget;
    if (to && active.contains(to)) return;
    active.style.removeProperty('--mx');
    active.style.removeProperty('--my');
    active = null;
    last = null;
  }, { passive: true });

  // Live reduced-motion toggle clears any lingering pull.
  REDUCE.addEventListener('change', () => {
    if (!active) return;
    active.style.removeProperty('--mx');
    active.style.removeProperty('--my');
  });
}

function initOrbit() {
  const stage = document.querySelector('.hero-stage');
  if (!stage || !FINE.matches) return;
  let raf = 0;
  let x = 0, y = 0;
  const apply = () => {
    raf = 0;
    if (REDUCE.matches) { stage.style.removeProperty('--orbit-x'); stage.style.removeProperty('--orbit-y'); return; }
    stage.style.setProperty('--orbit-x', `${x.toFixed(2)}deg`);
    stage.style.setProperty('--orbit-y', `${y.toFixed(2)}deg`);
  };
  const reset = () => { x = 0; y = 0; if (!raf) raf = requestAnimationFrame(apply); };
  stage.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    const rect = stage.getBoundingClientRect();
    const nx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
    x = Math.max(-12, Math.min(12, nx * 12));
    y = Math.max(-8, Math.min(8, ny * -8));
    if (!raf) raf = requestAnimationFrame(apply);
  }, { passive: true });
  stage.addEventListener('pointerleave', reset, { passive: true });
  stage.addEventListener('pointercancel', reset, { passive: true });
  window.addEventListener('pointerup', reset, { passive: true });
  window.addEventListener('hashchange', reset, { passive: true });
  REDUCE.addEventListener('change', () => {
    if (!REDUCE.matches) return;
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    x = 0; y = 0;
    stage.style.removeProperty('--orbit-x');
    stage.style.removeProperty('--orbit-y');
  });
}

export function initMicro() {
  initRipple();
  initMagnetic();
  initOrbit();
}
