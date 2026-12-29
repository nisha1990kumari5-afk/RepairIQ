# Milestone 4 — Component Selection (recreate in vanilla, never import)

Source ideas are React/shadcn-ecosystem components (21st.dev marketplace,
magicui, smoothui). We take the *pattern*, not the package. Each entry:
idea source, vanilla sketch, a11y caveats. JS budget for all eight: 6KB
(shared with technical-decisions.md table).

## 1. Magnetic button
- Source: magicui `animated-button` / smoothui hover-pull.
- Sketch: `magnet(el, {radius=36, pull=4})` — pointermove on document
  (passive), one delegated handler for all `[data-magnet]`; writes
  `translate(x,y)` via CSS vars `--mx/--my`; leave => transition back
  with `--ease-spring`.
- A11y: hit area never moves more than pull (4px), label stays legible
  during pull; pointer-coarse devices skipped; disabled under reduced motion.

## 2. Animated nav indicator
- Source: magicui navbar / smoothui `tab-underline`.
- Sketch: one absolutely-positioned `<span class="nav-rail">` inside nav;
  on route change or hover, read target `offsetLeft/offsetWidth`, set
  `transform: translateX(w) scaleX(w/base)` — width via scaleX on a
  fixed base to keep it transform-only; `--dur-slow`.
- A11y: rail is `aria-hidden`; current page still marked by
  `aria-current="page"` on the link, indicator is decoration only.

## 3. Drawer with backdrop blur
- Source: magicui `drawer` / sheet.
- Sketch: dialog element or div with `inert` + `hidden` toggles;
  backdrop uses `backdrop-filter: blur(8px)` on `--color-scrim`;
  panel slides via `translateX(100% -> 0)`; focus trap hand-rolled
  (~30 lines: keydown Tab cycle over `a[href],button,[tabindex]:not([tabindex="-1"])`).
- A11y: `role="dialog" aria-modal="true" aria-labelledby`; Esc closes;
  focus returns to opener; body scroll locked via `overflow:clip` on html
  (not position:fixed — keeps scroll position).

## 4. Tilt + sheen card
- Source: magicui `tilt` + `shine-border`.
- Sketch: delegated pointermove over card grid; nearest card within
  viewport center wins the tilt (one at a time); writes `--rx/--ry`
  (<=4deg) and `--sx/--sy` for a sheen layer (radial-gradient pseudo,
  opacity 0->0.14). Pointer leaves => vars reset.
- A11y: pure decoration, `aria-hidden` sheen; cards remain focusable
  boxes with visible focus ring unaffected by tilt; skipped under
  reduced motion and coarse pointers.

## 5. Animated theme toggle (morphing sun/moon)
- Source: smoothui theme-toggle / 21st.dev morph toggles.
- Sketch: single SVG; sun rays are one path whose `d` is swapped to the
  moon crescent path (same command count so it interpolates) via WAAPI
  `animate([{d:a},{d:b}], {duration:280, easing:'--ease-spring'})`;
  rotation 90deg on the group; `color-scheme` flip on `:root`.
- A11y: `role="switch"` + `aria-checked` + `aria-label="Dark theme"`;
  morph is decorative; state also conveyed by icon shape at rest.

## 6. Search focus glow + suggestion stagger
- Source: magicui command/menu patterns.
- Sketch: focus adds glow = cross-fade pseudo-element ring
  (`opacity`, amber at 0.25 alpha — no box-shadow animation, per motion
  rules); suggestion list items get `--i` index var, entrance
  `translateY(4px)+opacity`, `transition-delay: calc(var(--i)*40ms)`,
  cap at 6 (delay never exceeds 240ms).
- A11y: `role="combobox" aria-expanded aria-controls`; listbox with
  `aria-activedescendant`; arrow keys move active option regardless of
  stagger (visual delay never blocks keyboard); Enter selects.

## 7. Step-chip repair guide
- Source: stepper components across 21st.dev, simplified.
- Sketch: ordered list of chips; active chip gets amber wash + tick;
  connecting rail is a pseudo-element whose `scaleX` progress =
  activeIndex/(n-1) (transform-only); completed chips get check glyph,
  no color-only distinction (glyph + color).
- A11y: real `<ol>`; active step `aria-current="step"`; steps are
  buttons when clickable; progress rail `aria-hidden`; focus follows
  step change.

## 8. Route transitions (View Transitions + class fallback)
- Source: smoothui page-transition patterns.
- Sketch: `if (document.startViewTransition)` wrap router DOM swap in
  `startViewTransition`; `view-transition-name` only on header + main
  shell; `::view-transition-*` crossfade 200ms `--ease-inout`. Fallback:
  toggle `.route-swap` class (opacity 0 -> swap -> 1, 160ms), and
  instant when reduced motion.
- A11y: move focus to new page `<h1 tabindex="-1">` after swap in BOTH
  paths; announce via existing live-region hook; VT must never delay
  focus move (focus first, animate after).

## Non-negotiables across all eight
- No library imports; every pattern above ships as one small function or
  CSS block in src/js/ + components.css.
- All JS registers cleanups on an AbortController signal (leak checklist).
- Every decorative layer aria-hidden; every state has a non-visual twin
  (aria-current, aria-checked, role, focus).
