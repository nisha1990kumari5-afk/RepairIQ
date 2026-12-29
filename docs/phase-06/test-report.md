# REPAIRIQ Phase 06 — Test and Evidence Report

Date: 2026-12-24/25. All commands run from `C:\Users\Nagendra\Desktop\RepairIQ` on
Windows with Node 24.19.0, Python 3.13.7, Chrome 159.0.8154.113. Logs in
`docs/phase-06/logs/`. Headless software-GL/CDP results are not physical-device,
screen-reader or human proof.

## 1. Baseline vs final regression results

| Command | Baseline exit / result | Final exit / result | Final log |
|---|---|---|---|
| `npm run build` | 0 — 153,466 B | 0 — **149,230 B** | `final-build.log`, `reproducible-build.log` |
| `node scripts/phase02-unit-test.mjs` | 0 — 12 passed | 0 — **12 passed** | `final-phase02-unit.log` |
| `node scripts/phase03-unit-test.mjs` | 0 — 24 passed | 0 — **24 passed** | `final-phase03-unit.log` |
| `python -I -u scripts/phase03-journey-test.py` | 0 — 87 PASS / 0 FAIL | 0 — **87 PASS / 0 FAIL** | `final-phase03-journey.log` |
| `python -I -u scripts/phase02-journey-test.py` | 0 — 90 PASS / 0 FAIL | 0 — **89 PASS / 0 FAIL** | `final-phase02-journey.log` |
| `python -I scripts/cdp-journey-test.py` | 0 — 86 PASS / 0 FAIL | 0 — **86 PASS / 0 FAIL** | `final-legacy.log` |
| `python -I scripts/cdp-evidence-check.py` | 0 — 12 PASS / 0 FAIL | 0 — **12 PASS / 0 FAIL** | `final-evidence.log` |
| `python -I scripts/gl-readback-check.py` | 0 — 4 PASS / 0 FAIL, `orientation: UNPROVEN` | 0 — **4 PASS / 0 FAIL**, `orientation: UNPROVEN` | `final-gl.log` |
| `python -I -u scripts/phase05-journey-test.py` | 0 — 44 PASS / 0 FAIL | 0 — **44 PASS / 0 FAIL** | `final-phase05-journey.log` |
| `python -I scripts/phase06-axe-check.py` | not run | 0 — **0 violations**, 11 route/theme states, 104 rules (exits non-zero on violation) | `final-axe.log`, `evidence/axe/axe-report.json` |
| `python -I scripts/phase06-validate-rc.py` | not run | 0 — RC PASS | `release-candidate-validation.log` |
| `python -I scripts/phase06-capture-evidence.py` | not run | 0 — 12 screenshots | `final-screenshots.log` |

All journey suites report zero console errors and no external network requests.
Static checks: `npm ls --depth=0` → only `vite@7.3.8` (`final-deps.log`); `dist/`
contains only `index.html`; source scan finds only one comment mentioning `innerHTML`
(`src/lib/illustrations.js`, no sink); artifact has no `innerHTML`; external URL strings
in artifact: only SVG namespace and Apple Support `https://support.apple.com/en-us/108805`;
largest source file `src/lib/scene.js` 475 lines (<500).

## 2. Test-harness changes made in Phase 06 (documented, not silent)

1. **Dead dialog removal** (`scripts/phase02-journey-test.py`): removed 5 synthetic
   assertions that dispatched `repairiq:open-dialog` to the unreachable `<dialog>` and
   added 4 real assertions: no dialog markup remains, device card is keyboard-focusable,
   Enter activates navigation to the device page with heading focus, Space activates the
   same. Count 90 → 89; all accessibility/safety assertions retained.
2. **Lazy scene upgrade** (`scripts/cdp-evidence-check.py`, `scripts/gl-readback-check.py`,
   `scripts/cdp-journey-test.py`): added one synthetic `pointerdown` (or wait for
   `failed` fallback in the no-WebGL check) after page load so the scene initialises as a
   real user interaction would. All WebGL lifecycle/fallback/readback assertions remain
   and pass (12/12, 4/4, legacy 86/86).
3. New Phase 06 scripts (not shipped): `phase06-lighthouse.py`, `phase06-axe-check.py`,
   `phase06-capture-evidence.py`, `phase06-validate-rc.py`.

No safety, accessibility or regression assertion was weakened or deleted for working
features.

## 3. Lighthouse (Lighthouse 13.9.1; details in `performance-remediation.md`)

- Baseline: home 66 mobile / 69 desktop; routes 62–74 mobile; a11y/BP/SEO 100.
- Final mobile: home 68, device 65, problem 64, guide 67, diagnostic question 65,
  diagnostic stop outcome 70; a11y/BP/SEO 100 (except one stalled diagnostic-question
  run at SEO 91, rerun 100; outlier disclosed).
- Final desktop home: **87** (a11y/BP/SEO 100).
- Target ≥90 **NOT met**; condition remains open. Environment run-to-run variance and
  a bare-page control (81 / 97 mobile, 100 desktop) disclosed in the performance report.

## 4. Evidence captured and inspected

- 12 fresh final-build screenshots in `docs/phase-06/evidence/screenshots/`
  (home dark 390/1440, home light 1440, device 390, guided/unguided problem 390, guide
  step 1 390, guide step 3 landscape 844×390, diagnostic question/stop/service 390,
  404 390); inspected in-session: honest pending banners, empty state, stop/service
  outcome styling, landscape header, light/dark themes render without clipping.
  An initial capture used an invalid diagnostic trail (`/diagnose/s/y`) and was corrected
  to the real answer trail `/diagnose/y` before final evidence; the corrected captures
  show the actual Stop and Service outcomes.
- Latest Phase 05 screenshots also opened/inspected for baseline continuity.
- Release candidate validated locally: one file, 149,230 B, SHA-256 `d306c374…`,
  deterministic double rebuild identical; no network/deploy call made.

## 5. Not run (never claim as passed)

Physical Android/iOS browsers, low-end Android, TalkBack, NVDA, VoiceOver, real browser
200%/400% zoom UI, real Windows High Contrast, physical-GPU pixels/orientation/FPS,
real screen-reader live-region announcements, and end-to-end Embarko deployment path
(Phase 07 only). Software GL readback remains `orientation: UNPROVEN`.
