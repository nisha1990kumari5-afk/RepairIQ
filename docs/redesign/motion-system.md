# RepairIQ — Motion System (Implemented)

Date: 2026-12-22 (Phase 13; post-Council sync at end). Sources read in full:
`src/lib/motion.js` (208 lines after remediation; 247 at Phase 13),
`src/lib/scene.js` animation parts, `src/lib/interactions.js` (8 lines),
`src/styles/motion.css` (60 lines), `src/styles/scene.css`. Token values:
`tokens.css:137-146` (motion + runtime values; line refs shifted after the
post-Council token prune).

## Owners and boot contract

`src/main.js` (50 lines) — `booted` guard + `cleanups[]` + `track(init,msg)`.
Each initializer runs isolated in try/catch; any returned cleanup function is
retained in `cleanups` (Phase 12 F5). Note: retained means stored for teardown
if a caller ever runs them — nothing invokes `cleanups` today; the guard's job
is preventing double-boot and retaining disposers, not auto-teardown.
Initializers (post-Council): `initUI`, `initReveal`, `initScrollProgress`,
`initScenes`, `initPointerEffects`, `initRouter`. `initAmbientMotion` was
deleted in the remediation (M2/F-ARCH-1).

`initPointerEffects` (`interactions.js:6-8`) intentionally installs no
listeners and returns a no-op cleanup — pointer effects are CSS-only in the
Industrial Editorial presentation; `ui.js` owns theme-change notification.

## Scroll drivers (single writers)

1. **Progress** — `initScrollProgress` (`motion.js:11-34`): one passive
   scroll+resize listener, rAF-queued (`queued` flag), writes only
   `--scroll-progress` (0–1) on `<html>`. Returns cleanup removing listeners +
   rAF. The dead `--scroll-y` write and `header.is-scrolled` toggle were
   removed in the remediation (M4; `rg` finds neither in `src`).
2. **Explode (WebGL + CSS fallback share one value)** — `initScenes`
   `scrollValue/updateScroll` (`motion.js:64-87`): progress from `#exploded`
   rect (start `vh*0.9` → end `-h*0.35+vh*0.35`, clamped 0–1, reduced-motion
   forces 1). Writes `--explode` on `#exploded` **and** calls
   `engine.setExplode(value)`. One scroll listener (passive), rAF-queued;
   started/stopped by route/reduced-motion state (`startScroll/stopScroll`,
   `:89-103`). CSS fallback layers consume the same `--explode`
   (`exploded.css`, `scene.css:242-246`).

## Phase 10 F2 / F3 / F4 fixes (verified locations)

- **F2 explode cache** — `motion.js:77-79`: value quantized to 0.001
  (`Math.round(v*1000)/1000`) and compared to closure `lastExplode`; unchanged
  values skip both the CSS write and `engine.setExplode`. Second layer in
  `scene.js:427-433`: `setExplode` returns early when `v === targetExplode`.
  `lastExplode` reset on teardown/setup/reduced-motion (`:107,115,121,143`).
- **F3 transition-only DOM writes** — `mark()` (`scene.js:60-67`) returns
  immediately when `dataset.webgl` is unchanged; `setAnimActive` (`:172-175`)
  writes `data-animation-active` only on change; label transform/opacity
  cached per element (`:346-350`, `_labelTransform/_labelOpacity`).
- **F4 pointer rect cache** — `cacheRect` (`scene.js:385-388`) stores
  `{left,top,width,height}`; refreshed on `pointerenter` (`:390-393`) and
  resize (`:379`). `onPointerMove` (`:395-404`) uses cached rect, falling back
  to a live `getBoundingClientRect()` only when cache is null (`:399`).
  Known staleness: if the page scrolls while the pointer is stationary over a
  canvas, the cached rect is stale until next pointerenter/resize (Phase 12
  downstream assumption — recorded, accepted).

## Scene animation lifecycle (`scene.js`)

- One rAF owner (`tick`, `:211-224`): updates damped springs (explode +
  pointer, `updateScene :192-203`, dt clamped 0.001–0.05s, snap <0.001),
  redraws only scenes that are visible and (`needsDraw || isAnimating`)
  (intro<1, explode/pointer delta >0.001 — `isAnimating :205-209`). Loop
  stops when nothing is active; `visibilitychange` stops/restarts
  (`onVisibility :373-377`); IntersectionObserver (threshold 0.05) gates
  per-scene visibility (`:116-117,362-371`).
- Pointer: fine-pointer only (`:105`), targets clamped ±1, damped in update;
  leave resets target to [0,0] (`:406-410`).
