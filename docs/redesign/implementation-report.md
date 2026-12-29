# RepairIQ — Premium Redesign Implementation Report (Phases 1–12)

Date: 2026-12-22 (Phase 13 documentation). Session:
`2026-12-21-repairiq-premium-redesign` (`docs/maestro/state/active-session.md`).
Plan: `docs/maestro/plans/2026-12-21-repairiq-premium-redesign-impl-plan.md`.
This report records outcomes as evidenced; CDP/build figures are the recorded
Phase 9/12 runs plus the Phase 13 build re-run below — CDP was **not** re-run
in Phase 13 (source state unchanged by documentation). **Current build after
the post-Council remediation pass is 138,535 B** (section at the end); the
Phase 9/12/13 figures below are historical and date-stamped where they appear.

## Phase-by-phase outcome

| # | Phase | Outcome (evidence) |
|---|---|---|
| 1 | Baseline audit | Build PASS 129,636 B; CDP exit 0 (m3/m3b-fails 0). Defects recorded: 2 WebGL contexts, no restoration rebuild, no route teardown, listener leaks, fallback/reduced-motion unverified (`baseline-report.md`) |
| 2 | Skill/repo audit | `research/skill-audit.md`. 8 requested repos uninspected (remote fetch failed) — audit complete as access-limited, not live research |
| 3 | Reference board | `research/website-reference-board.md`, 8 fetched references, principles only, nothing copied |
| 4 | Palette comparison | `research/palette-comparison.md`; Candidate D recommended; final tokens measured in Phase 6 |
| 5 | Technology evaluation | `research/technology-evaluation.md`; native-first, no new deps (Vite-only stands) |
| 6 | Design system | Industrial Editorial tokens in `tokens.css`/`base/layout/components/cards.css`; `Design.md` rewritten. `--color-accent` light 3.67:1 = large/UI only, not small text |
| 7 | Homepage + 3D | Single offscreen WebGL engine + drawImage copies; `--explode` shared driver; `data-webgl` states; shader/mesh cleanup, context-restoration path, route disposal, reduced-motion static render. First CDP attempt failed (WebSocketBadStatus/HTTP 500/No such target), retry passed |
| 8 | Repair workflow | Finish Guide on final step → `#/devices/<cat>/<id>` (`guide.js`); two-col guide layout ≥768×501; illustration arrow/marker tokens fixed (`--color-primary`, `--color-on-btn-primary`); `ui.js` meta colours `#171A17`/`#F4F0E8` |
| 9 | Browser QA | Harness hash + final-step keyboard assertions corrected; build 139,343 B PASS; CDP exit 0, `phase9-failures: 0`, console/network PASS []; 18 PNGs Pillow-validated (raster validity only). **Visual inspection BLOCKED; WebGL restoration/Lighthouse/axe/device/SR NOT RUN** (`qa-report.md`) |
| 10 | Performance review (read-only) | Findings F1–F6 (below). Verified-fixed baseline: single context, restoration rebuild, route teardown/re-entry, dispose incl. `loseContext`, fallbacks |
| 11 | Accessibility review (read-only) | Findings 11-F1–F5 (below); verified-clean: suggestion contrast 6.49/5.77:1, illustrations 7.31–12.31:1, safety never in `<details>`, focus ring 11.43/6.43:1 |
| 12 | Corrections | F1–F5 + 11-F1–F4 fixed; F6 accepted-documented; dialog Tab-wrap skipped-by-choice. Build 141,191 B PASS. CDP: first run exit 1 (sole `keyboard-finish-destination` FAIL), **rerun exit 0, `phase9-failures: 0`**, incl. `phase12-skip-link-guide` PASS, `phase12-search-submit-focus` PASS, `webgl-status` ready (software GL) |

## Phase 13 build (historical, 2026-12-22, 141,191 B)

```text
npm run build
✓ 25 modules transformed. ✓ built in 910ms
inline-build: dist/index.html = 141191 bytes (137.88 KB) after inlining
inline-build: PASS — single-file output within 150KB, dist/assets removed.
```

141,191 ≤ 153,600 (headroom 12,409 B). Matches the recorded Phase 12 build
exactly. `dist/` contains `index.html` only. No dependencies added; no commit
(not a git repo); nothing deployed/published.

## Post-Council remediation pass (2026-12-22, Work Orders A–D)

After the Phase 26 Council report (PASS WITH CONDITIONS), three sequential
remediation work orders ran: **A** UI/a11y/responsive/copy, **B**
performance/GL/architecture/build, **C** evidence scripts/copy; **D** is this
documentation-only sync. No new dependencies (Vite-only); no commit/deploy;
application source was not edited by D.

### Build trajectory and logs

| Point | dist/index.html | Note |
|---|---|---|
| Council (Phase 26) | 141,191 B | Headroom 12,409 B |
| After A | 142,646 B | UI/a11y/responsive/copy fixes |
| After B | 138,550 B | Dead-code/token prune, GL/routes/inliner fixes |
| After C (current) | **138,535 B** | Copy edits; headroom **15,065 B** of 153,600 B |

