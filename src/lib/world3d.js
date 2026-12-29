/**
 * Scroll-driven 3D world (home route only) — the only module that imports
 * three. Lazy-loaded via dynamic import from motion.js behind a full gate:
 * home + hero-in-view, >= 4 cores, WebGL2, fine pointer, no reduced motion,
 * width >= 768. Renders a scroll-driven camera path over a procedural
 * product study (screen / board / battery / frame layers + ground grid).
 * No HDRI files (RoomEnvironment via PMREM), no postprocessing, no shadows.
 * Native scroll stays authoritative; rendering pauses offscreen/hidden;
 * full dispose on route change away from home or pagehide.
 */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const LAYER_COLORS = {
  screen: 0x2a302b,
  board: 0x26463e,
  battery: 0xd8643f,
  frame: 0x7f877e
};

// Camera keyframes across home sections (t = --page-scroll 0..1).
const KEYFRAMES = [
  { t: 0.0, pos: [0, 2.2, 12.5], look: [0, 0.6, 0], spread: 0.45 },
  { t: 0.3, pos: [3.2, 1.6, 6.0], look: [0, 0.4, 0], spread: 1.0 },
  { t: 0.55, pos: [-3.4, 2.4, 5.2], look: [0, 0.2, 0], spread: 0.7 },
  { t: 0.8, pos: [-1.2, 3.4, 4.4], look: [0, 0, 0], spread: 0.35 },
  { t: 1.0, pos: [0, 4.2, 8.0], look: [0, 0, 0], spread: 0.15 }
];

const easeOutQuart = (x) => 1 - Math.pow(1 - x, 4);

function sampleKeys(t) {
  const k = KEYFRAMES;
  let i = 0;
  while (i < k.length - 2 && t > k[i + 1].t) i++;
  const a = k[i];
  const b = k[i + 1];
  const span = Math.max(1e-6, b.t - a.t);
  const f = Math.min(1, Math.max(0, (t - a.t) / span));
  const e = easeOutQuart(f);
  const mix = (u, v) => u + (v - u) * e;
  return {
    pos: [mix(a.pos[0], b.pos[0]), mix(a.pos[1], b.pos[1]), mix(a.pos[2], b.pos[2])],
    look: [mix(a.look[0], b.look[0]), mix(a.look[1], b.look[1]), mix(a.look[2], b.look[2])],
    spread: mix(a.spread, b.spread)
  };
}

