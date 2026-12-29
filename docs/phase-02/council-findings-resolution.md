# Phase 02 Disposition of Phase 01 / Redesign Council Findings

Source: `docs/redesign/council/council-report.md` (2026-12-22, final verdict PASS WITH
CONDITIONS; 0 Critical, 7 Major, 4 Moderate, 40 Minor, 4 Nits). Rechecked 2026-12-23 against
the current source, build, logs and fresh screenshots. "Blocks Phase 02?" means blocks the
Product Phase 02 Core Platform scope; deployment/human/later-phase conditions are noted.

| ID | Original severity | Blocks Phase 02? | Type | Action taken / current status | Future phase if deferred |
|---|---|---|---|---|---|
| UI-F1 (=C-2) | Major | Was a blocker; resolved | Implementation | Phase 02 search now spans the whole catalogue; multi-category queries use the All categories tab; single-category queries select that tab. Unit + `p2-search-*` checks PASS. | — |
| R1 | Major | No | Implementation | Fixed in Phase 01 remediation; legacy harness `r1-hero-search-fold-844x390` and `768x450` PASS on this build. | — |
| C-1 | Major | Partially: honesty addressed; content still limited | Product/content + human verification | Honest catalogue notice, device summary, problem empty states and recovery paths; no fake guides; 32 problems remain explicitly guide-less. Full verified library not claimed; do not market as verified at deploy. | Phase 05 content verification / Phase 06 deploy |
| C-3 | Major | Was a gate; resolved for Phase 02 scope | Scope/budget decision | Written decision recorded: Phase 02 Core Platform adds no guides; build 148,932 B is below both 150,000 B transport threshold and 153,600 B project gate (headroom 1,068 / 4,668 B). New guide authoring needs a new decision. | Phase 05 content / Phase 06 deploy |
| F-3D-1 | Major | No | Physical-GPU evidence | Still open: SwiftShader readback non-blank/unequal sizes; `orientation: UNPROVEN`; physical GPU NOT RUN. | Phase 05 quality programme |
| F-3D-2 | Major | No | Runtime evidence | Headless software-GL forced loss/restore/dispose PASS (`cdp-evidence-check.log`); physical-GPU context loss NOT RUN. | Phase 05 quality programme |
| C-4 | Major | No | Documentation accuracy | Corrected in Phase 01; Phase 02 adds `scripts/phase02-journey-test.py` (overflow matrix 7 routes × 6 viewports) and syncs `responsive-strategy.md` addendum. | — |
| A4 | Moderate | No | Accessibility fix | Fixed; forced-colors search outline/borders verified in `cdp-evidence-check.log`; Phase 02 adds `.guide-status` border and device-view forced-colors check. | Real High Contrast still Phase 05 |
| C-5 | Moderate | No | Evidence integrity | Baseline and Phase 02 runs stored as logs in `docs/phase-02/`; build size quoted from current run. | — |
| C-6 | Moderate | No | Dialog fallback | Fixed z-index 60; Phase 02 native + no-showModal fallback open/Escape/focus-return + native backdrop tests PASS. Tab-trap fallback remains A5. | A5 deferred (Phase 05) |
| C-7 | Moderate | No | Physical Android | NOT RUN — no physical device evidence; remains explicit. | Phase 05 quality programme |
| F-CD1 | Minor | No | Implementation | Favicon now `#9A3412` (index.html:9). | — |
| F-CD2 | Minor | No | Implementation | Section numbering 01–05 consistent; only one figure caption in DOM; acceptable per Phase 01 remediation. | — |
| F-CD3 | Minor | No | Comments | Stale comments corrected in Phase 01; Phase 02 reworded guide.css header note. | — |
| F-CD4 | Minor | No | Dead CSS | 40 zero-consumer tokens pruned; Phase 02 adds no dead tokens. | — |
| UI-F2 | Minor | No | UX | Active query echoed in status + Clear search chip; verified in Phase 02 search checks. | — |
| UI-F3 | Minor | No | UX | Device rows no longer open the redundant modal; dialog code retained as event API, now tested native/fallback. No in-app producer (documented). | Remove or re-wire in a later UI task if desired |
| UI-F4 | Minor | No | UX | Verification wording now plain via `src/lib/status.js`; pending truth visible; safety stays visible. | — |
| UI-F5 / A1 | Minor | No | Accessibility | Static "Dark theme" name + `aria-pressed`; evidence log PASS. | — |
| UI-F6 | Minor | No | UX polish | Query echo, suggestion ranking (device-first/problem-next), completion and step canonicalization addressed/verified. | — |
| M1 | Minor | No | Motion | Tab ink/nav indicator transform-only; unchanged and tests pass. | — |
| M2 / F-ARCH-1 | Minor | No | Dead code | `initAmbientMotion` deleted; grep confirms none. | — |
| M3 | Minor | No | Scene lifecycle | Zero-size scene clears `needsDraw`; code retained. | — |
| M4 | Minor | No | Dead code | `--scroll-y`/`is-scrolled` removed; grep confirms none. | — |
| F-3D-3 / F-ARCH-7 / C-8 | Minor | No | Docs | `3d-architecture.md` synced in Phase 01; `gl.getError` intentionally skipped (ready ≠ pixels). | — |
| F-3D-4 | Minor | No | GL state | `bindMesh` disables unsupplied attributes; position-only ring shader; code present. | — |
| F-3D-5 / F-ARCH-5 | Minor | No | Dead GL code | `dustField`, `m4id`, seed paths removed; grep confirms. | — |
| R2 | Minor | No | Responsive | ROOMY 501px matches CSS; unchanged. | — |
| R3 | Minor | No | Testing | Legacy harness covers home grid/overflow; Phase 02 adds full route overflow matrix. | — |
| R4 | Minor | No | Responsive | Footer link min-width touch target fixed in Phase 01; unchanged. | — |
| R5 | Minor | No | Docs | AGENTS M3 note annotated in Phase 01; Phase 02 handoff reflects current CSS. | — |
| R6 | Minor | No | Responsive | `fitListbox` floor clamped; code present. | — |
| A2 | Minor | No | Accessibility | Accepted-document: `#main` cold-load alias contract; legacy harness PASS. | — |
| A3 | Minor | No | Accessibility | Combobox closes on focusout; Tab-away PASS in legacy harness; mouse click PASS. | — |
| A5 | Minor | No | Accessibility | Accepted-document: no-showModal fallback lacks Tab trap; open/Escape/focus return now tested. | Phase 05 |
| A6 | Minor | No | Accessibility | Dialog trigger passed in event detail; Phase 02 tests trigger/focus return. | — |
| F-ARCH-2 | Minor | No | Architecture | Shared `src/lib/routes.js`; unchanged. | — |
| F-ARCH-3 / F-ARCH-4 | Minor | No | Build safety | Inliner function replacers + local-ref assertion; build PASS. | — |
| F-ARCH-6 | Minor | No | Dead CSS | Dead tokens pruned; no new dead tokens added. | — |
| F-ARCH-8 | Nit | No | Size/line budget | `scene.js` 474; `ui.js` 491 physical lines (490 newline-terminated; <500); Phase 02 docs note headroom tight. | Future edits |
| F-ARCH-9 | Nit | No | Harness flake | Timing sleeps remain accepted risk; Phase 02 harness uses state waits for key steps; legacy log exit 0. | — |
| F-ARCH-10 | Nit | No | Duplication | Accepted-document; `el` helper duplication remains small/local. | — |
| F-ARCH-11 | Minor | No | Routing | Out-of-range step canonicalized; legacy harness PASS; no-guide `/guide` canonicalized to problem page (new test PASS). | — |
| S-1 | Minor | No | Safety wording | Plain wording via status module; pending truth preserved. | — |
| S-2 | Minor | No | Content verification | Human-only: 5 rationale statements listed in `repair-source-record.md`; guide unchanged; still pending review. | Phase 05 human verification |
| S-3 | Minor | No | Copy | Non-claiming copy; Phase 02 updates catalogue notice/hero/exploded copy; no present-tense "safety-checked". | — |
| S-4 | Minor | No | Docs counts | Current docs updated to 9 devices / 33 listed problems / 1 pending guide / 32 without guide. | — |
| S-5 | Minor | No | Safety disclosure | Accepted: sources in `<details>` on phones; Phase 02 adds visible source brief above fold. | — |
| S-6 | Minor | No | Diagrams | Accepted: schematic labelled illustrations; unchanged. | — |
| V-1 (condition) | Human condition | No code blocker | Human sign-off | Guide remains `PENDING_VERIFICATION`; register owner still NAME CONFIRMATION REQUIRED; no impersonation. Unit test guards status. | Phase 05 / deployment gate |
| C1 (condition) | Condition | No | GPU performance | GPU playback/FPS NOT RUN; headless software-GL only. | Phase 05 |
| C2 (condition) | Condition | No | Motion evidence | Live reduced-motion toggle PASS in headless `cdp-evidence-check.log`; physical device not run. | Phase 05 |

## Still NOT RUN (not compressed to PASS)

Physical-GPU pixels/orientation/context-loss/FPS; Lighthouse; axe-core; physical Android;
TalkBack; NVDA; 200%/400% zoom; 360/430 widths; real Windows High Contrast; human V-1/S-2
sign-off. Fresh screenshots were visually inspected by the implementer this session in
headless Chrome (21 PNGs); that is not a substitute for physical-device or independent
human design/AT review.
