# RepairIQ — 3D Architecture (Implemented)

Date: 2026-12-22 (Phase 13; post-Council sync at end). Source read in full:
`src/lib/scene.js` (474/500 lines after remediation; 487 at Phase 13; 475
after Phase 15), `src/lib/gl-core.js` (260 lines after remediation; 287 at
Phase 13), `src/lib/motion.js`, `src/styles/scene.css`. Line refs below are
the Phase 13 verified locations; earlier brief refs (`scene.js:261,298` for
the Phase 12 sub-rect) do **not** match the file — see Discrepancy note and
the Post-Council addendum for current line anchors and deleted code.

## Single offscreen context + drawImage copies

Header contract (`scene.js:1-6`): one offscreen WebGL context and one
animation owner serve both visible canvases through 2D presentation copies.
Visible canvases cannot share a WebGL context directly, so `drawImage` is the
compatibility boundary.

- `SceneEngine` constructor (`:77-98`): creates `glCanvas` (detached) and its
  single `webgl` context (`alpha:false, antialias:true, depth:true,
  powerPreference:'high-performance'`); throws if unavailable. Each visible
  canvas gets a 2D context (`alpha:false`); failure to get one marks that
  canvas `failed` and drops that scene (`:84-85`).
- `createSceneEngine(configs)` (`:464-474`, current file): try/catch around
  construction; on failure marks all canvases `failed`, returns null. `init()`
  failure path disposes as `failed` (`:120-127`).
- Presentation copy: after GL draws, `scene.ctx2d.drawImage(this.glCanvas,
  0,0,size.w,size.h, 0,0,size.w,size.h)` (`:285`, 9-arg form), then
  `mark(scene.canvas,'ready')` (`:286` — guarded transition-only, `mark :60-67`).
  `gl.getError` is **not** called (C-8 skipped: sync-point / false-failure risk;
  `ready` ≠ pixels).
- **No `createScene` wrapper exists** (F-3D-3/F-ARCH-7 corrected): it was
  deleted in Phase 15; `createSceneEngine` is the only export of its kind in
  `scene.js`.
- Status surface: `data-webgl` ∈ loading/ready/failed/lost/disposed on canvas
  + host element; `data-webgl-error` set for failed/lost/disposed (`:60-67`).
  `data-animation-active` true/false via `setAnimActive` (`:172-175`).

## Phase 12 F1 — epoch sizing + sub-rect (verified)

Problem (Phase 10 F1): shared offscreen was resized between scenes within a
tick. Fix: size once per resize epoch at max-of-consumers; scenes render into
a sub-rect.

- `ensureOffscreen()` (`scene.js:226-237`): computes max w/h over
  `sizeFor(scene.canvas)` for **all** scenes (visible or not), resizes
  `glCanvas` only when dimensions change, returns `{w,h}`.
- Per-scene viewport: `gl.viewport(0, off.h - size.h, size.w, size.h)` (`:248`
  in `drawScene :239-289`) — GL viewport y is bottom-origin, so
  `off.h - size.h` selects the top strip of the shared buffer.
- Copy: 9-arg `drawImage(...0,0,size.w,size.h → 0,0,size.w,size.h)` (`:285`).

**Discrepancy / honesty note:** the Phase 12 handoff cited
`scene.js:228-240,261,298` for this fix. In the current 474-line file,
228-237 is `ensureOffscreen` (`:228-237`), viewport is `:248`, and the
copy is `:285`; the handoff's extra refs drifted. The substantive mechanism is
verified at :228-237, :248, :285. **Sub-rect orientation is NOT proven by the
remediation readback:** `gl-readback.log` shows non-blank central bands on
both canvases at unequal sizes (software SwiftShader) but the script explicitly
prints `orientation: UNPROVEN`; physical-GPU pixels and upright copy remain
NOT RUN (F-3D-1). Visual inspection is BLOCKED. Re-check when hardware
evidence exists: (a) whether the `drawImage` source rect (0,0,w,h of the WebGL
canvas) samples the top strip selected by `viewport(0, off.h-size.h, …)` given
WebGL→2D copy semantics (row-flip), for both the max-size scene (offset 0) and
a smaller scene; (b) `sizeFor` DPR cap 2 (`:69-74`).

Sizing details: `sizeFor` uses `clientWidth/Height` ×
`min(2, devicePixelRatio)`, min 1×1 (`:69-74`). Visible canvas backing store
resized per scene when changed (`:244-246`). Aspect-driven framing:
perspective 0.68 rad hero / 0.72 explode; `frameScale` 1.65/1.35/1.12/1 by
aspect bands (`:252-259`). Parts: glass/frame/board/battery/camera/back
(`PARTS :13-20`) with explode z-interpolation (`:265-274`); two additive
`LINE_LOOP` rings (`:275-284`).

## Context loss / restoration (headless software-GL runtime PASS; physical GPU NOT RUN)

- Listeners registered in `init()` after successful `buildGL()`:
  `webglcontextlost`/`webglcontextrestored` on `glCanvas` (`:129-130`), plus
  `visibilitychange`, `resize`, reduced-motion change, `repairiq:theme-change`
  (`:131-134`), IO, pointer enter/move/leave per scene (`:135-142`).
- `onContextLost` (`:411-414`): `preventDefault()`, `lost=true`, `stop()`
  (cancel rAF), `destroyResources()`, mark all scenes `lost`.
- `onContextRestored` (`:416-424`): if disposed, return; `lost=false`;
  `buildGL()` — on failure `dispose('failed')`; else re-read theme colors,
  `needsDraw=true` all scenes, then static-render (reduced) or `request()`.
