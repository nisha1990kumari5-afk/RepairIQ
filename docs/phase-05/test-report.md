# REPAIRIQ Phase 05 — Test and Evidence Report

Date: 2026-12-24. All commands from project root, Windows, Node + headless Chrome (CDP).
Headless/software-GL evidence is not physical-device, screen-reader, or human proof.

## Baseline (before Phase 05 source edits) — `docs/phase-05/logs/baseline-*.log`

| Command | Exit | Result |
|---|---|---|
| `npm run build` | 0 | 153,255 B single `dist/index.html` |
| `node scripts/phase02-unit-test.mjs` | 0 | 12 passed |
| `node scripts/phase03-unit-test.mjs` | 0 | 24 passed |
| `python -I -u scripts/phase03-journey-test.py` | 0 | 87 PASS / 0 FAIL |
| `python -I -u scripts/phase02-journey-test.py` | 0 | 90 PASS / 0 FAIL |
| `python -I scripts/cdp-journey-test.py` | 0 | 86 PASS / 0 FAIL |
| `python -I scripts/cdp-evidence-check.py` | 0 | 12 PASS / 0 FAIL |
| `python -I scripts/gl-readback-check.py` | 0 | 4 PASS / 0 FAIL, `orientation: UNPROVEN` |

No pre-existing failures. Repository is not a git repository (no commit/deploy).

## Final (after Phase 05 fixes + Council remediation, build 153,466 B) — `docs/phase-05/logs/final-*.log`

| Command | Exit | Result |
|---|---|---|
| `npm run build` | 0 | **153,466 B** ≤153,600 gate (134 B headroom); >150,000 preferred threshold (multi-part path, Phase 06) |
| `node scripts/phase02-unit-test.mjs` | 0 | 12 passed |
| `node scripts/phase03-unit-test.mjs` | 0 | 24 passed |
| `python -I -u scripts/phase03-journey-test.py` | 0 | **87 PASS / 0 FAIL**, console/network PASS |
| `python -I -u scripts/phase02-journey-test.py` | 0 | **90 PASS / 0 FAIL**, console/network PASS |
| `python -I scripts/cdp-journey-test.py` | 0 | **86 PASS / 0 FAIL** |
| `python -I scripts/cdp-evidence-check.py` | 0 | 12 PASS / 0 FAIL (headless software GL) |
| `python -I scripts/gl-readback-check.py` | 0 | 4 PASS / 0 FAIL, `orientation: UNPROVEN` (SwiftShader) |
| `python -I -u scripts/phase05-journey-test.py` | 0 | **44 PASS / 0 FAIL** (new this phase; strengthened after Council evidence review — was 34 checks in first run) |
| `python -I scripts/phase05-lighthouse.py` | 0 | Perf 69 / A11y 100 / BP 100 / SEO 100 (default, home route); desktop preset Perf 68 / others 100 — single-run variance noted in performance-report.md |

Exit codes are recorded as the final line of each final log (`exit:0`).

No assertion was deleted or weakened. Phase 02/03 journey scripts unchanged.
Phase 05 script (`scripts/phase05-journey-test.py`) adds: build-size/dist
guards, heading-order per route (home/device/problem/unguided/guide/desktop-guide/
diagnostic question+stop/404, exactly-one-h1), width-breakpoint sweeps incl.
360/430, zoom-width equivalents 640/320 and a 320×200 short-height case
(element-level overflow scan at 360/430 on guide/problem), safety/stop visibility,
diagnostic-stop no-guide-link + specific stop text, status-element pending-text,
no-photo-input and honest-photo-copy checks, console/external-request capture.
Width sweeps are breakpoint coverage, not real browser-zoom proof.
One Council-remediation regression was caught and resolved: a stop note on
diagnostic Q `w` broke `p3-landscape-844x390-usable` (first answer below the
fold); the `w` note was reverted with rationale recorded (P5-14), Q `d` kept its
stop note, and the full suite was rerun green. Test scripts are not shipped.

## Fresh screenshots (final build, inspected in-session)

`docs/phase-05/evidence/`: `problem-390.png`, `guide-step1-390.png`,
`guide-step6-390.png`, `diagnostic-stop-390.png`, `diagnostic-stop-390-final.png`.
Inspected: hierarchy, pending-status banners, safety/stop visibility, heading
visuals after P5-01 (h2 renders at prior h3 size/font in guide sections;
diagnostic question heading now sans/semibold — intended consistency, Council F4),
no clipping/overflow at 390 px. Phase 02/03 journey runs also regenerated their
evidence PNGs from the final build by their existing design.

## NOT RUN (explicit)

Real screen readers (TalkBack/NVDA/VoiceOver); physical Android/iOS (`adb` absent,
no device); physical-GPU pixels/orientation/FPS; real browser 200%/400% zoom UI
(CSS-width breakpoint coverage only, incl. 320×200 short-height case); real Windows
High Contrast (forced-colors emulation only); standalone axe-core (not installed;
Lighthouse a11y subset, home route only); human
V-1/S-2 or diagnostic sign-off (packet prepared, no reviewer performed review);
Embarko multi-part deployment (Phase 06, unauthorized here). Heap/long-session
profiling not run (source inspection only).
