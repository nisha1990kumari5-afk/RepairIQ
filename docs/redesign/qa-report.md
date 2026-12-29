# RepairIQ Phase 9 QA Report

Date: 2026-12-22
Scope: Phase 9 CDP harness correction and browser verification. Fresh build and browser results below were independently rerun in this session. Application source was not changed.

## Task Report

The build and expanded CDP journey now pass. The earlier timeout was caused by expected route hashes missing `#` in the harness. Two final-step assertions also needed correction to match the implemented Previous/Finish Guide behavior and real keyboard navigation.

## Phase 9 validation output (historical — 2026-12-22, build 139,343 B)

Superseded by the post-Council validation below; kept as a dated record.

```text
npm run build
✓ 25 modules transformed.
✓ built in 1.09s
inline-build: dist/index.html = 139343 bytes (136.08 KB) after inlining
inline-build: PASS — single-file output within 150KB, dist/assets removed.

python -I scripts/cdp-journey-test.py
CDP_EXIT_CODE=0
build-size: 139343 bytes; limit: 153600
build-single-file-size: PASS 139343
webgl-status: hero-canvas=ready,animation=false|explode-canvas=ready,animation=false
phase9-console-and-network-errors: PASS []
screenshots-dir: C:\Users\Nagendra\AppData\Local\Temp\repairiq-phase9-screenshots-fl0yz5yd
phase9-failures: 0 []

Pillow 11.3.0 fresh screenshot validation
generated PNG files: 18
RASTER_VALIDATION: PASS 18/18; visual inspection NOT PERFORMED
```

## Post-Council validation (current — 2026-12-22, build 138,535 B)

Current build: `dist/index.html` = **138,535 B** (limit 153,600 B; headroom
15,065 B). Logs stored in `docs/redesign/`: `cdp-final-run.log`,
`cdp-evidence-check.log`, `gl-readback.log`. These figures come from the
stored logs of Work Order C, not from a re-run in this documentation pass.

### Journey harness (`scripts/cdp-journey-test.py`, 499 lines)

> Final verification found harness-only hash-vs-render races (`a3-suggestion-mouse-click` 1/4, `keyboard-search-enter` 1/3). All hash-only `wait_for`s now also wait for rendered state; three consecutive runs after the fix exited 0 on 138,535 B, and `cdp-final-run.log` was refreshed.

- Fresh full run exit 0 on 138,535 B (`cdp-final-run.log`):
  `phase9-failures: 0 []`, `phase9-console-and-network-errors: PASS []`,
  `webgl-status: hero-canvas=ready,animation=false|explode-canvas=ready,animation=false`.
- Three consecutive harness runs exited 0 on this build; the final run's log is
  the one saved.
- New/updated checks (all PASS in the saved log):
  - `ui-f1-cross-category-submit-click` + `ui-f1-cross-category-submit`
    (`tab=laptops`, MacBook Air present, status `Showing 1 device for
    “macbook”`, focus `browse-title`).
  - `ui-f2-browse-clear` (clears search, restores 3 phones).
  - `a3-combobox-closes-on-tab-away` + `a3-suggestion-mouse-click`.
  - `f-arch-11-step-canonical` (out-of-range step hash replaced with
    `/steps/6`; progress "Step 6 of 6").
  - `r1-hero-search-fold-844x390`: `291|390|none|453` and
    `r1-hero-search-fold-768x450`: `291|450|none|453` (search bottom, viewport
    height, stage display, `#browse` top).
  - `r3-home-grid-columns-390/768/1440` PASS `1`/`2`/`3`;
    `r3-home-overflow-390x844/768x1024/1440x1000` PASS excluding `#exploded`.
  - Existing journey, illustrations/physics, routes, focus, suggestions-fit,
    layout/overflow at 320×700…1440×1000, reduced-motion static, no-WebGL
    fallback all still PASS.
- Harness screenshots are written to fresh temp directories, not the repo.

### Evidence script (`scripts/cdp-evidence-check.py`, 379 lines)

Exit 0, 0 failures (`cdp-evidence-check.log`); headless Chrome `--disable-gpu`
(software GL), localhost ports 14174/19262:

| Check | Result | Notes |
|---|---|---|
| `webgl-baseline-ready` | PASS | hero + explode ready |
| `webgl-context-lost-fallback` | PASS | both lost, `isLost=true`, fallbacks `block`, canvases hidden |
| `webgl-context-restored-ready` | PASS | both ready, `isLost=false` |
| `webgl-route-dispose` | PASS | device route: both disposed, home hidden, GL lost after dispose |
| `reduced-live-toggle-static` | PASS | 19 reveals visible/opaque, hero animation `none`, `--explode` 1 |
| `reduced-live-scroll-ignored` | PASS | `explode=1` while reduced |
| `reduced-live-toggle-resumes-scroll` | PASS | atTop 0.000, duringScroll anim true, afterScroll 0.945 |
| `forced-colors-search-outline` | PASS | 2px solid Highlight outline, offset 2px — CDP emulation only |
| `forced-colors-search-borders` | PASS | field/submit/clear 1px solid ButtonText — CDP emulation only |
| `theme-toggle-name-pressed` | PASS | dark: label "Dark theme", pressed true; light: pressed false |

### GL readback (`scripts/gl-readback-check.py`, 239 lines)

