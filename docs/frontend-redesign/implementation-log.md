# Implementation Log — Ultimate Premium Redesign (2026-12-29)

Direction selected: A — Precision Engineering (evolve existing Industrial Editorial identity).
See `baseline-audit.md` for scoring, capability inventory and reference matrix.

## Changes (CSS + 2 surgical JS fixes, no new dependencies, no content changes)
1. `src/styles/tokens.css` — `--text-h1` max 5.25rem→5.75rem, `--text-h2` max 3rem→3.25rem.
2. `src/styles/hero.css` — neutral tone-shift hero background (same-hue gradient only);
   search `:focus-within` ring uses `--shadow-focus`; stage min-height 460px→540px (desktop);
   device 10×19.8rem→12×23.5rem; layer spread ±5.5/6.1/6rem→±7/7.5/7.5rem;
   annotation leader lines on `.diag-chip::after`; mobile device scale 0.84→0.66 (fits 12rem art).
3. `src/styles/cards.css` — CSS-only spotlight-edge adaptation: `.device-card::before` primary
   rule scaleX 0→1 on hover/focus-visible; `.card-photo` scale 1.03 on hover (fine pointer).
4. `src/styles/layout.css` — footer wordmark clamp max 3.75rem→5.5rem.
5. `src/lib/world3d.js` — hide fixed world layer (`visibility:hidden`) when hero leaves viewport;
   prevents frozen WebGL frame leaking over later sections.
6. `src/lib/illustrations.js` — **pre-existing bug fix**: removed stray bare `deviceId` argument at
   lines 129/139/148 (kind functions receive only `(s)`; `phone()` reads module `currentDeviceId`).
   Steps with kinds `wait-charge`/`force-restart`/`charge-decide` previously threw ReferenceError,
   so guide step 7 (and `a.guide-finish`) never rendered on hash navigation.

## Evidence (actually run this session)
- Baseline build: entry 366,856 B. Final build: **367,718 B** raw / 218,433 B gzip;
  lazy three 597,477 B, exploded-view 25,255 B, world3d ~4.7 KB; all gates PASS (5 MB entry).
- Screenshots before/after: `screenshots/before|after/home-{1440,390,320,1440-light}.png`
  (Playwright Chromium, local static server). 320px shot captured, no overflow seen at 390px.
- Unit: phase02 12/12, phase03 28/28, content-library 8/8.
- Playwright Desktop Chrome: home 3/3 pass; guide test **failed before fix** (deviceId
  ReferenceError, `a.guide-finish` absent), **passes after fix** (1 passed, 4.6s).
  Full 4-project suite previously timed out at 300s in this session (slow headless);
  2026-12-28 record: 81 passed. Not re-run in full — honest gap.
- 21st.dev CLI: `npx -y @21st-dev/cli@latest whoami` timed out at 60s — not connected; no paid activation.
- Blood Browser: not installed/found; Playwright+Chromium used. No Docker/OS changes.

## Known limitations (honest)
- Grey slab below hero in headless screenshots: identical in before/after; DOM probe found no
  element there (fixed WebGL canvas content / headless capture artifact). Physical-GPU check NOT RUN.
- Lighthouse not re-run; previous record mobile 64–70 / desktop 61–86 (<90 target, owner exception).
- Physical Android/iOS, screen readers, real zoom/High Contrast: NOT RUN (carried conditions).
- All guides/flows remain `PENDING_VERIFICATION`; no content, status or safety text changed.
- No deployment/upload/submission (Phase 07 not started). No React migration, no GSAP/Lenis deps.

## Addendum — Gap-resolution cycle (2026-12-29, second pass)

1. **Grey slab root-caused & fixed** (`world3d.js` clipToHero + heroIO visibility; `inline-build.mjs` minifyCss bracket bug). Final screenshots show no slab at 320/390/768/1440/1920 or scrolled states.
2. **Minifier descendant bug**: `minifyCss` stripped spaces around `[`/`]` → all `[attr] descendant` selectors dead in prod (incl. data-world handoff, reveal rules). Fixed; entry +~100 B.
3. **Image externalization**: `vite.config.js` assetsInlineLimit 100000000→0 + inliner keep/rewrite (`.webp`, `new URL("./assets/...")`). Entry 367,801→155,618 B raw / 56,009 B gzip; dist total 942,564 B. Photos verified loading in cards.
4. **Hero settled subject restored**: stage-transparency experiment reverted — CSS-3D device on opaque drafting plate is the settled visual (canvas materials wash pale under RoomEnvironment env). Leader-line chips terminate on layers in final/home-1440.png.
5. **Photo-less card plate** (`.device-card:not(.has-photo)` drafting grid) — Pixel 7 card no longer reads broken.
6. **World layer fade**: keyframe-fill → CSS transition (opacity .85 on `.is-live`).
7. **Tests**: units 12+28+8 PASS; Playwright mobile 18+18+17+17 PASS (4 projects), world3d 11 pass/9 skip; guide steps 4/6/7 screenshots + Finish→device navigation verified; axe v5 0 viol (5 states), content 0 viol (16 states).
8. **Lighthouse 13.9.1**: desktop perf 60/67 (LCP 0.4–0.7s, CLS 0), mobile perf 66 (LCP 1.7s, CLS 0); a11y/BP/SEO 100 desktop, a11y 100 mobile. ≥90 perf unmet (TBT-bound under throttling) — owner exception stands.
9. **Independent council (3 subagents)**: creative director + accessibility auditor returned; code reviewer pending at log time. Creative C1 (empty hero) fixed by item 4 above and re-screenshotted; a11y verdict 7/10 with S1/S2/M1/M3 as external-verification conditions.
10. Closure matrix: `closure-matrix-2026-12-29.md`.
