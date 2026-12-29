# 04 — Three.js Architecture Review

**Build:** v5.0 — lazy-loaded Three.js world (`assets/three-*-*.js`) + world module (`assets/world3d-*-*.js`)

## 1. Gate Conditions

The lazy 3D world loads only when ALL conditions are met:

| Condition | Gate logic | File |
|---|---|---|
| Home route | `isHomeRoute(hash)` | `src/lib/routes.js` |
| Hero in view | IntersectionObserver 5% entry | `src/lib/motion.js` |
| Width ≥ 768 px | `window.matchMedia('(min-width: 768px)')` | `world3d.js` |
| HardwareConcurrency ≥ 4 | `navigator.hardwareConcurrency` check | `world3d.js` |
| Fine pointer | `(hover: hover) and (pointer: fine)` | `world3d.js` |
| No reduced motion | `!(prefers-reduced-motion: reduce)` | `world3d.js` |
| WebGL2 available | `canvas.getContext('webgl2')` | `world3d.js` |
| WebGL enabled | `window.WebGLRenderingContext` | `world3d.js` |

## 2. Load Sequence

```
1. Motion.js initScrollProgress() → initWorldGate()
2. Hero IntersectionObserver fires (5% threshold)
3. Dynamic import('../lib/world3d.js')
4. world3d.init() creates:
   - #world-layer (position: fixed, w: 100vw, h: 100vh)
   - #world-canvas (transparent, click-through)
   - Three.js scene, camera, renderer, RoomEnvironment
5. world3d.start() begins scroll-driven camera
```

## 3. Camera Path Keyframes

Scroll drives `--page-scroll` (0→1), interpolating between:

| t | pos | look | spread |
|---|---|---|---|
| 0.0 | [0, 2.2, 9.5] | [0, 0.6, 0] | 0.45 |
| 0.3 | [3.2, 1.6, 6.0] | [0, 0.4, 0] | 1.0 |
| 0.55 | [-3.4, 2.4, 5.2] | [0, 0.2, 0] | 1.0 |
| 1.0 | [0, 4.0, 12.0] | [0, 1.0, 0] | 0.6 |

## 4. Pointer Orbit (CSS-3D Hero Fallback)

| Parameter | Value | Trigger |
|---|---|---|
|Yaw range | ±12° | Fine pointer only |
| Pitch range | ±8° | Fine pointer only |
| Reset | leave/cancel/pointerup/hashchange/reduced-motion | Event |

Source: `src/lib/micro.js` `initOrbit()`

## 5. Disposal Lifecycle

```
unload() → dispose() →
  - removeEventListener('pointermove', onKickMove)
  - removeEventListener('visibilitychange', onVisibility)
  - cancelAnimationFrame(raf)
  - renderer.dispose()
  - forceContextLoss?.() if available
  - scene.traverse() dispose materials + geometries
  - envScene dispose PMREM + RoomEnvironment
  - remove #world-layer
  - remove hero.dataset.world
  - clear magnetic variables
```

## 6. Context Loss Handling

| Event | Action | File |
|---|---|---|
| `webglcontextlost` | `preventDefault()`, `dispose()` | `world3d.js` |
| Context init failure | Remove `#world-layer` silently | `world3d.js` |
| Route change (non-home) | Unload + dispose | `motion.js` |
| Page hide/unload | Disposal via `beforeunload`/`pagehide` | `world3d.js` |

## 7. Performance Guardrails

- **Draw calls:** ≤21 (camera keyframe interpolate: 1, room env: 1, ground grid: 1, 3 screen planes: 3, 3 battery planes: 3, 3 frame planes: 3, 4 grid helpers: 4)
- **DPR cap:** `min(window.devicePixelRatio, 2)`
- **No HDRI:** RoomEnvironment via PMREM only (no external textures)
- **No postprocessing:** No bloom, no shadows, no FXAA

## 8. Verification Evidence

- `gl-readback-check.py`: 6/6 desktop/mobile-gate/reduced-motion/live-resize checks PASS
- `cdp-evidence-check.py`: context-loss fallback, disposal, console/network clean
- Playwright `world3d.spec.js`: load gate, narrow no-chunk, reduced-motion gate, non-home no canvas, orbit clamp