- `docs/redesign/cdp-final-run.log` — fresh full harness run
  (`python -I scripts/cdp-journey-test.py`, harness 499 lines) exit 0 on
  138,535 B: `phase9-failures: 0 []`, console/network PASS `[]`,
  `webgl-status` ready (software GL). After the final-verification harness
  race fix (all hash-only `wait_for`s now also wait for rendered state),
  three further consecutive runs exited 0; the last run's log is stored.
- `docs/redesign/cdp-evidence-check.log` — `scripts/cdp-evidence-check.py`
  (379 lines) exit 0, 0 failures: forced WebGL context loss/fallback,
  restoration, route dispose; live reduced-motion toggle static/ignored/resume;
  forced-colors search outline/borders; theme toggle name/pressed. Headless
  Chrome `--disable-gpu` software GL; forced-colors via CDP emulation.
- `docs/redesign/gl-readback.log` — `scripts/gl-readback-check.py` (239 lines)
  exit 0 on headless SwiftShader (software GL): non-blank central bands at
  unequal canvas sizes for 1440×1000, 1024×900, 390×844. Script prints
  `orientation: UNPROVEN`.

### Source sizes (spot-checked by `wc -l` in Work Order D)

`tokens.css` 258 (was 334; 40 dead tokens pruned across 3 blocks), `scene.js`
474, `gl-core.js` 260 (was 287), `motion.js` 208 (was 247), `routes.js` 17
(new), `main.js` 50, `motion.css` 60, `inline-build.mjs` 98, `index.html` 400,
`catalog.js` 167, `ui.js` 452, harness 499, `cdp-evidence-check.py` 379,
`gl-readback-check.py` 239. All source files remain under 500 lines.

### Fixes (source-verified; full disposition in the Council addendum)

- **A:** UI-F1/C-2 cross-category submit switches to first matching tab
  (`ui.js:320-337`); UI-F2 status echoes query + `#browse-clear`; R1
  short-landscape hero fold fixed (`hero.css:103-112`, `scene.css:257-261`);
  A4 forced-colors search outline/borders (`components.css:441-464`); A1/UI-F5
  static "Dark theme" name + `aria-pressed`; A3 focusout close + listbox
  mousedown; A6 dialog trigger in event detail; C-6 dialog fallback `z-index`;
  C-7 header `backdrop-filter` removed (solid surface); M1 transform-only
  indicators; R2 ROOMY 501px; R4 footer link min-width; R6 `fitListbox` clamp;
  S-1/S-3 plain, non-claiming copy (guide still `PENDING_VERIFICATION`);
  F-CD1 favicon; F-CD2 section/FIG numbering; F-CD3 stale comments; UI-F3
  unguided rows non-interactive (dialog code retained, no in-app producer of
  `repairiq:open-dialog` remains — open item).
- **B:** `initAmbientMotion` deleted (M2/F-ARCH-1); scene failure clears
  `needsDraw` (M3, `scene.js:241,243`); `--scroll-y`/`is-scrolled`/`--tilt-*`
  removed (M4); `bindMesh` disables unsupplied attributes (F-3D-4) and rings
  use position-only `LINE_VS`/`LINE_FS` — ring appearance intentionally changed;
  dead GL paths removed (F-3D-5/F-ARCH-5); shared `routes.js` (F-ARCH-2);
  inliner function replacers + local-ref assertion (F-ARCH-3/4); dead tokens
  pruned (F-CD4/F-ARCH-6); `gl.getError` skipped (C-8: sync-point/false-failure
  risk; ready ≠ pixels).
- **C:** evidence scripts added for context-loss/restoration, live
  reduced-motion toggle, forced-colors, theme toggle and SwiftShader readback;
  harness additions (cross-category submit, hero folds, home grid/overflow
  excluding `#exploded`, browse-clear, Tab-away, mouse-click suggestion, step
  canonicalization); logs stored in repo; copy edits.

### Remaining conditions after remediation

Verdict remains PASS WITH CONDITIONS. Runtime-verified only in **headless
software GL**: WebGL context loss/restoration (F-3D-2) and live reduced-motion
toggle (C2). Still NOT RUN/BLOCKED: visual inspection (BLOCKED; checked-in
screenshots pre-remediation), physical-GPU pixels/orientation (F-3D-1
UNPROVEN), physical-GPU context loss/restoration, GPU playback/FPS (C1),
Lighthouse, axe-core, physical Android (C7), TalkBack, NVDA, 200%/400% zoom,
360/430 widths, real Windows High Contrast; guide human sign-off (V-1;
`PENDING_VERIFICATION`) and S-2 claims listed in
`docs/content/repair-source-record.md`. Open decisions: UI-F3 dead dialog code;
C-3 Phase 02 byte/scope decision (headroom 15,065 B; 150KB unit ambiguity).

## Contrast results (Phase 12 border change, recomputed Phase 13)

Dark `--color-border` `#7F877E` vs 5 surfaces: 4.74/5.01/4.21/3.64/3.14:1
(bg/bg-deep/surface/surface-2/surface-3) → **3.14–5.01:1**.
Light `--color-border` `#7C766B` vs 4 surfaces: 3.96/4.25/3.56/3.36:1 →
**3.36–4.25:1**. ≥3:1 everywhere enumerated. Method: relative-luminance
script executed this session. Not a substitute for axe/visual QA.