- Labels (explode mode): projected via `projectPoint`, or fixed slots under
  420px canvas width (`:317-352`); reveal opacity `smoothstep(0.35,0.8,explode)`.

## Reveal motion

- `refreshReveals` (`motion.js:161-191`): shared observer; prunes
  `!isConnected` targets; skips already-observed nodes; staggers siblings via
  `--reveal-delay` (70ms steps, capped 280ms); adds `html.reveal-ready` only
  after observer creation (fail-safe: CSS hides `[data-reveal]` only under
  `html.reveal-ready`, `motion.css:11-22`). Called from router `showView()`
  after every route render. Reduced motion / no IO: nodes marked visible
  immediately.
- Reduced-motion change (`onReduceChange`): disconnects observer, clears
  targets, forces all `[data-reveal]` visible; turning it off re-runs
  `refreshReveals`. `initReveal` returns cleanup.
- Ambient: `initAmbientMotion` was **deleted** in the post-Council remediation
  (M2/F-ARCH-1): no `ambient-paused` toggling, no `motion.js` ambient
  wiring, and no ambient CSS keyframes/float ship in Industrial Editorial
  (`motion.css` is 60 lines).

## Reduced-motion behavior (all layers)

- CSS: `@media (prefers-reduced-motion: reduce)` in `motion.css:43-62`
  collapses animation/transition durations, forces reveal + card-grid content
  visible, disables card hover transform; `scene.css:242-246` forces
  `--explode: 1` on fallback layers.
- JS scenes: init renders static exploded state (`scene.js:143-145`
  `renderStatic`, explode mode = 1, hero = 0, no loop); `setExplode` under
  reduced motion renders static instead of requesting (`:433`);
  `onThemeOrReduce`/resize/visibility re-render static (`:375,381-383,438`).
- `initScenes` under reduced motion: no scroll listener; `--explode: 1` +
  `setExplode(1)` + `refresh()` (`motion.js:120-124`); toggling reduced motion
  on/off live handled at `:140-152`.
- No forced smooth scrolling anywhere (instant jumps only).

## Route lifecycle

`initScenes` listens to `hashchange`: home routes (schedule rAF setup, once
via `attempted`) create the engine; non-home routes call `teardown()` — cancels
setup rAF, disposes engine, stops scroll listener. Returned cleanup removes
hash/reduced-motion listeners and tears down. `isHomeRoute` now comes from the
shared `src/lib/routes.js` (`motion.js:6`; includes legacy `main`, decode-aware;
malformed URI escapes return false) — same module used by `router.js:17`
(F-ARCH-2).

## Post-Council remediation addendum (2026-12-22)

- **M2/F-ARCH-1:** `initAmbientMotion` and its `ambient-paused` toggling are
  gone; `motion.js` 247 → 208 lines, `main.js` 50 lines, `motion.css` 60 lines;
  `rg` for `initAmbientMotion|ambient` in `src` finds only a comment in
  `scene.css`.
- **M4:** `--scroll-y` and `header.is-scrolled` removed; `--tilt-*` tokens
  removed (`rg` none in `src`). Only `--scroll-progress` remains.
- **M1:** tab ink and nav indicator now animate `transform: translateX() scaleX()`
  on a fixed 100px base (`interactions.css:86-123`; `placeBar` `ui.js:95-99`),
  no `left`/`width` animation.
- **M3:** scene draw failures clear `needsDraw` (`scene.js:241,243`), so a
  zero-size scene cannot keep the rAF loop active.
- **C2 runtime evidence (headless only):** `cdp-evidence-check.log` PASS for
  `reduced-live-toggle-static` (19 reveals visible/opaque, hero animation
  `none`, `--explode` 1), `reduced-live-scroll-ignored` (`explode=1`),
  `reduced-live-toggle-resumes-scroll` (atTop 0.000, duringScroll anim true,
  afterScroll 0.945). This is headless software GL, **not** a real device; C2
  is narrowed, not waived.
- **F-3D-2 runtime evidence (headless only):** forced context loss/restoration
  and route dispose PASS in `cdp-evidence-check.log`; physical-GPU context
  loss/restoration still NOT RUN.
- Line numbers for unchanged code shifted after deletions; anchors above were
  re-read against the 208-line file.

## Evidence limits

No FPS/hardware profiling was run; F2–F4 costs are source-traced, not measured
on hardware (C1: GPU playback/FPS NOT RUN). Physical-GPU context-loss runtime
NOT RUN (headless software-GL pass logged only). Visual inspection BLOCKED;
non-reduced-motion reveal animation was not recorded on video; live
reduced-motion toggle is runtime-asserted in headless software GL only.
