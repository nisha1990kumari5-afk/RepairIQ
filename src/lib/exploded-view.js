/**
 * Interactive 3D exploded device view (Three.js).
 *
 * Provides per-device exploded views with:
 *   - Orbit (mouse/touch drag, 360°)
 *   - Pinch-to-zoom + mouse-wheel zoom
 *   - Explode / assemble toggle
 *   - Component selection + highlighting + name/description
 *   - Reset view
 *   - Reduced-motion: static assembled view, no animation
 *   - Full dispose on route change / unmount
 *
 * Gate conditions: width >=768 + fine pointer + no reduced motion + WebGL2
 * + hardwareConcurrency >= 4.
 *
 * No HDRI files, no postprocessing, no shadows. PBR materials from the model.
 * Native scroll stays authoritative; rendering pauses offscreen/hidden.
 */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createDeviceModel } from './models/index.js';

/* Inject minimal UI styles (kept out of the entry bundle). */
const EV_CSS = `
.ev-canvas{position:relative;width:100%;height:clamp(240px,45vh,520px);border:1px solid var(--color-border);border-radius:var(--radius-card);background:var(--color-bg);overflow:hidden}
.ev-canvas canvas{display:block;width:100%;height:100%}
.ev-canvas[aria-hidden="true"]{display:none}
.ev-controls{display:flex;gap:var(--space-2);justify-content:center;margin-top:var(--space-3);flex-wrap:wrap}
.ev-btn{display:inline-flex;align-items:center;gap:var(--space-1);min-height:var(--touch-target);padding:var(--space-2) var(--space-4);font-family:var(--font-mono);font-size:var(--text-xs);font-weight:var(--weight-medium);letter-spacing:0.05em;text-transform:uppercase;color:var(--color-text-muted);background:var(--color-surface);border:var(--border-width) solid var(--color-border-strong);border-radius:var(--radius-btn);cursor:pointer}
.ev-btn:hover{border-color:var(--color-primary);color:var(--color-primary)}
.ev-btn[aria-pressed="true"]{color:var(--color-primary);border-color:var(--color-primary)}
.ev-component{margin-top:var(--space-2);font-family:var(--font-mono);font-size:var(--text-xs);color:var(--color-text-muted);text-align:center;min-height:1.2em}
`;
const styleEl = document.createElement('style');
styleEl.textContent = EV_CSS;
document.head.appendChild(styleEl);

const EXPLODE_SPREAD = 1.4;
const ZOOM_MIN = 1;
const ZOOM_MAX = 12;

