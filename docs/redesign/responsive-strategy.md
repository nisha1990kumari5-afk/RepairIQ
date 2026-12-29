# RepairIQ — Responsive Strategy (Implemented)

Date: 2026-12-22 (Phase 13; corrected and synced post-Council). Sources:
actual media queries in `src/styles/*` (re-grepped 2026-12-22 after
remediation), `docs/redesign/cdp-final-run.log` (current harness run),
`docs/redesign/qa-report.md` (Phase 9/12 runs are historical). The old
`--bp-*` documentation tokens were pruned; layout media queries below are the
only operative breakpoints.

## Breakpoint inventory (verified by grep of `src/styles/*.css`)

| Media query | Where (current lines) | Effect |
|---|---|---|
| `(min-width: 768px)` | base:241, layout:224,231,302,368 | 2-col card/feature/safety grids (feature 3-col), 3-col steps, footer 3-col, base type bump |
| `(min-width: 1024px)` | layout:248, hero:113, exploded:65 | 3-col card/safety grids; hero 2-col (text + stage, `minmax(0,1.1fr) minmax(20rem,.9fr)`, min-h 32rem); exploded wide layout |
| `(max-width: 767px)` | components:192 (mobile menu btn), interactions:178 | menu toggle replaces inline nav; pointer effects off |
| `(max-width: 639px)`, `(max-width: 1023px) and (max-height: 500px)` | hero:96, scene:248 | phone-like: compact hero, `.stage-caption`/`.hero-scroll-cue` hidden, hero-stage min-h **300px (visible)**, diag chips smaller |
| `(max-width: 1023px) and (max-height: 500px)` | hero:105, scene:259 | short landscape: tighter hero copy/padding; **`.hero-stage { display: none }`** so search stays above the fold (R1 fix) |
| `(min-width: 768px) and (min-height: 501px)` | guide:320 | guide step two-column (instructions 1.1fr + diagram .9fr); `guide.js` `ROOMY` matches 501px (R2) |
| `(max-height: 500px)` | guide:329 | short landscape: guide step forced single-column |
| `(max-width: 767px)`, `(max-width: 1023px) and (max-height: 500px)` | guide:333 | phone-like guide: compact padding, sticky bottom nav (buttons flex 1 1 0, min-h 48px, nowrap), diagram negative-margin full-bleed |
| `(prefers-reduced-motion: reduce)` | base:247, motion:40, scene:242, interactions:185 | see motion-system.md |
| `(forced-colors: active)` | base:253, components:441 | `1px solid ButtonText` on btn/icon/search-field/search-submit/search-clear/tab/card/guide-section/device-problem/suggestion; `.search-field:focus-within` 2px Highlight outline (`components.css:441-464`, runtime-checked under CDP emulation) |
| `(prefers-color-scheme: light)` | tokens:208 | light tokens pre-bootstrap only |

## Phase 02 Core Platform responsive addendum (2026-12-23)

`scripts/phase02-journey-test.py` adds an explicit overflow matrix for 7 routes
(`/`, device, no-guide problem, guided problem, guide steps 3 and 6, unguided laptop
problem) × 6 viewports (320×700, 390×844, 844×390, 768×1024, 1024×900, 1440×1000),
plus mobile touch-target checks (back link and problem action buttons ≥44px), reduced
motion and forced-colors checks on the new problem/device views, and 21 fresh
screenshots in `docs/phase-02/evidence/`. New problem view reuses the existing
single-column/two-column guide layout rules; device/problem rows wrap by flex with
44px link targets. Log: `docs/phase-02/phase02-journey.log` (90 PASS, 0 FAIL).
Old harness scope above is retained as history; it still passes (86 PASS, log
`docs/phase-02/cdp-final-run.log`).

Container `--container-max` 72rem (`tokens.css:122`); touch target 44px token
(`tokens.css:125`), 48px guide-nav buttons on phones; footer links get
`min-width: var(--touch-target)` (`layout.css:346-352`, R4). No CSS `order`
reordering: home DOM is hero → `#browse` → `#exploded` → … and guide DOM is
header → prep → safety → step → completion/notes → sources, so visual =
focus order on every width (Milestone 3 contract, preserved).

## Layouts and what the harness actually asserts (current)

Harness: `scripts/cdp-journey-test.py` (499 lines); saved run
`docs/redesign/cdp-final-run.log` (exit 0, `phase9-failures: 0 []`,
`phase9-console-and-network-errors: PASS []`, build 138,535 B). **C-4
correction:** earlier text here claimed home/grid computed-style coverage
that did not exist (the Phase 9 check only inspected `.guide-step-layout` on
guide step 3). The current harness explicitly asserts:

