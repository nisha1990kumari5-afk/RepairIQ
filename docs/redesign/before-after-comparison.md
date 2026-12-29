# RepairIQ Before/After Comparison

Date: 2026-12-22
Scope: Evidence comparison for the redesign. Baseline and earlier phase results are historical records. The Phase 9 build and CDP results below were independently rerun on 2026-12-22 and are now **historical**: the post-Council remediation build is **138,535 B** (current record in `qa-report.md` and `docs/redesign/cdp-final-run.log`).

## Evidence labels

| Label | Meaning |
|---|---|
| Recorded baseline | Earlier successful result preserved in `docs/redesign/baseline-report.md`. |
| Reported historical | Phase 7 or Phase 8 result recorded by another agent or session. |
| Independently rerun | Build or browser result observed in the current session. |
| Source inspected | Current implementation read directly from source. |
| Not run | Validation not performed in this session. |

## Build size comparison

| Checkpoint | Exact `dist/index.html` bytes | Evidence status | Associated CDP result |
|---|---:|---|---|
| Phase 1 baseline | 129636 | Recorded baseline | Historically passed with `m3-fails: 0`, `m3b-fails: 0`. |
| Phase 7 | 138612 | Reported historical | Reported passed with `m3-fails: 0`, `m3b-fails: 0`. |
| Phase 8 agent | 139343 | Reported historical | Agent reported zero assertion failures. Not independently verified then. |
| Current Phase 9 | 139343 | Independently rerun: PASS | Fresh expanded CDP run exited 0 with `phase9-failures: 0 []`. |

The current build is 9707 bytes larger than the recorded baseline and 14257 bytes below the 153600-byte limit.

## Before/after evidence matrix

| Area | Before | Current verified state |
|---|---|---|
| Build | Passed at 129636 bytes in the recorded baseline. | Independently rerun at 139343 bytes. PASS. |
| CDP journey | Earlier expanded run timed out before assertions. | Corrected expanded run passed all assertions with no collected console/network errors. |
| Finish Guide | Final-step behavior lacked explicit current assertions. | Destination, Previous/Finish Guide links, completion ordering, keyboard focus, activation, and history passed. |
| Responsive layout | Earlier baseline covered emulated viewports. | Computed one/two-column layouts and overflow passed at 320, 390, 844×390, 768, 1024, and 1440 emulated widths. Visual inspection remains not run. |
| Safety and completion | Safety content was preserved in source. | Safety visibility, completion ordering, reduced-motion content, and no-WebGL guide usability passed in the current run. |
| WebGL | Baseline identified restoration and lifecycle risks. | Initial status and forced no-WebGL fallback passed. Context loss/restoration remains NOT RUN. |
| Lighthouse and axe-core | NOT RUN. | NOT RUN. |
| Physical Android, TalkBack, NVDA | NOT RUN. | NOT RUN. |
| Visual inspection | No visual approval claimed. | `Read` returned no image content for PNG and JPEG attempts in this session and in the Maestro tester review. Coarse ASCII raster output was insufficient for design or readability assessment. Pillow validated all 18 fresh PNG files, but raster validation is not visual approval. **BLOCKED: visual QA has not passed.** |

## Interpretation

The current build passes the size limit, and the fresh CDP journey exits 0 with all assertions passing and no collected console/network errors. The earlier timeout was a harness defect: expected route hashes omitted `#`. Final-step assertions also needed to reflect the implemented Previous and Finish Guide links and real keyboard navigation.

The successful run does not establish visual approval, physical-device behavior, screen-reader coverage, Lighthouse results, axe-core results, or WebGL context restoration. Phase 9 remains open for those checks and the later independent reviews.

## Current validation output

```text
npm run build
✓ 25 modules transformed.
✓ built in 1.09s
inline-build: dist/index.html = 139343 bytes (136.08 KB) after inlining
inline-build: PASS — single-file output within 150KB, dist/assets removed.

python -I scripts/cdp-journey-test.py
CDP_EXIT_CODE=0
phase9-failures: 0 []
phase9-console-and-network-errors: PASS []
Evidence screenshots: C:\Users\Nagendra\AppData\Local\Temp\repairiq-phase9-screenshots-fl0yz5yd

Pillow 11.3.0 validation: generated PNG files = 18
RASTER_VALIDATION: PASS 18/18; visual inspection NOT PERFORMED
```

## Checks not run

```text
Lighthouse: NOT RUN
axe-core: NOT RUN
Physical Android: NOT RUN
TalkBack: NOT RUN
NVDA: NOT RUN
WebGL restoration: NOT RUN
Visual inspection: BLOCKED — `Read` returned no image content for PNG and JPEG attempts in this session and in the Maestro tester review. Pillow validated all 18 fresh PNGs, but coarse ASCII raster fallback output was insufficient for design or readability assessment.
```

## Downstream context

- Use `docs/redesign/qa-report.md` for the detailed Phase 9 status record and `docs/redesign/baseline-report.md` for the historical baseline.
- The fresh CDP journey exited 0 with zero failures. Earlier timeout output and Phase 8 agent-reported counts are not the current result.
- Finish Guide behavior and computed responsive layouts passed in the current CDP run.
- Lighthouse, axe-core, physical Android, TalkBack, NVDA, WebGL restoration, and visual inspection remain not run.
- This session modified only `docs/redesign/qa-report.md` and `docs/redesign/before-after-comparison.md`. It did not modify `scripts/cdp-journey-test.py`. The requested build and CDP commands generated `dist/index.html` and temporary screenshots. A temporary JPEG created during fallback inspection was removed. No application source, dependencies, or orchestration state were edited.