- `buildGL()` (`:149-164`): destroys old resources, bails if context lost,
  creates surface+points programs via `createProgram` (gl-core), builds
  per-part `roundedPlate` meshes (+bevel variants) and two `lineRing` meshes.
  `destroyResources()` (`:166-170`) disposes meshes, deletes programs.
- **Runtime status (updated):** forced `WEBGL_lose_context` loss, fallback,
  restoration and route disposal are **PASS in headless software GL**
  (`docs/redesign/cdp-evidence-check.log`: `webgl-context-lost-fallback`,
  `webgl-context-restored-ready`, `webgl-route-dispose`). `onContextLost` is at
  `scene.js:411-414`, `onContextRestored` at `:416-424`, listeners at
  `:129-134`. **Physical-GPU context loss/restoration is NOT RUN** — do not
  claim restoration works on hardware.

## Disposal / route teardown

- `dispose(status)` (`:441-461`, current file): idempotent; stops rAF, disconnects IO,
  removes document/window/media listeners and per-scene pointer listeners,
  marks scenes (default `disposed`), shrinks visible canvases to 1×1,
  destroys GL resources, calls `WEBGL_lose_context.loseContext()` when not
  already lost, shrinks offscreen canvas to 1×1.
- Route teardown owned by `motion.js` (see motion-system.md): non-home
  hashchange → `teardown()` → `engine.dispose()` + stop scroll; returning
  home re-creates engine via rAF setup (`attempted` reset in teardown).

## F6 — sticky-failed accepted decision

`scene.js:126` (verbatim comment):
`// shortcut: failed WebGL stays failed (CSS fallback covers it) — no retry loop/context churn.`
Init failure path (`:124-128`) warns, `dispose('failed')`, returns null; no
retry. Rationale: CSS fallback is always available (below), and retry loops
risk context churn on low-end devices. Accepted in Phase 12; revisit only if
hardware evidence shows transient failures worth one bounded retry.

## Fallback stages

1. **Loading**: canvas without `data-webgl="ready"` → stage fallback visible
   (`scene.css:62-71`; `.explode-fallback` `:215-217`).
2. **Ready**: `.scene-canvas[data-webgl="ready"]` hides `.stage-fallback` /
   `.explode-fallback` (`scene.css:17,70-71,217`).
3. **Failed/lost/disposed**: fallback stays (never `ready`), canvases 1×1 on
   dispose; DOM labels/text remain the content — scenes are decorative
   (`aria-hidden` canvases, visible `.scene-labels` / part cards carry text).
4. **No-WebGL / no-2D-context**: constructor throws or scene dropped;
   `createSceneEngine` marks `failed` (`:464-474,84-85`).
5. **Reduced motion**: static single-frame render per scene
   (`renderStatic :353-359`; explode=1, hero=0), no rAF loop; CSS fallback
   layers also forced `--explode: 1` (`scene.css:242-246`).
6. **CSS-3D fallback**: `--explode` drives CSS layers independently of WebGL
   (`motion.js` `initScenes` driver), so scroll-scrubbed exploded view
   works with WebGL absent/lost/reduced.

Copy avoids factory-accuracy claims (Phase 7 constraint preserved).

## Post-Council remediation addendum (2026-12-22)

- **F-3D-4 fixed:** `bindMesh` now disables `aNor` when the mesh has no normals
  (`gl-core.js:122-135`), so a previous surface mesh cannot leak an enabled
  attribute into a ring draw. Rings (`LINE_VS`/`LINE_FS`, `gl-core.js:244-260`)
  are position-only: `aSeed`, normal/seed divergence and the old ring shader
  path are gone. **Ring appearance intentionally changed** (it previously read
  leaked normals).
- **F-3D-5/F-ARCH-5 fixed:** deleted `m4id`, `dustField`, the `seed` option,
  the non-indexed branch, `POINTS_VS`/`POINTS_FS`, `uTime`/`uSize`/`uLine`;
  `gl-core.js` 287 → 260 lines, `scene.js` 475 → 474. `rg` finds none of these
  names in `src`.
- **M3:** `drawScene` clears `scene.needsDraw` on both failure returns
  (`scene.js:241,243`), so a zero-size scene cannot keep the rAF loop alive.
- **F-3D-2 (narrowed):** headless software-GL runtime PASS for forced context
  loss/restoration and route dispose (see above); physical GPU NOT RUN.
- **F-3D-1 (open):** `gl-readback.log` (SwiftShader software GL, not
  `--disable-gpu`, ports 14175/19263) shows non-blank central bands on both
  canvases at unequal sizes: 1440×1000 (464×356 vs 508×636), 1024×900
  (408×356 vs 476×596), 390×844 (354×296 vs 354×444). It explicitly reports
  `orientation: UNPROVEN`; physical-GPU pixels/orientation remain NOT RUN.
- **C-8 skipped:** no `gl.getError` after `drawImage` (sync-point /
  false-failure risk); `ready` remains "submitted for presentation", not pixels.
- **C-7:** header `backdrop-filter` removed (solid `var(--color-surface)`),
  but the GL cost items (`antialias:true`, DPR cap 2, per-frame `drawImage`)
  remain unmeasured on low-end Android.

## Evidence limits

Headless software-GL runtime PASS only for context loss/restoration and route
dispose (`cdp-evidence-check.log`); physical-GPU context-loss/restoration
NOT RUN. Visual inspection BLOCKED (Pillow raster validity ≠ visual QA).
Software SwiftShader readback is non-blank at unequal canvas sizes but
orientation is UNPROVEN and physical-GPU pixels/FPS/low-end Android GPU
behaviour are NOT RUN. Guide remains `PENDING_VERIFICATION`.
