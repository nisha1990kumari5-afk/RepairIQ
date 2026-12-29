# 3D Experience Research

## Decision: CSS-3D DOM layers, not WebGL

REPAIRIQ ships one self-contained HTML file under a hard 150KB raw gate
(Architecture.md / Rules.md). Measured bundle sizes (Bundlephobia/jsDelivr,
fetched 2026-12-20):

| Engine | Minified raw | Verdict |
|---|---|---|
| Three.js | ~339KB file / 742KB bundle min | Alone exceeds total budget. Reject |
| OGL | ~131KB min | Busts gate. Reject |
| GSAP + ScrollTrigger | ~116KB min added | Busts gate (63.8KB baseline -> ~180KB). Reject |
| Lenis | ~16-25KB min | Fits, but needs policy exception; not needed |

Chosen technique (precedent: threejs.org CSS3D periodic table example):
DOM/SVG slabs in a `preserve-3d` scene with `translateZ` layering.

## What shipped

1. **Hero stage** (pre-existing pattern, restyled): phone/laptop/headphone
   slabs + mono diagnostic chips, pointer tilt (fine pointers only),
   reduced-motion static pose. Loop `float` animation removed (Unslop
   motion pass).
2. **Exploded view** (`src/styles/exploded.css`, `initExploded` in
   `src/lib/motion.js`): phone separates into glass / board / battery /
   frame layers. Separation is driven by `--explode` (0..1) computed from
   the section's viewport position, rAF-throttled and
   IntersectionObserver-gated (no offscreen scroll work). Scrolling back
   reverses the same variable, so reassembly is automatic. Layers are
   `aria-hidden`; the same four parts are explained as real text cards
   beside the stage, so screen-reader and no-JS users lose nothing.
   Reduced motion: static fully-separated pose.
3. **Swarm assembly** (`initSwarm`): ~90 canvas particles ease into a
   phone outline once when the hero is visible, hold, then clear.
   Original code written for this project — the reference repo
   (DhvanilPatel/swarm-cursors) declares no license, so no code was
   copied. Visibility-gated (IO), DPR capped at 2, rAF fully stopped
   offscreen/settled.

## 3D construction-sequence skill principles applied

- Each layer has a stable identity, final transform, travel vector
  (`--lift` per layer) and shared normalized phase (`--explode`) — the
  CSS analogue of the skill's per-part schedule.
- Arrival order follows disassembly logic (glass lifts furthest).
- One path back to the resting state (scroll up / reduced motion).
