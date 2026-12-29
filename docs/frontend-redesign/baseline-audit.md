# Baseline Audit — Ultimate Premium Redesign (2026-12-29)

## Actual baseline (verified this session)
- Stack: Vite 7 vanilla JS, single-file entry + lazy chunks. `three@0.188.0` only runtime dep.
- Build: `dist/index.html` **366,856 B** raw / 218,326 B gzip; lazy `three-*.js` 597,477 B,
  `exploded-view-*.js` 25,255 B, `world3d-*.js` 4,679 B; total 994,267 B. Gates in
  `scripts/inline-build.mjs:23-25`: entry ≤5,000,000 B, per-asset ≤5,000,000 B, total ≤15,000,000 B
  (owner raised budget; old 153,600 B gate already superseded in code).
- Routes: home (`#/`, sections browse/exploded/how/features/safety), device, problem,
  guide, diagnose, 404 (`src/lib/router.js`, `index.html:59-347`).
- Design system: Industrial Editorial tokens (`src/styles/tokens.css`), system fonts,
  Georgia/Palatino display, warm paper/graphite/copper, light+dark themes.
- 3D: lazy Three.js world layer (home, `#world-layer`) + exploded-view module + CSS-3D
  hero device fallback (`hero.css:127-141`). Search works without WebGL.
- Content: 9 devices / 33 problems / 10 guides / 2 flows, all `PENDING_VERIFICATION` (unchanged).
- Tests available: unit (phase02/03/content), Playwright mobile (`tests/`), CDP journeys, axe checks.
- Before screenshots: `screenshots/before/home-{1440,390,320,1440-light}.png`.

## Defects / friction found in rendered baseline
1. Hero stage device too small in the panel; large empty drafting-grid area right/bottom;
   annotation chips float disconnected from their layers (`hero.css:135-248`).
2. Grey slab peeking at viewport bottom in 1440 shot (WebGL canvas first-frame / next-section
   stage) — recheck after fixes.
3. Footer wordmark modest (3.75rem max) for a signature close.
4. Card photos have no hover motion; card top edge static.
5. Nav micro-labels are 0.68rem uppercase — kept deliberately: numbered labels are the
   established RepairIQ signature (Design.md §9), contrast documented ≥4.5:1 for primary.

## Capability inventory
| Capability | Source | Available | Activated | Contribution | Limitation |
|---|---|---|---|---|---|
| impeccable, 21st, design-taste-frontend, unslop, brainstorming skills | local skills | yes | yes (loaded) | critique/rubric, unslop passes, direction discipline | brainstorming gate overridden by explicit user implementation authorization |
| 21st.dev CLI (`npx @21st-dev/cli whoami`) | 21st skill | timed out 60s | attempted | none — not installed/authenticated | network/auth timeout; no paid activation attempted |
| Blood Browser | github context-dot-dev | not found on PATH | no | none | not installed; Playwright+Chromium used instead (existing tests) |
| Playwright + Chromium | package.json devDeps | yes | yes | before/after screenshots, mobile tests | headless software GL only |
| Three.js 0.188 | package.json | yes | yes (existing lazy chunks) | world + exploded view already shipped | — |
| Subagents (explore/general/design-*) | environment | yes | discovery only | sequential specialist review (below) | parallel council deferred — single-session CSS scope |
| Context7 / Figma / GitHub MCP | environment | not invoked | no | none | not needed: no new library APIs, no Figma source |

## Reference analysis (applied, not copied)
| Reference | Technique | Decision | Reason |
|---|---|---|---|
| reactbits.dev (Spotlight/Tilted cards) | pointer-reactive card highlight | Adapt (CSS-only top-edge accent + photo zoom) | JS spotlight needs pointer tracking per card; CSS accent gets 80% effect at 0 cost |
| gsap/lenis | smooth scroll hijack | Reject | AGENTS constraints: preserve native scroll; existing scroll-driven CSS timelines already in `scene.css:19-35` |
| three.js examples | lazy WebGL world | Adopt (already integrated) | shipped in v5, lazy + disposed |
| 21st.dev, godly, awwwards etc. | gallery browsing | Inspiration only | CLI timeout; existing Industrial Editorial identity already distinctive |
| shadcn/ui | component patterns | Reject | React stack; app is vanilla JS by governance |

## Creative directions (scored)
- A Precision Engineering (existing identity, sharpened): Originality 8, Visual 8, Relevance 9,
  Usability 9, Mobile 9, Perf 10, A11y 9, Feasibility 10 → **8.9**
- B Modern Repair Studio (warm editorial pivot): 7/7/9/8/8/9/9/7 → 7.9 — requires rebrand, breaks documented contrast evidence.
- C Cinematic Future Workshop (dark immersive 3D): 9/9/6/6/5/5/7/4 → 6.6 — perf/a11y risk, contradicts safety-first readability.
**Selected: A** — evolve the proven Bench Manual identity; spend budget on hero composition,
type scale, footer signature, card micro-motion. No palette replacement.

## Accessibility/perf budgets (unchanged targets, measured where run)
WCAG 2.2 AA tokens already contrast-documented in Design.md; reduced-motion global override in
`motion.css:40-61`; forced-colors rules retained. Lighthouse not re-run this session (honest gap).
