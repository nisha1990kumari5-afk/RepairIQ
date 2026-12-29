# Animation Techniques

Sources: Modern Web Guidance skill (searched "scroll driven animation",
"view transition"; ids retrieved: motion, scrollytelling, parallax via
search results), optimize-web-animations skill, Unslop motion pass.

## Adopted

| Technique | Where | Notes |
|---|---|---|
| IntersectionObserver reveals, one-shot, staggered siblings | `[data-reveal]`, card grid | Existing pattern retained; content visible without JS/reduced-motion |
| rAF-throttled scroll scrub into CSS var | `--explode`, `--scroll-progress`, `--scroll-y` | Compositor-friendly transforms only; passive listeners |
| IO-gated scroll listener | Exploded section | Listener added only while section near viewport |
| IO-gated canvas rAF with settle-stop | Swarm | `data-animation-active` marker; stops offscreen and after assembly |
| Pointer tilt, fine-pointer only | Hero stage | Resets on leave; disabled under reduced motion |
| Named transitions, one easing | Buttons, tabs, drawer, cards | `transition: color/background/border/transform` only |

## Removed (Unslop audit)

- Infinite `float` loop on hero slabs/chips — motion that explains nothing.
- Hue-to-hue gradient on the scroll-progress bar — replaced with solid accent.
- Hover lift kept under 2px with border/shadow change only (no scale bounce).

## Deferred (documented, not shipped)

- CSS scroll-driven animations (`animation-timeline: scroll()/view()`):
  Chromium/Safari-first; Firefox needs the IO fallback we already have.
  Revisit when Baseline support is universal; 0KB cost when adopted.
- View Transitions API: natural fit for Milestone 2 hash routing
  (category/device/step changes). Not in current scope.
- Lenis smooth scroll: fits size (~16-25KB raw) but violates the
  Vite-only dependency rule; needs explicit policy exception.

## Performance rules applied (optimize-web-animations skill)

- No idle rAF loops; every loop has an owner that stops it.
- Canvas: start/stop via IntersectionObserver, DPR cap 2, one-shot settle.
- Scroll handlers passive + rAF-throttled; exploded listener tied to IO.
