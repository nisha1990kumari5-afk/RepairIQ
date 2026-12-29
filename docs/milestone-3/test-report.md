# Milestone 3 Test Report — Illustrated Guides, Mobile Hierarchy, Animation Lifecycle

Date: 2026-12-20. Method: CDP headless-Chrome device emulation (NOT real-device).
Full log of the final run: `docs/milestone-3/harness-run.log` (exit 0).

## Baseline (before changes)
- `npm run build` PASS — `dist/index.html` = 93,682 bytes (single-file, gate 153,600).

## Final
- `npm run build` PASS — `dist/index.html` = **106,328 bytes (103.84 KB)**,
  `dist/assets` removed, single-file under the 153,600-byte gate (47.2 KB spare).
- Harness: `python scripts/cdp-journey-test.py` — **exit 0**, all checks PASS.

### Existing journey (regression) — PASS
device route, guide open, step 2 hash + focus on step title, browser
back/forward, direct step-6 load with completion panel, unknown route,
malformed route (`#/%E0%A4%A`).

### M3 illustration checks — 6/6 PASS
- Each step renders an inline-SVG with `role="img"` aria-label >20 chars
  and caption >20 chars; safety section not inside `<details>`.
- Per-step `getBBox()` assertions: 0 text nodes outside the 320×200
  viewBox, 0 overlapping text pairs.
- SVG label font 0.86rem (mid 0.76, markers 0.8): ~13.2px at 390,
  ~11.9px at 360, ~10.2px at 320.
- Rendered screenshots inspected (read tool): `docs/milestone-3/step-1..6-mobile-390.png`.

### M3 mobile checks — ALL PASS
- Step 6 order at 390px (DOM = visual = focus order, no CSS `order`):
  head (101) < prep summary (618) < safety (734) < engine (1790) <
  completion (2986) < sources (3484).
- Prep disclosure closed at 390px; safety/stop conditions never collapsed.
- Search suggestions ("battery", 5 options) fit the viewport and all 5 are
  hit-testable after `scrollIntoView` inside the list:
  - 390×844: bottom 689 ≤ 844, 5/5 hits
  - 320×640: bottom 627 ≤ 640, 5/5 hits
  - 844×390: bottom 378 ≤ 390, 5/5 hits (search form scrolled to top)
- Home: categories follow hero visually AND in the DOM (`#browse` before
  `#exploded` in index.html); hero stage display none on phone-like viewports.
- #home-view display none on guide route (regression guard for `[hidden]`).
- Next step at 390px lands on the new step heading (title top = 76px;
  single scroll offset; was scrollY 0 with title ~1779px).
- Route focus: home hash change → `#hero-title`; opening a guide →
  `#guide-heading`; step move → `.guide-step-title`; device/404 unchanged.
- Brand link `.brand` → `#/` shows home (was `#site-header` → not-found).
- 320px nav buttons single line (48px high; were wrapped 60px).
- Landscape phone 844×390: prep disclosure closed, stage none, guide
  DOM order; after Next title top = 76px, diagram top = 210px < vh 390.
  Fresh engine top = 1164 (prep summary + full safety are above it).
- Widths (scrollWidth <= innerWidth): 320/320, 390/390, 768/758,
  1024/1014, 1440/1430 — no horizontal overflow.
- Global smooth scrolling removed (`html { scroll-behavior }` deleted;
  section jumps and search submit use instant `behavior:'auto'`).

### Animation / lifecycle checks
- Shared IntersectionObserver, `refreshReveals()` after every route
  render, detached-target pruning, reduce-motion toggle disconnects +
  nulls + recreates the observer; reveal-hidden CSS gated on
  `html.reveal-ready` (only added after a live observer exists).
- Contrarian verified in CDP: reveals under no-preference, reduced
  toggle on/off, reduced-direct; no runtime exceptions.
- Headless default here reports reduced motion, so the automated harness
  covers the reduced-motion path; non-reduced motion was CDP-checked by
  reviewers (not visually recorded on a device).

## Harness infrastructure fixes (pre-existing bugs, not app code)
- Server spawn used `python3` shim → exit 9009; changed to `python`.
- Default Chrome profile ignored the debugging port when Chrome was
  already running; harness uses a fresh temp `--user-data-dir`.
- Fixed 4s sleep replaced with a poll (page server + CDP, up to 20s).
- Added `Runtime.enable` + EVAL-ERR diagnostics.
- Screenshot loop loads `about:blank` before each guide URL because
  same-hash `Page.navigate` is a no-op (stale home screenshots).

## NOT tested / unavailable (do not claim as passed)
- Physical Android device: **NOT RUN** (`adb` not available on this machine).
- TalkBack / NVDA screen-reader task test: **NOT RUN**.
- Lighthouse / axe-core: **NOT RUN** (not installed; Vite-only policy).
- 360px / 430px: not separately probed (CSS matches the 390 band; label
  size at 360 computed by reviewer at 11.9px).
- Soft keyboard over search suggestions: **NOT TESTED**.
- 200% / 400% zoom/reflow: NOT TESTED.
- Dialog no-`showModal` fallback: still untested (unchanged).
- Non-reduced-motion reveal animation visually: not recorded (headless
  defaults to reduce; CDP-checked by reviewer only).

## Evidence
- Per-step diagrams: `docs/milestone-3/step-{1..6}-mobile-390.png`
- Mobile home/categories: `docs/milestone-3/home-mobile-390.png`,
  `docs/milestone-3/browse-mobile-390.png`
- View screenshots: `docs/maestro/evidence/guide-{desktop-1440,mobile-390,mobile-320,tablet-768,1024}.png`
- Harness log: `docs/milestone-3/harness-run.log`
- Council verdicts: `docs/council/milestone-3-verdict.md`