Exit 0, 0 failures (`gl-readback.log`); headless Chrome **without**
`--disable-gpu`, `--use-angle=swiftshader --enable-unsafe-swiftshader`; ports
14175/19263. Renderer: software GL (SwiftShader; ANGLE/Vulkan 1.3.0). Non-blank
central bands on both canvases at unequal intrinsic sizes — 1440×1000
(464×356 vs 508×636), 1024×900 (408×356 vs 476×596), 390×844 (354×296 vs
354×444); hero mid unique colours 24/24/15, explode mid 37/33/31. The log
ends `orientation: UNPROVEN` — non-blank readback does not prove upright
sub-rect copy or physical-GPU pixels (F-3D-1 remains a condition).

The pre-existing harness corrections address the earlier timeout and final-step keyboard assertions. The fresh run verified device and guide routes, keyboard step navigation, browser back/forward, all six illustrations and visible safety content, final Previous/Finish Guide navigation, completion ordering, Finish Guide keyboard focus and destination, invalid and malformed routes, search suggestions, responsive computed columns, horizontal overflow, reduced motion, forced no-WebGL fallback, and console/network errors at the emulated viewports.

Screenshots were generated at:

```text
C:\Users\Nagendra\AppData\Local\Temp\repairiq-phase9-screenshots-fl0yz5yd
```

Visual inspection remains blocked. `Read` returned no image content for PNG and JPEG attempts in this session, consistent with the earlier Maestro tester result. A local Pillow 11.3.0 fallback decoded and verified all 18 fresh screenshots as nonblank RGB PNGs with the expected dimensions. It also produced coarse ASCII raster views, but those views were insufficient to assess design, layout quality, or readability. No OCR or dedicated image-inspection utility was available. Raster validation is evidence of file validity only, not visual approval.

## Harness corrections

- `scripts/cdp-journey-test.py:121-126` now includes `#` in the expected `location.hash` value.
- Final-step assertions accept the implemented Previous link and the hash-prefixed Finish Guide destination.
- Keyboard focus is tested using Tab navigation instead of programmatic `.focus()`, which does not activate `:focus-visible`.

## Files changed in this session

- `docs/redesign/qa-report.md`
- `docs/redesign/before-after-comparison.md`

`scripts/cdp-journey-test.py` was read but not modified in this session; its harness corrections predate this run. The requested build and CDP commands generated `dist/index.html` and temporary screenshots. A temporary JPEG created during fallback inspection was removed. No application source, dependencies, or orchestration state were edited.

## Checks not run (current)

- Visual inspection: **BLOCKED**. `Read` returns no image content. Checked-in
  screenshots under `docs/milestone-3/` and `docs/maestro/evidence/` still show
  pre-remediation hero copy/content until regenerated; harness screenshots go
  to temp dirs. Visual QA has not passed.
- Physical-GPU pixels/orientation: **UNPROVEN / NOT RUN** (F-3D-1; SwiftShader
  readback is non-blank but prints `orientation: UNPROVEN`).
- Physical-GPU WebGL context loss/restoration: **NOT RUN** — forced
  loss/restoration passed only in headless software GL
  (`cdp-evidence-check.log`); do not upgrade to hardware PASS.
- GPU playback/FPS: **NOT RUN** (C1).
- Live reduced-motion toggle: runtime-asserted headless software GL only
  (`cdp-evidence-check.log`); not real-device verified (C2).
- Real Windows High Contrast: **NOT RUN** (forced-colors was CDP emulation).
- Lighthouse: **NOT RUN**.
- axe-core: **NOT RUN**.
- Physical Android testing: **NOT RUN** (C7).
- TalkBack testing: **NOT RUN**.
- NVDA testing: **NOT RUN**.
- 200%/400% zoom and 360/430 widths: **NOT RUN**.
- Guide human sign-off: **PENDING** — guide stays `PENDING_VERIFICATION`.

## Remaining validation

1. Visually inspect regenerated (post-remediation) screenshots; checked-in
   screenshots are pre-remediation until regenerated.
2. Physical-GPU pixels/orientation and physical-GPU context loss/restoration.
3. Run Lighthouse, axe-core, physical Android, TalkBack, NVDA, zoom/reflow,
   360/430 widths and real High Contrast if those evidence claims are required.
4. Human content sign-off (V-1) and S-2 rationale-claim confirmation
   (`docs/content/verification-register.md`,
   `docs/content/repair-source-record.md`).

## Downstream Context

The current journey harness exited 0 three consecutive times on the 138,535 B
build (saved log `cdp-final-run.log`: zero assertion failures, no console or
network errors). The evidence script and GL readback script also exited 0 with
stored logs; they runtime-verify context loss/restoration, live reduced-motion
toggling, forced-colors emulation, theme toggle state and non-blank software-GL
readback at unequal canvas sizes. They do **not** close visual inspection,
physical-GPU, assistive-technology, Lighthouse, axe-core, physical-Android,
zoom or human content verification. The guide remains `PENDING_VERIFICATION`;
the passing harness does not provide human content approval.

## Earlier supplied failures

```text
expanded CDP run
RuntimeError: timed out waiting for location.hash === "/" && document.readyState === "complete"
Result: FAILED BEFORE ASSERTIONS

Earlier CDP run
ConnectionResetError: [WinError 10054] An existing connection was forcibly closed by the remote host
Result: FAILED
```

These failures occurred before the harness corrections and successful rerun recorded above.