- **Home card grid columns** via computed style: `r3-home-grid-columns-390`
  PASS `1`, `r3-home-grid-columns-768` PASS `2`, `r3-home-grid-columns-1440`
  PASS `3` (device preview grid 1 → 2 → 3 cols at <768 / 768–1023 / ≥1024).
- **Home horizontal overflow excluding `#exploded`** (the rotated exploded
  scene extends by design and is clipped by `overflow: clip`):
  `r3-home-overflow-390x844` (`scroll 390/body 390/viewport 390`, bad `[]`),
  `r3-home-overflow-768x1024` (`758/758/768`, bad `[]`),
  `r3-home-overflow-1440x1000` (`1430/1430/1440`, bad `[]`).
- **Hero search fold** (search bottom, viewport height, hero-stage display,
  `#browse` top): `r1-hero-search-fold-844x390` PASS
  `291|390|none|453`; `r1-hero-search-fold-768x450` PASS
  `291|450|none|453` (previously search bottom 417 > 390, Browse top 904).
- **Guide step 3** computed columns + full-page overflow at 320×700, 390×844,
  844×390, 768×1024, 1024×900, 1440×1000 (2 columns only at 768×1024,
  1024×900, 1440×1000), plus 320×700 single-column layout
  (`phase9-layout-320x700`, columns 262px) and broken-image check (0).
- **Phone guide chrome**: `m3b-landscape-prep-collapsed`, landscape Next link
  visible `[80, 233, 390]`, `m3b-320-nav-height` 48; suggestions fit
  `m3b-suggestions-fit-390x844` (`5|703|844|true|5`), `320x640`
  (`5|628|640|true|5`), `844x390` (`5|378|390|true|5`). `fitListbox` now
  clamps its floor to available room on very short viewports
  (`search-ui.js:76-80`, R6).

Widths/behaviour notes:

- **320px** — single column everywhere; hero compact; guide nav buttons
  single-line 48px; diagram legible full-column; suggestions capped to
  viewport.
- **390×844** — phone portrait: menu toggle nav, collapsed prep `<details>`,
  sticky guide nav, hero stage present-but-compact (300px; scene.css phone
  rule shrinks, does not hide, stage — R5: the Milestone 3 note that phone-like
  viewports hide the stage drifted; the stage is hidden only by the
  short-landscape `max-height: 500px` rule). Home grid 1 col, no overflow.
- **844×390 (short landscape)** — phone-like by height: guide single-column,
  prep closed, hero tight, **stage hidden**, search bottom 291 ≤ 390,
  `#browse` top 453; suggestions scroll internally. After Next, step +
  diagram + sticky nav fit (step heading top 80 in current log). Known
  accepted cost: fresh guide in landscape puts prep+safety beyond one
  viewport because safety is deliberately never collapsed.
- **768×450** — short landscape tablet-width: same fold check PASS
  `291|450|none|453`.
- **768px** — tablet: 2-col card grids, 3-col how-it-works steps; guide step
  two-col only if height ≥501px (768×1024-class). Home scrollWidth 758 ≤ 768.
- **1024px** — 3-col card/safety grids; hero two-col; guide two-col (height
  permitting). Guide scrollWidth 1014 ≤ 1024.
- **1440px** — container max 72rem centred; hero two-col wide. Home
  scrollWidth 1430 ≤ 1440.

## Evidence status (honest)

- **Current (post-Council):** build 138,535 B; harness exited 0 on three
  consecutive runs on this build, final log saved as
  `docs/redesign/cdp-final-run.log`; `docs/redesign/cdp-evidence-check.log`
  adds headless runtime checks for context loss/restoration, route dispose,
  live reduced-motion toggle, forced-colors emulation and theme toggle.
- **Historical:** Phase 9 run at 139,343 B and Phase 12 rerun (first run exit 1
  on sole `keyboard-finish-destination` FAIL, rerun exit 0 — harness-timing
  flake risk remains recorded in `implementation-report.md`).

## Not verified (do not upgrade)

Visual inspection BLOCKED (Read returns no image content; Pillow raster
validity ≠ visual QA; checked-in screenshots still pre-remediation until
regenerated). Physical Android NOT RUN (C7). TalkBack/NVDA NOT RUN.
Lighthouse NOT RUN. axe-core NOT RUN. 200%/400% zoom reflow NOT RUN. **360 and
430px widths NOT TESTED** (harness probes 320, 390, 768, 844×390, 1024, 1440).
Real Windows High Contrast NOT RUN (forced-colors was CDP emulation).
Physical-GPU pixels/orientation UNPROVEN (F-3D-1; software SwiftShader
readback prints `orientation: UNPROVEN`); physical-GPU context loss/restoration
NOT RUN (headless software-GL PASS only); GPU playback/FPS NOT RUN (C1).
Guide remains `PENDING_VERIFICATION` — responsive PASS ≠ content approval.