## Findings disposition

### Phase 10 (F1–F6)

| ID | Sev | Finding | Disposition |
|---|---|---|---|
| F1 | Major | Shared offscreen resized between scenes per tick | **Fixed** — `ensureOffscreen` epoch sizing + viewport sub-rect (`scene.js:228-237,248,285`). Orientation reasoned, **not visually proven** |
| F2 | Minor | Unquantized explode writes every scroll frame | **Fixed** — 0.001 quantization + cache (`motion.js:77-79`); equality guard (`scene.js:431`) |
| F3 | Minor | Redundant `mark('ready')`/label writes | **Fixed** — guards at `mark` (`scene.js:60-62`), `setAnimActive` (`:172-175`), label cache (`:346-350`) |
| F4 | Minor | `getBoundingClientRect` per pointermove | **Fixed** — cache on enter/resize (`scene.js:379,385-393`), live fallback (`:399`). Stale-while-stationary-scroll accepted |
| F5 | Minor | Init cleanups discarded at boot | **Fixed** — `booted` guard + retained `cleanups[]` (`main.js:22-44`). Retained ≠ invoked (nothing runs them today) |
| F6 | Minor | Sticky `failed` state, no retry | **Accepted, documented** — `scene.js:126` shortcut comment; CSS fallback covers; no retry loop |

### Phase 11 (11-F1–F5)

| ID | Sev | Finding | Disposition |
|---|---|---|---|
| 11-F1 | Major | Skip link changed hash/history, dropped focus on guide | **Fixed** — click intercepted, no hash change, focus active heading (`router.js:225-235`); legacy `#main` alias → home + `hero-title` (`:161-162`). CDP `phase12-skip-link-guide` PASS |
| 11-F2 | Major | `--color-border` <3:1 all themes | **Fixed** — border = border-strong all 3 blocks (`tokens.css:50,209,278`); ranges above |
| 11-F3 | Major | Search submit left focus stranded in form | **Fixed** — focus `#browse-title` after apply/scroll (`search-ui.js:149-156,189-195`); polite announcement preserved. CDP `phase12-search-submit-focus` PASS |
| 11-F4 | Minor | Forced-colors gaps on cards/guide/problem | **Fixed** — `.device-card,.guide-section,.device-problem` (+existing) `ButtonText` borders (`components.css:441-454`, verified) |
| 11-F5 | Minor×3 | Optional: dialog fallback Tab-wrap; combobox ArrowUp clear; mobile-menu same-hash focus | Tab-wrap **skipped by choice** (fallback untestable in headless Chrome; native `showModal` path untouched, `ui.js:369-377`). ArrowUp-clear present (`search-ui.js:171-174` → clear in `:49-52`). Same-hash focus present (`ui.js:154-158`) |

## CDP flake (recorded honestly)

Phase 12 first CDP run: exit 1, sole failure `keyboard-finish-destination`.
Immediate rerun: exit 0, `phase9-failures: 0`. No source changed between runs.
Recorded as harness-timing flake risk for Phase 14/16-25 reviewers — a single
green rerun does not prove the flake cannot recur.

Post-Council: the final verification reran the harness on 138,535 B and hit
two harness-only races, not app defects — `a3-suggestion-mouse-click` (1/4
runs) and `keyboard-search-enter` (1/3 runs). Both asserted view state after
a hash-only `wait_for`; `navigate()` updates the hash synchronously while the
view renders on the async `hashchange` listener (`router.js:213-220,235`).
`scripts/cdp-journey-test.py` now waits for hash **and** rendered state in
every such wait (all hash-only waits audited). Three consecutive runs after
the fix exited 0 (`phase9-failures: 0 []`); log refreshed.

## Evidence limits

As of the post-Council remediation (2026-12-22): visual inspection BLOCKED
(Read returns no image content; Pillow raster validity ≠ visual QA);
physical-GPU pixels/orientation NOT RUN/UNPROVEN (F-3D-1; software SwiftShader
readback only); physical-GPU context-loss/restoration NOT RUN (headless
software-GL runtime PASS logged in `cdp-evidence-check.log`); GPU playback/FPS
NOT RUN (C1); Lighthouse NOT RUN; axe-core NOT RUN; physical Android NOT RUN;
TalkBack NOT RUN; NVDA NOT RUN; 200%/400% zoom NOT RUN; 360/430 widths NOT
RUN; real Windows High Contrast NOT RUN (CDP emulation only). Guide remains
`PENDING_VERIFICATION` — never human-approved.

## Next steps

Phases 14–26 (code review, corrections, ten-dimension Council, Council report)
are complete, and the post-Council remediation pass A–D is recorded above.
Next: human verification V-1 + S-2 in `docs/content/verification-register.md`
and `docs/content/repair-source-record.md`; a written Phase 02 byte/scope
decision (C-3); the unrun verification list in the Council addendum; the
Dec 26–27 go/no-go checkpoint. Do not deploy; do not change guide verification
status without human sign-off.