export function initWorld() {
  if (document.getElementById('world-canvas')) return () => {};

  const layerEl = document.createElement('div');
  layerEl.id = 'world-layer';
  layerEl.setAttribute('aria-hidden', 'true');
  const canvas = document.createElement('canvas');
  canvas.id = 'world-canvas';
  layerEl.append(canvas);
  document.body.prepend(layerEl);

  // The fixed layer excludes the classic scrollbar, so size the buffer to
  // the layer (not innerWidth) to keep CSS pixels and aspect undistorted.
  const viewW = () => layerEl.clientWidth || window.innerWidth;
  const viewH = () => layerEl.clientHeight || window.innerHeight;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas, antialias: true, alpha: true, powerPreference: 'low-power'
    });
  } catch {
    layerEl.remove();
    return () => {};
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(viewW(), viewH(), false);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new RoomEnvironment();
  const envTex = pmrem.fromScene(envScene, 0.04).texture;
  scene.environment = envTex;

  const camera = new THREE.PerspectiveCamera(42, viewW() / Math.max(1, viewH()), 0.1, 60);

  // Lighting matches the CSS rig: key amber, fill sage, rim burnt copper.
  const key = new THREE.DirectionalLight(0xffd9a0, 2.6); key.position.set(4, 6, 5);
  const fill = new THREE.DirectionalLight(0xa8c3b0, 1.1); fill.position.set(-5, 3, 4);
  const rim = new THREE.DirectionalLight(0xc46a3a, 1.6); rim.position.set(-2, 4, -6);
  scene.add(key, fill, rim);

  const root = new THREE.Group();
  scene.add(root);
  const layers = [];
  const geos = [];
  const mats = [];

  const makeLayer = (name, w, h, z, color) => {
    const geo = new THREE.BoxGeometry(w, h, 0.06);
    const mat = new THREE.MeshStandardMaterial({
      color, roughness: 0.55, metalness: 0.15, envMapIntensity: 0.9
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(0, 0, z);
    mesh.userData.baseZ = z;
    root.add(mesh);
    layers.push(mesh);
    geos.push(geo); mats.push(mat);
    return mesh;
  };

  makeLayer('screen', 2.6, 5.2, 0.6, LAYER_COLORS.screen);
  makeLayer('board', 2.2, 3.4, 0.2, LAYER_COLORS.board);
  makeLayer('battery', 2.3, 3.0, -0.2, LAYER_COLORS.battery);
  makeLayer('frame', 2.8, 5.4, -0.6, LAYER_COLORS.frame);

  // Ground reference grid, faint, never over content (alpha canvas).
  const grid = new THREE.GridHelper(30, 40, 0x7f877e, 0x2a302b);
  grid.position.y = -2.6;
  grid.material.transparent = true;
  grid.material.opacity = 0.07;
  scene.add(grid);

  // Root yaw follows pointer near hero only (clamped), reset off-hero.
  let yawTarget = 0, pitchTarget = 0;
  const onPointer = (event) => {
    if (window.scrollY > window.innerHeight * 0.9) { yawTarget = 0; pitchTarget = 0; return; }
    yawTarget = ((event.clientX / Math.max(1, viewW())) - 0.5) * 0.42;
    pitchTarget = ((event.clientY / Math.max(1, viewH())) - 0.5) * -0.28;
  };
  window.addEventListener('pointermove', onPointer, { passive: true });

  const resize = () => {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(viewW(), viewH(), false);
    camera.aspect = viewW() / Math.max(1, viewH());
    camera.updateProjectionMatrix();
    clipToHero();
    kick();
  };
  window.addEventListener('resize', resize);

  const getProgress = () => {
    const v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--page-scroll'));
    return Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0;
  };

  let raf = 0;
  let running = false;
  let currentT = -1;
  let currentYaw = 0, currentPitch = 0;
  let disposed = false;
  let heroVisible = true;
  let heroIO = null;

  const hero = document.querySelector('.hero');
  if (hero && typeof IntersectionObserver === 'function') {
    heroIO = new IntersectionObserver((entries) => {
      heroVisible = entries[0]?.isIntersecting ?? true;
      // Hide the frozen frame past the hero so meshes never leak over later sections.
      layerEl.style.visibility = heroVisible ? '' : 'hidden';
      if (heroVisible) start();
    }, { threshold: 0.05 });
    heroIO.observe(hero);
  }

  const frame = () => {
    raf = 0;
    if (disposed) return;
    const t = getProgress();
    const k = sampleKeys(t);
    currentYaw += (yawTarget - currentYaw) * 0.08;
    currentPitch += (pitchTarget - currentPitch) * 0.08;
    camera.position.set(k.pos[0], k.pos[1], k.pos[2]);
    camera.lookAt(k.look[0], k.look[1], k.look[2]);
    camera.rotation.y += currentYaw;
    camera.rotation.x += currentPitch;
    root.rotation.y = currentYaw * 0.5 + t * 0.9;
    // At t=0 the device sits right-of-center behind the hero stage card;
    // it drifts to center over the hero-exit scroll range (t≈0.2), which is
    // the only range where the layer is visible (heroIO hides it after).
    root.position.x = 1.6 * (1 - Math.min(1, t * 5));
    const spread = k.spread;
    for (const mesh of layers) {
      const base = mesh.userData.baseZ;
      const dir = Math.sign(base) || 1;
      mesh.position.z = base + dir * spread * Math.abs(base) * 2.2;
    }
    grid.rotation.y = t * Math.PI * 0.4;
    renderer.render(scene, camera);
    currentT = t;
    if (Math.abs(yawTarget - currentYaw) > 0.002 || Math.abs(pitchTarget - currentPitch) > 0.002) {
      raf = requestAnimationFrame(frame);
    } else {
      running = false;
    }
  };

  const kick = () => {
    if (disposed || running || document.hidden || !heroVisible) return;
    running = true;
    raf = requestAnimationFrame(frame);
  };

  // Single shared scroll driver: motion.js sets --page-scroll and dispatches
  // repairiq:scroll-progress; no second scroll listener is added here.
  // Clip the fixed canvas to the hero's on-screen rect: meshes must never
  // project below the hero onto transparent sections (grey-slab leak).
  const clipToHero = () => {
    if (!hero) return;
    const vh = Math.max(1, viewH());
    const bottom = Math.max(0, Math.min(vh, hero.getBoundingClientRect().bottom));
    layerEl.style.clipPath = `inset(0 0 ${Math.round(vh - bottom)}px 0)`;
  };
  clipToHero();

  const onScrollProgress = () => { clipToHero(); kick(); };
  const onKickMove = () => kick();
  const onVisibility = () => { if (!document.hidden) kick(); };
  window.addEventListener('repairiq:scroll-progress', onScrollProgress, { passive: true });
  window.addEventListener('pointermove', onKickMove, { passive: true });
  document.addEventListener('visibilitychange', onVisibility);

  const start = () => kick();

  const dispose = () => {
    if (disposed) return;
    disposed = true;
    if (raf) cancelAnimationFrame(raf);
    window.removeEventListener('pointermove', onPointer);
    window.removeEventListener('pointermove', onKickMove);
    window.removeEventListener('repairiq:scroll-progress', onScrollProgress);
    window.removeEventListener('resize', resize);
    document.removeEventListener('visibilitychange', onVisibility);
    heroIO?.disconnect();
    envTex.dispose();
    pmrem.dispose();
    envScene.traverse?.((n) => {
      n.geometry?.dispose?.();
      const list = Array.isArray(n.material) ? n.material : n.material ? [n.material] : [];
      for (const m of list) m.dispose?.();
    });
    for (const g of geos) g.dispose();
    for (const m of mats) m.dispose();
    grid.geometry.dispose();
    (Array.isArray(grid.material) ? grid.material : [grid.material]).forEach((m) => m.dispose());
    renderer.dispose();
    renderer.forceContextLoss?.();
    layerEl.remove();
    hero?.classList.remove('world-live');
    document.documentElement.removeAttribute('data-world');
  };

  window.addEventListener('pagehide', dispose, { once: true });

  // A lost context must hand back to the CSS-3D hero, not leave a frozen
  // canvas over a device layer that [data-world="ready"] hides (blank stage).
  // Dispose clears data-world and the canvas, so the CSS-3D stage returns.
  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    dispose();
  }, false);

  // First frame: then hand off CSS-3D hero -> canvas via [data-world].
  frame();
  document.documentElement.setAttribute('data-world', 'ready');
  layerEl.classList.add('is-live');
  hero?.classList.add('world-live');

  return dispose;
}
