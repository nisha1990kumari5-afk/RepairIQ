# REPAIRIQ Phase 06 — Accessibility and Physical-Device Validation

Date: 2026-12-24/25. Automated/headless evidence only unless explicitly stated.
Physical device, real screen-reader, real browser-zoom and real Windows High Contrast
testing were **NOT RUN** — no device or assistive technology was available in this
environment. No hardware/AT claim is made.

> **Historical Phase 06 snapshot (2026-12-24/25).** The app now ships 5 guides
> (the iPhone 13 guide has 7 steps, not 6) and 2 diagnostic flows. Current content
> accessibility evidence is `docs/content/evidence/axe-content-report.json` (16
> route/theme states: 0 violations; 13 guide states with `color-contrast` incomplete
> on illustration SVG text, 64 nodes) and the re-run
> `docs/phase-06/evidence/axe/axe-report.json` (11 states, 0 violations, 32 incomplete
> nodes; the iPhone guide step 7 route replaces step 6). Phase 06 numbers below remain
> as recorded for that phase.

## 1. Standalone axe-core audit (new in Phase 06)

- Tool: **axe-core 4.10.2** standalone (`axe.min.js` fetched from
  `https://unpkg.com/axe-core@4.10.2/axe.min.js` into
  `docs/phase-06/evidence/axe/`, **not** a project dependency and not shipped).
- Runner: `scripts/phase06-axe-check.py` (headless Chrome 159, CDP, viewport 390×844;
  test harness uses the Python `websocket-client` package already used by earlier
  journey scripts and system Chrome path; exits non-zero if any violation is found).
- Output: `docs/phase-06/evidence/axe/axe-report.json` (incomplete nodes include
  selectors/failureSummary), log `docs/phase-06/logs/final-axe.log`.
- Routes/states tested (11): home dark, home light, device, problem-guided,
  problem-unguided, guide step 1, guide step 6, diagnostic question, diagnostic stop
  outcome (`.../diagnose/y`), diagnostic service outcome
  (`.../diagnose/n/n/none/still/y/still`), not-found.
- Rules evaluated: **104** registered axe rules per route (default rule set; WCAG +
  best-practice tags included). Result: **0 violations on all 11 route/theme states**.
- Gaps (honest): single mobile viewport 390×844, initial page states only, only home
  tested in light theme; open combobox suggestions, validation error state, desktop
  layout and other outcomes are not axe-scanned. These remain part of manual review.
- Passes: 36–45 rules per route depending on page content.
- Incomplete (needs human review, not violations): `color-contrast` on home dark (11
  nodes), home light (11 nodes), guide step 1 (5 nodes), guide step 6 (5 nodes) — axe
  could not determine contrast automatically over complex/canvas/composited backgrounds.
  Existing design contrast was measured numerically in earlier design docs; manual
  contrast check remains recommended during human QA.
- Initial-load reduced-motion + first-intent scene initialisation is source-reviewed and
  covered indirectly (static fallback CSS, `final-evidence.log` live reduced-motion toggle
  after scene init); it is not directly asserted on a cold load — manual review item.
- This does not prove complete WCAG conformance; Lighthouse accessibility 100 and axe 0
  violations are automated subsets. Real assistive-technology testing remains NOT RUN.

## 2. Automated regression evidence on the final build (exit 0)

| Check | Result | Log |
|---|---|---|
| Phase 02 journey (keyboard combobox/tabs, focus, dialog removed check, keyboard device-card activation, forced-colors tab cue, overflow, headings, touch-style computed checks, console/network clean) | **89 PASS / 0 FAIL** | `logs/final-phase02-journey.log` |
| Phase 03 journey (diagnostic fieldset/legend/radios, focus heading, live region, error association, stop visibility, 844×390 landscape first viewport, 7-route overflow, console/network clean) | **87 PASS / 0 FAIL** | `logs/final-phase03-journey.log` |
| Legacy journey (mobile hierarchy, focus, reachability, reduced motion, no-WebGL fallback, widths, console/network clean) | **86 PASS / 0 FAIL** | `logs/final-legacy.log` |
| Phase 05 journey (heading order per route, 360/430/640/320 width sweeps, zoom-width equivalents, 320×200 short case, safety/stop visibility, honest statuses, no-photo copy, console/network) | **44 PASS / 0 FAIL** | `logs/final-phase05-journey.log` |
| CDP evidence (WebGL context loss/restore/route disposal, live reduced-motion toggle, forced-colors search, theme toggle state) — headless software GL | **12 PASS / 0 FAIL** | `logs/final-evidence.log` |
| GL readback (1440/1024/390) — software GL | **4 PASS / 0 FAIL**, `orientation: UNPROVEN` | `logs/final-gl.log` |
| Lighthouse accessibility category (all 6 tested routes + desktop home) | **100** on every route | `evidence/lighthouse/final-*.json` |
| Lighthouse best-practices / SEO (all tested routes) | **100** on every final route (transient stalled run exception disclosed) | same |

