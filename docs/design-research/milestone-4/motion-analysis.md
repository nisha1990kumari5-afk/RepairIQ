# Milestone 4 — Motion System Contract

Governing principle (carried from the unslop pass): motion explains
something or it is cut. Everything below is hand-rolled; no GSAP.

## 1. Intro sequence — budget 1.2s, never blocks input
- t=0: HTML painted; DOM interactive immediately. Canvas fades in behind
  text; text never waits on WebGL.
- 0–0.5s: hero h1 lines rise 12px + fade, 80ms stagger between lines.
- 0.3–1.0s: phone assembles from 6 stacked slabs into closed device
  (this is the story: things come together = repair).
- 1.0–1.2s: spec labels tick in, mono, 40ms stagger.
- WebGL init failure => skip straight to end state. Intro runs once per
  session (sessionStorage flag); back-navigation must not replay.
- Hard rules: nothing clickable is hidden after 0.4s; no preloader; no
  scroll lock at any point.

## 2. Scroll storytelling — pinned stage
- Section is `position: sticky` for 4 viewport-heights of scroll.
- One rAF reads `progress p = 0..1` from section bounding rect.
- 5 chapters at p = 0 / 0.25 / 0.5 / 0.75 / 1: closed, screen-off,
  battery out, board out, frame-only. Chapter text swaps (fade+8px),
  never scrolls with p continuously — discrete beats read as authored.
- p is lerped (smoothing factor 0.12) before hitting the shader uniform
  so wheel steps don't snap; snap stops within ~250ms.
- Landscape 844x390: stage height drops to 3 vh-rows with side text
  column; chapters stay 5 but text is caption-sized.

## 3. Easing tokens (add to tokens.css)
- `--ease-out: cubic-bezier(0.22, 0.61, 0.21, 1)` (existing `--ease`) — default for entrances.
- `--ease-in: cubic-bezier(0.55, 0.06, 0.68, 0.19)` — exits only.
- `--ease-inout: cubic-bezier(0.65, 0, 0.35, 1)` — scrubs/pin travel.
- `--ease-spring: cubic-bezier(0.34, 1.4, 0.64, 1)` — magnetic pull,
  toggle morph. Overshoot <= 8%, never on text.
- Durations keep existing ramp; add `--dur-stage: 0.6s` for chapter swaps.

## 4. Stagger rules
- Item stagger 40–80ms; group stagger 120ms; total sequence <= 500ms.
- Cap: items past the 6th don't stagger further (they join the 6th beat).
- Direction: entrance staggers read top-to-bottom or center-out; never random.

## 5. Pointer response
- Magnetic button: pull radius 36px, max displacement 4px, return ease-spring 250ms.
- Card tilt: max 4 deg, only (pointer - center)/radius, one card per viewport gets tilt at a time (nearest wins) to keep the light source honest.
- Disable all pointer-response under `(pointer: coarse)` — touch devices
  get tap states only. No custom cursor.

## 6. Reduced-motion contract (prefers-reduced-motion: reduce)
Exact behavior list — this is the test spec:
1. Intro skipped entirely; scene renders final closed-phone pose.
2. Sticky stage stays but p jumps to chapter boundaries with no scrub
   lerp; chapter text swaps with opacity 0/1, 1ms. (Alternative honored:
   if stage JS detects reduce at init, it renders 5 static chapter blocks
   un-pinned. Pick per-section, never mix.)
3. Magnetic/tilt/sheen disabled.
4. Route transitions disabled (instant swap, focus still moved).
5. Grain/vignette remain (static decoration is allowed).
6. No element animates on scroll-into-view: everything at rest state.
7. Toggles/selects change instantly with no transition shorthand.

## 7. Off-screen and lifecycle rules
- Single rAF loop for the whole page; scenes register/unregister.
- IntersectionObserver on each canvas: off-screen => unregister (loop
  stops when count hits 0, no idle rAF).
- `document.visibilitychange` hidden => unregister all; visible => re-register visible ones.
- Scroll-reveal observers unobserve after firing once — no re-animation.

## 8. Property discipline
- Animate `transform` and `opacity` only. Banned in motion paths: width,
  height, top/left, margin, box-shadow interpolation, filter animation.
- Shadow "growth" on hover = cross-fade of a pseudo-element's opacity.
- Route/View transitions: `view-transition-name` on header + main shell
  only; crossfade 200ms; class-based `.route-swap` fallback (opacity)
  where unsupported.
