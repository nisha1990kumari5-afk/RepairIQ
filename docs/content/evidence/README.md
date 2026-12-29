# Content-Library Evidence Index (2026-12-26)

Every log below starts with a `sha256sum` line for the artifact it ran against:
`dist/index.html` = **153,288 bytes**, SHA-256
`006c222184d41a0c2f0a230a8c4b04bd2e1aa455923331b9eb14ddfe57c6416b` (after the
2026-12-26 content-library Council remediation). No upload/deploy/publish/submission
artifact exists; headless evidence is not physical-device, screen-reader or human
verification.

| File | What it is |
|---|---|
| `phase02-unit.log` | Phase 02 unit tests: 12 passed |
| `phase03-unit.log` | Phase 03 unit tests: 28 passed (incl. Galaxy flow, iPhone slow-branch/Q `f` pins) |
| `content-library-unit.log` | Content-library unit tests: 8 passed |
| `phase02-journey.log` | Phase 02 browser journey: 89 PASS / 0 FAIL |
| `phase03-journey.log` | Phase 03 browser journey: 87 PASS / 0 FAIL |
| `phase05-journey.log` | Phase 05 browser journey: 44 PASS / 0 FAIL |
| `cdp-journey.log`, `legacy-cdp-journey.log` | Legacy CDP journey: 88 PASS / 0 FAIL (same run) |
| `content-library-journey.log` | Content-library journey: **59 PASS / 0 FAIL** (per-step progress/illustration/status, Galaxy live-region text) |
| `cdp-evidence-check.log`, `cdp-evidence.log` | CDP evidence checks: 12 PASS / 0 FAIL (same run) |
| `gl-readback-check.log`, `gl-readback.log` | SwiftShader GL readback: 4 PASS / 0 FAIL, `orientation: UNPROVEN` (same run) |
| `phase06-axe-check.log`, `axe-check.log` | axe-core 4.10.2 (Phase 06 routes): 0 violations, 11 route/theme states, 104 rules; 32 `color-contrast` incomplete nodes |
| `content-library-axe.log`, `axe-content-check.log`, `axe-content-report.json` | axe-core 4.10.2 on **16** guide/diagnostic states (incl. 2 light-theme guide states): 0 violations, 104 rules; 13 guide states report `color-contrast` incomplete on illustration SVG `<text>` (64 nodes) for manual review |
| `guide-*-step1-390x844.png` | Five guide step-1 screenshots (390×844) |
| `diag-galaxys23-*.png` | Galaxy diagnostic question 1, stop and service outcome screenshots |

`docs/phase-06/evidence/axe/axe-report.json` and `docs/content/evidence/axe-content-report.json`
are the fresh machine-readable axe outputs. `docs/phase-02/evidence/guide-step3-390x844.png`,
`docs/phase-02/evidence/guide-step7-completion-1024x900.png` and
`docs/phase-05/evidence/guide-step7-390.png` were refreshed by the Phase 02/05 journeys.