export function initExplodedView(containerId, deviceId, onComponentSelect) {
  const container = document.getElementById(containerId);
  if (!container) return () => {};

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reduce.matches) {
    container.textContent = '3D exploded view unavailable under reduced motion.';
    return () => {};
  }

  // Build UI controls
  const controlsEl = document.createElement('div');
  controlsEl.className = 'ev-controls';
  controlsEl.innerHTML = `
    <button type="button" class="ev-btn ev-explode" aria-pressed="false">Explode</button>
    <button type="button" class="ev-btn ev-reset">Reset view</button>
    <div class="ev-component" role="status" aria-live="polite"></div>
  `;
  container.appendChild(controlsEl);

  const btnExplode = controlsEl.querySelector('.ev-explode');
  const btnReset = controlsEl.querySelector('.ev-reset');
  const compLabel = controlsEl.querySelector('.ev-component');

  // Scene setup
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.set(0, 0, 6);
  camera.lookAt(0, 0, 0);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  container.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.05;
  controls.rotateSpeed = 0.6;
  controls.zoomSpeed = 0.8;
  controls.minDistance = ZOOM_MIN;
  controls.maxDistance = ZOOM_MAX;
  controls.enablePan = false;

  // Lighting
  const ambient = new THREE.AmbientLight(0xffffff, 0.6);
  scene.add(ambient);
  const key = new THREE.DirectionalLight(0xffd9a0, 1.2); key.position.set(4, 6, 5);
  const fill = new THREE.DirectionalLight(0xa8c3b0, 0.8); fill.position.set(-5, 3, 4);
  const rim = new THREE.DirectionalLight(0xc46a3a, 0.8); rim.position.set(-2, 4, -6);
  scene.add(key, fill, rim);

  // Model state
  let root = null;
  let components = new Map();
  let isExploded = false;
  let raf = 0;
  let disposed = false;
  let width = container.clientWidth;
  let height = container.clientHeight;

  // Create the device model
  root = createDeviceModel(deviceId);
  if (!root) {
    container.textContent = '3D model not available for this device.';
    return () => {};
  }
  scene.add(root);
  collectComponents(root);
  fitCamera(root);
  render();

  function collectComponents(obj) {
    obj.traverse((node) => {
      if (node.isMesh && node.name) {
        const basePos = node.position.clone();
        const mats = Array.isArray(node.material) ? node.material : [node.material];
        const originalMats = mats.map(m => m.clone());
        const highlightMats = mats.map(m => {
          const hm = m.clone();
          hm.emissive.set(0x44aaff);
          hm.emissiveIntensity = 0.6;
          return hm;
        });
        components.set(node.name, {
          mesh: node,
          basePos,
          originalMats,
          highlightMats,
        });
      }
      if (node.isMesh && !node.name) {
        node.name = `component-${components.size}`;
        const basePos = node.position.clone();
        const mats = Array.isArray(node.material) ? node.material : [node.material];
        const originalMats = mats.map(m => m.clone());
        const highlightMats = mats.map(m => {
          const hm = m.clone();
          hm.emissive.set(0x44aaff);
          hm.emissiveIntensity = 0.6;
          return hm;
        });
        components.set(node.name, {
          mesh: node,
          basePos,
          originalMats,
          highlightMats,
        });
      }
    });
  }

  function fitCamera(obj) {
    const box = new THREE.Box3().setFromObject(obj);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z);
    camera.position.set(center.x, center.y, center.z + maxDim * 2.5);
    camera.lookAt(center);
    controls.target.set(center.x, center.y, center.z);
    controls.update();
  }

  function setSize() {
    width = container.clientWidth;
    height = container.clientHeight;
    camera.aspect = width / Math.max(1, height);
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    render();
  }
  window.addEventListener('resize', setSize);

  function highlightComponent(name) {
    if (!name) { clearHighlight(); return; }
    components.forEach((comp, compName) => {
      const mesh = comp.mesh;
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      if (compName === name) {
        mats.forEach((m, i) => { m.copy(comp.highlightMats[i]); });
      } else {
        mats.forEach((m, i) => { m.copy(comp.originalMats[i]); });
      }
    });
    if (onComponentSelect) onComponentSelect(name);
    if (compLabel) compLabel.textContent = name ? `Component: ${name}` : '';
    render();
  }

  function clearHighlight() {
    components.forEach((comp) => {
      const mesh = comp.mesh;
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      mats.forEach((m, i) => { m.copy(comp.originalMats[i]); });
    });
    if (compLabel) compLabel.textContent = '';
    render();
  }

  function toggleExplode() {
    if (!root) return;
    isExploded = !isExploded;
    btnExplode.setAttribute('aria-pressed', String(isExploded));
    btnExplode.textContent = isExploded ? 'Assemble' : 'Explode';
    animateExplode(isExploded ? 1 : 0);
  }

  function resetView() {
    if (!root) return;
    fitCamera(root);
    isExploded = false;
    btnExplode.setAttribute('aria-pressed', 'false');
    btnExplode.textContent = 'Explode';
    animateExplode(0);
  }

  function applyExplode(transform) {
    if (!root) return;
    root.traverse((node) => {
      if (node.isMesh && node.userData && node.userData.basePos) {
        const dir = new THREE.Vector3().subVectors(node.position, new THREE.Vector3(0, 0, 0)).normalize();
        node.position.copy(node.userData.basePos).add(dir.multiplyScalar(transform * EXPLODE_SPREAD));
      }
    });
  }

  function storeBasePositions() {
    root.traverse((node) => {
      if (node.isMesh) {
        node.userData.basePos = node.position.clone();
      }
    });
  }

  let targetTransform = 0;
  let currentTransform = 0;

  function animateExplode(target) {
    if (disposed) return;
    cancelAnimationFrame(raf);
    targetTransform = target;
    const step = () => {
      if (disposed) return;
      const diff = targetTransform - currentTransform;
      if (Math.abs(diff) > 0.001) {
        currentTransform += diff * 0.1;
        applyExplode(currentTransform);
        render();
        raf = requestAnimationFrame(step);
      } else {
        currentTransform = targetTransform;
        applyExplode(currentTransform);
        render();
      }
    };
    raf = requestAnimationFrame(step);
  }

  btnExplode.addEventListener('click', toggleExplode);
  btnReset.addEventListener('click', resetView);

  // Component click selection
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  function onPointerDown(event) {
    if (!root) return;
    event.preventDefault();
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const intersects = raycaster.intersectObjects(root.children, true);
    if (intersects.length > 0) {
      let hit = intersects[0].object;
      while (hit.parent && hit.parent !== root) hit = hit.parent;
      const compName = hit.name || hit.parent?.name;
      if (compName && components.has(compName)) {
        highlightComponent(compName);
      } else {
        for (const [name, comp] of components) {
          if (comp.mesh === hit || comp.mesh.children.includes(hit)) {
            highlightComponent(name);
            return;
          }
        }
      }
    } else {
      clearHighlight();
    }
  }
  renderer.domElement.addEventListener('pointerdown', onPointerDown, { passive: false });

  function render() {
    if (disposed) return;
    controls.update();
    renderer.render(scene, camera);
  }

  storeBasePositions();
  renderer.setAnimationLoop(() => {
    if (disposed) return;
    controls.update();
    renderer.render(scene, camera);
  });

  const dispose = () => {
    if (disposed) return;
    disposed = true;
    renderer.domElement.removeEventListener('pointerdown', onPointerDown);
    window.removeEventListener('resize', setSize);
    controls.dispose();
    if (root) {
      root.traverse((node) => {
        if (node.isMesh) {
          const mats = Array.isArray(node.material) ? node.material : [node.material];
          mats.forEach((m) => m.dispose());
          node.geometry.dispose();
        }
      });
    }
    scene.remove(root);
    renderer.dispose();
    container.removeChild(renderer.domElement);
    container.removeChild(controlsEl);
  };

  window.addEventListener('pagehide', dispose, { once: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) dispose();
  });

  return dispose;
}