Note: Phase 02 journey count changed 90 → 89 because the 5 synthetic dead-dialog checks
were removed with the unreachable dialog code and 4 real checks were added (no dead
dialog, card keyboard-focusable, card Enter activation, card Space activation); all
safety/accessibility assertions were retained. Evidence/GL scripts now send one
synthetic user-intent event before exercising the lazily-initialised WebGL scene.

## 3. Responsive / zoom-equivalent coverage (headless emulation)

- Widths covered across journeys: 320, 360, 390, 430, 640, 768, 820, 844×390 landscape,
  1024, 1440; short height 320×200 and 844×390; scrollWidth ≤ innerWidth assertions and
  element-level overflow scans.
- 200%/400% zoom is approximated only by CSS-width breakpoint coverage (640/320 px);
  real browser zoom UI was **NOT RUN**.

## 4. NOT RUN — human / device validation required

Recorded explicitly as **NOT RUN — HUMAN/DEVICE VALIDATION REQUIRED**:

| Area | Status | Reason |
|---|---|---|
| Physical Android browser (Chrome) and low-end Android | NOT RUN | no device attached (`adb` unavailable previously); no physical test hardware in this environment |
| iOS Safari physical | NOT RUN | no iOS device |
| TalkBack | NOT RUN | no Android device/emulator with TalkBack |
| NVDA / VoiceOver | NOT RUN | not installed / no macOS/iOS device |
| Real Windows High Contrast mode | NOT RUN | CDP forced-colors emulation only; OS setting not changed |
| Real browser 200% / 400% zoom UI | NOT RUN | emulated CSS widths only |
| Physical GPU pixels / orientation / FPS / context-loss | NOT RUN | SwiftShader software GL only; `orientation: UNPROVEN` |
| Real screen-reader announcement of live regions | NOT RUN | DOM/CDP verified only |
| Standalone axe-core | **RUN** (0 violations; 1 incomplete class) | see §1 |

### Reproducible manual checklist for the human tester

1. **Physical Android (Chrome) / iOS (Safari)** — load the local dev/preview build on a
   real phone; check portrait 390×844 and landscape 844×390, a short screen if possible:
   search (“iPhone 13”, “charging port”, no results), category tabs, device page,
   guided problem, unguided problem honest state, guide steps 1–6 + Finish, diagnostic
   entry through a stop outcome and a service outcome, browser Back/Forward/refresh
   on deep links, toggle theme, rotate device, verify no horizontal scroll, 44px touch
   targets, sticky prev/next bar does not cover content, hero WebGL upgrades after first
   touch/scroll and falls back cleanly if WebGL unavailable.
2. **TalkBack (Android Chrome)** — complete the same journey: headings announced in
   order, question text + radio checked state announced, Continue-without-selection error
   announced and associated, outcome body announced, focus lands on state heading on
   each question/step/outcome, search status and diagnostic `#diag-live` announcements.
3. **NVDA (Windows desktop, Chrome/Edge/Firefox)** — same journey + keyboard-only
   operation (Tab/Shift+Tab, Enter/Space on device cards, combobox arrows/Enter/Escape,
   skip link, guide next/prev/Finish, no keyboard trap); verify route focus and live region.
4. **Real Windows High Contrast** — enable Settings → Accessibility → Contrast themes;
   verify visible focus ring, button/card/tab/search borders use system colors, selected
   tab cue is not color-only.
5. **Real browser zoom 200% / 400%** — set browser zoom at 1280×800 and 390×844 class
   screens; verify no clipping/overlap, reflow to single column, menus/search usable.
6. Record the real device/browser/OS version, tester name and date with results. Do not
   mark these passed until actually performed.
