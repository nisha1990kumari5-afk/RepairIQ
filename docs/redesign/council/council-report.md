# RepairIQ — Premium Redesign Council Report (Phase 26)

Date: 2026-12-22
Session: `2026-12-21-repairiq-premium-redesign`
Phase: 26 — Council verdict and report (`technical-writer`)
Scope: Independent Council review of the completed premium redesign in
`C:\Users\Nagendra\Desktop\RepairIQ` (not a git repository). Documentation-only
phase: this report is the only file created. No source, dependency, build,
deployment or guide-status change was made; nothing was committed or published.

## Verdict

**PASS WITH CONDITIONS.** No Critical finding was raised by any of the ten
dimensions. A Critical finding would prevent an unconditional PASS, and
PASS WITH CONDITIONS does not claim one: no unconditional PASS is claimed.

The conditions are:

- **Two code-fixable Major findings (fix before any exit claim):**
  **UI-F1** — cross-category Enter search returns a false "No devices match"
  for 6 of 9 devices; **R1** — on short landscape (844×390) the hero search
  sits below the fold (bottom 417 > 390).
- **Two Major findings are product/scope/human-verification conditions, not
  code tasks:** **C-1** — product promise vs 1 pending guide and 32 dead ends
  plus "safety-checked" copy; **C-3** — remaining guide content cannot fit the
  150KB single-file gate on the current budget (12,409 B headroom).
- **Two Major findings are evidence gaps that source review cannot close:**
  **F-3D-1** — sub-rect orientation and physical-GPU pixels unproven;
  **F-3D-2** — WebGL context-loss/restoration runtime NOT RUN.
- **One Major (C-4) is a documentation-accuracy defect:** the responsive
  strategy doc cites assertions that do not exist for home/grid layout; fix
  docs and harness (R3).
- **Moderate conditions/fixes:** C-7 (no low-end Android evidence), A4
  (forced-colors search outline), C-6 (dialog fallback stacking), C-5
  (prose-only evidence and a stale build-size quote).
- **Unwaivable human condition V-1:** guide human sign-off. The guide remains
  `PENDING_VERIFICATION`.

No measured blocking performance defect was found and the build is within the
size gate, but visual QA is BLOCKED and the human/runtime checks in
[Human testing still required](#human-testing-still-required-not-run--blocked)
are NOT RUN.

## Method and evidence base

- **Method:** ten independent, read-only Council dimensions were executed as
  parallel OpenCode subagents mapped to Maestro role specs (active-session
  phases 16–25, all completed; no dimension wrote files). Phase 26 read the
  Phase 13 docs, `qa-report.md`, `implementation-report.md`, AGENTS.md and the
  phase 16–25 `downstream_context`, then spot-checked source references before
  quoting. Phase 26 did not repeat the reviews, rebuild `dist`, or rerun CDP.
- **Build:** `dist/index.html` = **141,191 bytes** (verified on disk in this
  phase), limit **153,600 bytes** (`scripts/inline-build.mjs:9`,
  `150 * 1024`), headroom **12,409 B (8.08%)**. Phase 1 baseline was 129,636 B
  (`implementation-report.md:14`). `dist/` contains `index.html` only.
- **Browser harness (as recorded, prose-only — see C-5):** Maestro state
  phases 12/15 record `python -I scripts/cdp-journey-test.py` exit 0 on three
  consecutive runs, `phase9-failures: 0 []`, console/network errors PASS, and
  `webgl-status: ready` under `--disable-gpu` software GL. No current harness
  log is stored in the repo. The checked-in `qa-report.md:12-26` is the Phase 9
  run at 139,343 B.
- **Contrast (recomputed in Phase 26 from token values):** dark
  `--color-border` `#7F877E` vs bg/bg-deep/surface/surface-2/surface-3 =
  4.74/5.01/4.21/3.64/3.14:1 (range **3.14–5.01:1**); light `#7C766B` vs
  bg/surface/surface-2/surface-3 = 3.96/4.25/3.56/3.36:1 (range
  **3.36–4.25:1**). Matches `design-system.md:62-66`. Recorded, not re-measured
  here: active suggestion 6.49/5.77:1, illustrations 7.31–12.31:1, focus ring
  11.43/6.43:1, light `--color-accent` 3.67:1 (large/UI only).
- **Product facts (verified by importing the data modules):** 9 devices and 33
  problems (`src/data/catalog.js`); 1 guide key `p-iphone13-port` with status
  `PENDING_VERIFICATION` (`src/data/guides.js:61`) → 1 guided problem and 32
  with "Guide in preparation".
- **Source read in this phase for spot checks:** `index.html`, `src/main.js`,
  `src/lib/{ui,search-ui,router,motion,guide,scene,gl-core}.js`,
  `src/data/{catalog,guides}.js`, `src/styles/{tokens,components,cards,guide,interactions,hero,scene,layout}.css`,
  `scripts/inline-build.mjs`, `scripts/cdp-journey-test.py`,
  `docs/redesign/*.md`, `README.md`, `AGENTS.md`,
  `docs/content/verification-register.md`.

## Dimension verdicts (phases 16–25)

| Phase | Dimension | Maestro role (subagent) | Verdict | Major | Moderate | Minor | Nit | Headline |
|---|---|---|---|---|---|---|---|---|
| 16 | Creative direction | ux-designer | PASS-WC | 0 | 0 | 4 | 0 | Industrial Editorial coherent in source; 4 cosmetic/token cleanups |
| 17 | UI/UX | product-manager | PASS-WC | 1 | 0 | 5 | 0 | UI-F1 false empty on cross-category Enter |
| 18 | Motion | performance-engineer | PASS-WC | 0 | 0 | 4 | 0 | Conditions C1 (GPU playback/FPS unproven), C2 (live reduced-motion toggle not runtime-asserted) |
| 19 | 3D | architect | PASS-WC | 2 | 0 | 3 | 0 | F-3D-1 orientation/pixels unproven; F-3D-2 runtime NOT RUN |
| 20 | Responsive | ux-designer | PASS-WC | 1 | 0 | 5 | 0 | R1 844×390 hero search below fold |
| 21 | Accessibility | accessibility-specialist | PASS-WC | 0 | 1 | 5 | 0 | A4 forced-colors search outline lost |
| 22 | Performance | performance-engineer | PASS-WC | 0 | 0 | 0 | 0 | Confirms M1–M4; no measured blocking defect; no hardware metrics |
| 23 | Frontend architecture | code-reviewer | PASS-WC | 0 | 0 | 7 | 4 | Dead code/tokens, inliner hazard, duplicated route list |
| 24 | Repair safety/content | product-manager | PASS-WC | 0 | 0 | 6 | 0 | No Critical/Major; V-1 human sign-off unwaivable |
| 25 | Contrarian | code-reviewer | PASS-WC | 3 | 3 | 1 | 0 | C-1/C-3 product-scope conditions, C-4 evidence accuracy; C-2 duplicates UI-F1 |
| **Total** | | | **10 PASS-WC** | **7** | **4** | **40** | **4** | **0 Critical; C-2 counted once (as UI-F1)** |

## Consolidated findings

Counts: **Critical 0, Major 7 unique, Moderate 4, Minor 40, Nits 4** (55 unique
findings; C-2 duplicates UI-F1 and is counted once). Disposition vocabulary:
`fix-now`, `condition`, `accept-document`, `human-only`.

### Critical

None.

### Major (7 unique)

| ID | Dim | Summary | Evidence (checked) | Owner | Disposition |
|---|---|---|---|---|---|
| UI-F1 (= C-2) | 17 (C-2: 25) | Cross-category Enter submit shows false "No devices match": default Phones tab + Enter on "macbook" is empty while Laptops has MacBook Air; 6/9 devices unreachable via Enter. Suggestions span all devices, submit filters the active category. | `ui.js:300-312` (filter by category), `:325-327` (`applyQuery`), `:287-288` (wording); `search-ui.js:95,130-134,189-195` | Remediation coder | fix-now: on submit switch to first matching category when the active one has 0 matches (or make submit cross-category); empty wording "in this category"; add harness check (cross-category Enter) and visible filter (UI-F2) |
| R1 | 20 | Short landscape 844×390: `.hero-search` bottom 417 > innerHeight 390; decorative `.hero-stage` is never hidden in the compact rule (min-height 300px); Browse top 904. | `hero.css:95-101`, `scene.css:248-255`; fold measurements recorded by dim 20 (not re-measured here) | Remediation coder | fix-now: hide/shrink `.hero-stage` or trim hero padding so search bottom ≤ 390; CDP assertions at 844×390 and 768×450; update `responsive-strategy.md` |
| C-1 | 25 | Product promise exceeds content: 1 pending guide, 32 "Guide in preparation" dead ends, and present-tense "safety-checked"/"Every problem has a solution" copy. | `index.html:8,89,184,268`; `router.js:94-102`; `catalog.js` (9/33); `guides.js:61` | Product owner + remediation coder (copy) | condition (product/scope + V-1); make copy non-claiming now via S-3. Do not deploy with "safety-checked" present tense and 32 dead ends |
| C-3 | 25 | Guide content cannot fit the 150KB gate at current spend: build grew 129,636 → 141,191 B, headroom 12,409 B (8.08%); 32 further guides extrapolate to ~300KB; 3D layer costs `scene.js` 21,605 B + `gl-core.js` 11,598 B + `scene.css` 6,484 B + `exploded.css` 1,684 B on disk. | `inline-build.mjs:9`; `dist/index.html` (141,191 B); `guides.js` (10,915 B on disk, 1 guide); `illustrations.js` (7,325 B); dim 25 byte accounting (9,335 B guide contribution, ~300KB extrapolation — estimate, not a measured build) | Product owner / Phase 02 gate owner | condition: Phase 02 must open with a byte/scope decision (guides per byte budget, illustration weight, whether to trim 3D, whether 150KB = 153,600 or 150,000 B). No content authoring against an unfunded budget |
| F-3D-1 | 19 | Sub-rect orientation and physical-GPU pixels unproven: shared offscreen GL buffer with `gl.viewport(0, off.h - size.h, …)` and 9-arg `drawImage`; software-GL `ready` plus a SwiftShader non-blank readback (prose-only) do not prove orientation or pixels on a real GPU. | `scene.js:248,285`; `3d-architecture.md:48-60` | Tester/human on physical GPU | condition: capture physical-GPU pixel evidence for unequal canvas sizes; until then label F1 "reasoned, not visually proven" |
| F-3D-2 | 19 | WebGL context loss/restoration is code-traced only; runtime NOT RUN (no forced `WEBGL_lose_context` test). | `scene.js:129-134,412-425`; `3d-architecture.md:70-87`; `qa-report.md:63` | Tester | condition: forced loss/restore test on a real GPU; assert lost/ready transitions, re-render and fallback |
| C-4 | 25 | `responsive-strategy.md` cites assertions that do not exist: "grid columns are asserted by CDP computed-style checks" refers only to `.guide-step-layout` on guide step 3; home/grid coverage is implied but absent, and the 844×390 hero fold is unchecked. | `responsive-strategy.md:41-46,55-57` vs `cdp-journey-test.py:380-395`; overlaps R3 | Technical writer + remediation coder | fix-now: correct the doc to state exactly what is asserted; extend harness (R3 + fold checks); update doc from the new logged run |

### Moderate (4)

| ID | Dim | Summary | Evidence (checked) | Owner | Disposition |
|---|---|---|---|---|---|
| A4 | 21 | Forced-colors: `.search-input { outline: none }` loads after the base focus rule and removes the Highlight outline; `.search-submit`/`.search-clear` lack a ButtonText boundary. | `components.css:297-305`, `:441-454` | Remediation coder | fix-now: forced-colors `.search-field:focus-within { outline: 2px solid Highlight; outline-offset: 2px }`; add `.search-submit, .search-clear` to the ButtonText border rule |
| C-5 | 25 | Evidence integrity: the 3× CDP exit-0 run and SwiftShader readback exist only as prose in Maestro state (not reproducible from the repo); `qa-report.md` "Current validation output" quotes 139,343 B while the current build is 141,191 B. | `qa-report.md:12-26` (139,343 at `:16,:21`); `dist/index.html` (141,191 B); active-session phases 12/15 | Tester + technical writer | fix-now: commit a harness log/artifact for the remediation rerun (≥3 runs), date-stamp the 139,343 B block as Phase 9, cite only logged runs as evidence |
| C-6 | 25 | No-`showModal` dialog fallback has no `z-index`; it paints in normal flow under the sticky header (`z-index: 50`). Native `showModal()` top layer is unaffected. | `cards.css:228-232`; `layout.css:8-16`; `ui.js:371-377` | Remediation coder | fix-now: give the fallback stacking above the header; keep manual Escape; note fallback remains untestable in headless Chrome (A5) |
| C-7 | 25 | No low-end Android evidence for `backdrop-filter: blur(8px)`, `antialias: true`, DPR cap 2, per-frame `drawImage`. | `layout.css:17-20`; `scene.js:69-78` | Tester on physical Android | condition: run on a physical low-end Android; record frame timing/visuals or degrade (drop blur/antialias, lower DPR) |

### Minor (40) and Nits (4)

| ID | Dim | Finding (evidence) | Disposition |
|---|---|---|---|
| F-CD1 | 16 | Favicon still amber `#f0a12b` (`index.html:9`). | fix-now: use current token colour |
| F-CD2 | 16 | Section numbering skips exploded (`index.html:203`); FIG labels asymmetric (`:154` "FIG. 01" only; `:166,245,279,316` 01–04). | fix-now: number consistently or drop numbers; align FIG labels |
| F-CD3 | 16 | Stale comments: "Bench Manual tokens only" (`guide.css:3`); "Tilt and sheen stay in interactions.css" (`cards.css:61`). | fix-now |
| F-CD4 | 16 | Unused glow/atmosphere tokens in all 3 blocks (`tokens.css:90-97,247-254,316-323`); no consumer outside tokens.css (grep). | fix-now (with F-ARCH-6) |
| UI-F2 | 17 | Active filter invisible; no in-context clear (`ui.js:292-295`; browse block `index.html:183-186`). | fix-now: show active query chip + clear in browse |
| UI-F3 | 17 | "Preview issues" on device view opens a modal listing the same problems (`router.js:94-102`; `ui.js:336-365`). | fix-now: rename or link to device view |
| UI-F4 | 17 | Guide first screen shows internal "verification register" jargon; long safety block precedes step 1 (order is deliberate M3) (`guide.js:73-76`). | fix-now: plain status wording (same line as S-1), keep PENDING_VERIFICATION truth and visible safety |
| UI-F5 | 17 | Theme toggle name is the target theme while `aria-pressed` reflects current theme (`ui.js:60-66`; `index.html:47`). Comment at `:60` says static name; code at `:65` still swaps it. | fix-now: static name "Dark theme", `aria-pressed` = dark |
| UI-F6 | 17 | Misc: normalized query echo, suggestion ranking, completion cue, off-range step URL (`ui.js:287-309`; `search-ui.js:95,189-195`; `router.js:128-136`; `guide.js:64`). | fix-now (small polish; step canonicalization = F-ARCH-11) |
| M1 | 18 | Tab ink and nav indicator animate `left`/`width` (`interactions.css:92,109`; `ui.js:105-106,186-187,198-199`). | fix-now: transform, or accept-document |
| M2 | 18 | `initAmbientMotion` is dead: toggles `ambient-paused`, which no CSS consumes (`motion.js:220-247`; wired `main.js:18,43`). | fix-now: delete function and wiring |
| M3 | 18 | Zero-size scene can spin rAF: `drawScene` returns false on `!size/!off` without clearing `needsDraw`, so `tick` keeps `active = true` (`scene.js:218-223,239-243`). | fix-now: clear `needsDraw` on failure |
| M4 | 18 | Dead `--scroll-y` write and `is-scrolled` toggle (`motion.js:23-31`; `tokens.css:175`; no CSS consumer). | fix-now: delete with token cleanup |
| F-3D-3 | 19 | `3d-architecture.md` stale: says 487-line scene.js and `createScene` wrapper; actual 475 lines, wrapper deleted in Phase 15 (`3d-architecture.md:3,27-29`; `scene.js:465-475`). | fix-now (same F-ARCH-7) |
| F-3D-4 | 19 | Latent GL state bug: `bindMesh` enables attributes conditionally and never disables unsupplied ones; a ring draw after a surface mesh can inherit enabled attribute 1 (`aSeed`) (`gl-core.js:123-138`; ring draws `scene.js:304-315`; surface path `:161-162`). | fix-now: disable unsupplied attribute arrays |
| F-3D-5 | 19 | Dead `dustField` (`gl-core.js:213-222`), `m4id` (`:12`), seed/point-sprite paths. | fix-now (same F-ARCH-5) |
| R2 | 20 | `ROOMY` uses `min-height: 500px` while the two-column CSS starts at 501px (`guide.js:13`; `guide.css:320`). | fix-now: 501 |
| R3 | 20 | Overflow harness checks only guide step 3 at all viewports (`cdp-journey-test.py:381-394`); home unchecked. | fix-now: extend to home excluding `#exploded`; state scope in docs |
| R4 | 20 | Footer Safety link measured 37×44 by dim 20 (`layout.css:326-333`: min-height only, no min-width). | fix-now: `min-width: var(--touch-target)` |
| R5 | 20 | `AGENTS.md:311` says phone-like viewports hide the hero stage; current CSS keeps it (`scene.css:248-255`, min-height 300px). | fix-now: annotate the M3 section |
| R6 | 20 | `fitListbox` 96px floor can exceed a 200px-tall viewport (`search-ui.js:67-78`). | fix-now: clamp floor to available room, or document limit |
| A1 | 21 | Theme toggle name/pressed mismatch (`ui.js:60-66`; `index.html:47`) — same as UI-F5. | fix-now (one fix) |
| A2 | 21 | Cold-load `#main` focus is reset to body by native fragment navigation; alias route and heading focus still apply otherwise (`router.js:161-162`; harness comment at `cdp-journey-test.py:357`). | accept-document: alias contract holds, never 404 |
| A3 | 21 | Combobox stays open on Tab-away; only an outside click closes it (`search-ui.js:162-197,220-222`). | fix-now: close on focusout leaving form/listbox |
| A5 | 21 | No-`showModal` dialog fallback has no focus trap (`ui.js:371-377`); untestable in headless Chrome. | accept-document: deferred reduced-fidelity fallback |
| A6 | 21 | Dialog trigger taken from `document.activeElement`; a Safari mouse click can leave it on body, so focus return targets body (`router.js:98-99`; `ui.js:341,421-423`). | fix-now: pass trigger in event detail |
| F-ARCH-1 | 23 | Dead `initAmbientMotion` wired (`motion.js:221`; `main.js:18,43`). | fix-now (same M2) |
| F-ARCH-2 | 23 | Route section list duplicated: `SECTION_IDS` (`router.js:18`) vs `HOME_SECTIONS` (`motion.js:8`); motion copy lacks `decodeURIComponent` (`router.js:111` decodes). | fix-now: single shared helper |
| F-ARCH-3 | 23 | `inline-build.mjs:54,69` uses template strings as `String.replace` replacements; future `$&`/`$$` in the bundle could silently corrupt output. | fix-now: function replacers |
| F-ARCH-4 | 23 | No post-inline assertion that no local refs remain (`inline-build.mjs:76-90`). | fix-now: add assertion |
| F-ARCH-5 | 23 | Dead GL paths: `dustField` (`gl-core.js:213-222`), `m4id` (`:12`), seed/point-sprite code. | fix-now |
| F-ARCH-6 | 23 | Wide dead-token surface: glow/field/sheen/grain/scrim (`tokens.css:90-97,247-254,316-323`), `--bp-*` (`:146-149`), `--tilt-*`/`--scroll-y` (`:175-177`), component aliases; none consumed outside tokens.css. | fix-now: prune in all 3 blocks |
| F-ARCH-7 | 23 | Stale `3d-architecture.md` (`:3,27-29` vs 475-line `scene.js`, only `createSceneEngine` at `:465-475`). | fix-now (same F-3D-3) |
| S-1 | 24 | User-facing status copy references internal "verification register" (`guide.js:75-76`). | fix-now: plain wording; keep status value |
| S-2 | 24 | Unsourced rationale claims in guide explanations, e.g. "among the most common causes", tip method (`guides.js:75,85,94-95,115`). | human-only: verifier confirms or labels (V-1) |
| S-3 | 24 | Present-tense "safety-checked" copy and "Phase 02" jargon (`index.html:89,184,268`; title `:8`). | fix-now: non-claiming copy; remove phase jargon |
| S-4 | 24 | Stale doc counts: `AGENTS.md:93` ("30 problem titles"), `:272` ("Remaining 29 problems"), `:434` ("Other 29 problems"); actual 9 devices / 33 problems / 1 guided / 32 without guide. `README.md:16` no longer carries a count (only Phase 02 wording). | fix-now |
| S-5 | 24 | Sources sit in a `<details>` disclosure on phones. | accept-document: allowed; safety/stop/escalation stay uncollapsed |
| S-6 | 24 | Illustration coordinates are schematic (`illustrations.js`). | accept-document: labelled diagrams, not scale drawings |
| C-8 | 25 | Stale `3d-architecture.md`; `mark('ready')` after `drawImage` does not call `gl.getError` (`scene.js:285-286`). | fix-now doc; keep "ready ≠ pixels" label; error check optional |
| F-ARCH-8 | 23 (nit) | Size headroom: `scene.js` 475/500, `ui.js` 443/500 (`wc -l`). | accept-document: slim before adding |
| F-ARCH-9 | 23 (nit) | Harness fixed sleeps (`cdp-journey-test.py:305,312,353`) and hardcoded Chrome/ports; Phase 12 first run failed `keyboard-finish-destination`, rerun passed. | accept-document: record harness-timing flake risk |
| F-ARCH-10 | 23 (nit) | Shared DOM helper duplication (dim 23 review; no line ref recorded). | accept-document |
| F-ARCH-11 | 23 (nit) | Out-of-range step hash is clamped on render but not canonicalized in the URL (`router.js:128-136`; `guide.js:64`). | fix-now: `history.replaceState` canonical hash |

**Conditions tracked separately (not counted as findings):** C1 (dim 18, GPU
playback/FPS unproven), C2 (dim 18, live reduced-motion toggle not
runtime-asserted), V-1 (dim 24, human sign-off unwaivable).

## Human testing still required (NOT RUN / BLOCKED)

None of the following may be reported as passed. Labels are deliberately not
compressed:

- Visual inspection — **BLOCKED** (`Read` returns no image content; Pillow
  raster validity ≠ visual QA). Visual QA has not passed.
- Physical-GPU rendering/orientation + FPS — **NOT RUN** (software-GL
  `ready` status and prose-only SwiftShader readback only). Covers F-3D-1, C1.
- WebGL context-loss/restoration runtime — **NOT RUN** (F-3D-2).
- Live reduced-motion toggle — **not runtime-asserted** (C2).
- Lighthouse — **NOT RUN** (not installed; Vite-only policy).
- axe-core — **NOT RUN** (not installed; Vite-only policy).
- Physical Android — **NOT RUN** (low-end device performance/rendering, C7).
- TalkBack — **NOT RUN**.
- NVDA — **NOT RUN**.
- 200%/400% zoom + 360/430 widths — **NOT RUN** (viewports probed were
  320/390/844×390/768/1024/1440; 360/430 not probed).
- Guide human sign-off — **PENDING**: verification owner name + review against
  Apple Support 108805 recorded in `docs/content/verification-register.md`
  (currently "NAME CONFIRMATION REQUIRED", status `PENDING_VERIFICATION`).
  The guide stays `PENDING_VERIFICATION`; never fabricate the name or status.

## Exact next steps

1. **Post-Council remediation pass** (one coder pass + one doc pass; no new
   dependencies; keep every file <500 lines and prefer deletion):
   - Code fixes: **UI-F1/C-2**, **R1**, **A4**, **C-6**, M1–M4, F-3D-4,
     R2, R4, R6, A1/UI-F5, A3, A6, F-ARCH-2..6, S-1, S-3, F-ARCH-11;
     adopt or explicitly document the smaller UX minors (UI-F2–F6).
   - Doc fixes: **C-4** (`responsive-strategy.md`), F-3D-3/F-ARCH-7/C-8
     (`3d-architecture.md`), R5 (`AGENTS.md:311`), S-4 counts
     (`AGENTS.md:93,272,434`), date-stamp the 139,343 B block in
     `qa-report.md` (C-5).
   - Harness: cross-category Enter assertion (UI-F1); hero-search fold
     assertions at 844×390 and 768×450 (R1); home overflow excluding
     `#exploded` (R3/C-4); write the run log into the repo and run ≥3× (C-5).
   - Rebuild and confirm ≤153,600 B; rerun the harness and record every
     NOT RUN item above as still NOT RUN unless actually executed.
   - `scene.js` starts at 475 lines and `ui.js` at 443 — slim (M2/F-ARCH-5)
     before adding any new code.
2. **Phase 02 gate — decide C-3 first:** open Phase 02 only after a written
   byte/scope decision: how many guides the remaining 12,409 B headroom can
   fund, illustration weight per guide, whether to trim the 3D layer, and
   whether "150KB" means 153,600 B (`150 * 1024`) or 150,000 B. The ~300KB
   estimate for 32 guides is an extrapolation, not a measured build.
3. **Human verification (V-1, unwaivable):** record the verification owner's
   NAME and review the iPhone 13 charging guide against Apple Support 108805
   in `docs/content/verification-register.md`; confirm or label S-2 rationale
   claims; only then may status move off `PENDING_VERIFICATION`.
4. **Evidence runs:** perform the physical-GPU, context-loss, reduced-motion,
   Lighthouse, axe-core, physical Android, TalkBack, NVDA, zoom/width and
   visual checks; each becomes PASS only with a stored artifact/log.
5. **Dec 26–27 go/no-go checkpoint** (standing Council directive from
   2026-12-20): if exit items remain unmet, strip/descope the WebGL swarm and
   scrubbed exploded view to the static manual as previously agreed.
6. **Do not deploy** with present-tense "safety-checked" copy and 32 "Guide in
   preparation" rows; do not describe the result as an unconditional PASS.

## Phase 26 source verification notes (doc-vs-source spot checks)

- UI-F1/C-2 confirmed: `render()` filters `searchDevices(DEVICES, state.query, state.categoryId)`
  (`ui.js:300-301`), `applyQuery` only normalizes and renders (`:325-327`),
  while suggestions search all `DEVICES` (`search-ui.js:95`) and a suggestion
  switches tabs only on the suggestion path (`:130-134`).
- Theme toggle: `index.html:47` ships `aria-label="Light theme"
  aria-pressed="false"`; `ui.js:60-66` comment claims a static name but the
  code still sets `aria-label` from the target theme (UI-F5/A1 confirmed,
  with comment mismatch).
- Copy: `index.html:8` title, `:89` hero-sub "checked against safety risks
  first", `:184` "Preview catalogue — verified step-by-step guides arrive in
  Phase 02", `:268` "safety-checked instructions". The "safety-checked" phrase
  is at `:268`; `:89` is the hero-sub line.
- 3D doc: `3d-architecture.md:3` says 487 lines and `:27-29` describes a
  `createScene` wrapper; `wc -l src/lib/scene.js` = 475 and only
  `createSceneEngine` exists (`scene.js:465-475`). `gl.viewport` at `:248` and
  9-arg `drawImage` at `:285` match the docs.
- Inliner: `inline-build.mjs:9` `const LIMIT = 150 * 1024`; replacement
  strings at `:54` and `:69`; no post-inline local-ref assertion in `:76-90`.
  `dist/index.html` = 141,191 B on disk; `qa-report.md:16,21` quotes 139,343 B
  (Phase 9 run) — C-5 stale-size context confirmed.
- Content counts: `catalog.js` → 9 devices, 33 problems; `guides.js` → 1 guide
  key (`p-iphone13-port`), status `PENDING_VERIFICATION` at `:61`.
  `AGENTS.md:93` says "30 problem titles"; `:272` and `:434` say 29 problems.
  `README.md:16` carries Phase 02 wording, not a 29/30 count (do not cite it
  as a stale-count line).
- Responsive docs vs harness: `responsive-strategy.md:55-57` claims computed
  grid-column assertions, but `cdp-journey-test.py:380-395` loads
  `GUIDE + '/steps/3'` at all six viewports and inspects only
  `.guide-step-layout` plus overflow; no home/grid check exists — C-4/R3
  confirmed. `hero.css:95-101` compact rule does not hide `.hero-stage`, and
  `scene.css:248-255` sets its min-height to 300px — R1 mechanism confirmed;
  the 417 > 390 fold measurement is dim 20's, not re-measured here.
- Token/dead-code greps: `--glow-*`, `--field-*`, `--sheen`, `--grain-opacity`,
  `--scrim-top`, `--bp-*`, `--tilt-*` appear only in `tokens.css`;
  `ambient-paused` and `is-scrolled` are written in `motion.js:228,30` with no
  CSS consumer. `initAmbientMotion` is still imported and tracked in
  `main.js:18,43`.
- GL binding: `gl-core.js:123-138` enables `aPos`, `aNor`/`aSeed` only when
  supplied and never disables them; ring draws pass through `bindMesh` at
  `scene.js:313` — F-3D-4 mechanism confirmed.
- A11y/responsive specifics: `.search-input` sets `outline: none`
  (`components.css:297-305`); the forced-colors block (`:441-454`) has no
  search focus-within outline and no `.search-submit`/`.search-clear` border —
  A4 confirmed. `.device-dialog[open]` (`cards.css:228-232`) has no `z-index`;
  `.site-header` is `z-index: 50` (`layout.css:8-16`) — C-6 confirmed.
  `ROOMY` min-height 500 (`guide.js:13`) vs 501 (`guide.css:320`) — R2
  confirmed. `fitListbox` floor `Math.max(96, …)` (`search-ui.js:67-78`) — R6
  confirmed.
- Contrast: recomputed from token hex values in this phase; results above
  match `design-system.md:62-66`.

## Files

- Created: `docs/redesign/council/council-report.md` (this file).
- Modified: none. `AGENTS.md` session handoff was not edited by Phase 26.

## Post-Council Remediation Addendum (2026-12-22)

Three sequential remediation work orders ran after this report: **A** (UI,
a11y, responsive, copy), **B** (performance, GL, architecture, build), **C**
(evidence scripts, copy), then this documentation-only **D** sync. No new
dependencies (Vite-only); nothing committed or deployed; no application source
was edited by D.

**Verdict remains PASS WITH CONDITIONS.** No Critical finding arose during
remediation. The two code-fixable Majors (UI-F1, R1), the documentation-accuracy
Major (C-4) and the Moderate fixables (A4, C-6, C-5) are addressed below, but
an unconditional PASS is **not** claimed: visual, physical-GPU, assistive-tech,
Lighthouse, axe-core, physical-Android, zoom and human sign-off conditions
remain unrun (list below).

**Build:** 141,191 B (Council) → 142,646 B (after A) → 138,550 B (after B) →
**138,535 B** (after C). Limit 153,600 B (`150 * 1024`); headroom **15,065 B**.
`dist/` contains `index.html` only.

**Evidence now stored in the repo:**
- `docs/redesign/cdp-final-run.log` — fresh full harness run
  (`python -I scripts/cdp-journey-test.py`) exit 0 on 138,535 B,
  `phase9-failures: 0 []`, console/network PASS `[]`. The harness (now 499
  lines) exited 0 on three consecutive runs on this build; the final run's log
  is the stored one.
- `docs/redesign/cdp-evidence-check.log` — `scripts/cdp-evidence-check.py`
  (379 lines; headless Chrome `--disable-gpu`, software GL; ports
  14174/19262) exit 0, 0 failures, console/network PASS: `webgl-baseline-ready`,
  `webgl-context-lost-fallback`, `webgl-context-restored-ready`,
  `webgl-route-dispose`, `reduced-live-toggle-static`,
  `reduced-live-scroll-ignored`, `reduced-live-toggle-resumes-scroll`,
  `forced-colors-search-outline`, `forced-colors-search-borders`,
  `theme-toggle-name-pressed` all PASS.
- `docs/redesign/gl-readback.log` — `scripts/gl-readback-check.py` (239 lines;
  headless Chrome without `--disable-gpu`, `--use-angle=swiftshader
  --enable-unsafe-swiftshader`; ports 14175/19263) exit 0. Renderer is
  software SwiftShader (ANGLE/Vulkan 1.3.0). Non-blank central bands on both
  canvases at 1440×1000 (hero 464×356 vs explode 508×636), 1024×900 (408×356
  vs 476×596) and 390×844 (354×296 vs 354×444) — unequal intrinsic sizes. The
  script itself prints `orientation: UNPROVEN`.

### Disposition by finding

| Disposition | Findings |
|---|---|
| **Fixed (source-verified)** | **UI-F1/C-2** cross-category submit switches to first matching tab before render (`ui.js:320-337`; harness `ui-f1-cross-category-submit` PASS). **R1** short-landscape hero trimmed and stage hidden (`hero.css:103-112`, `scene.css:257-261`; harness folds 844×390 and 768×450 PASS `291|390|none|453`, `291|450|none|453`). **M1** tab ink/nav indicator transform-only (`interactions.css:86-123`, `ui.js:95-99`). **M2/F-ARCH-1** `initAmbientMotion` deleted (`motion.js` 208 lines, `main.js` 50). **M3** scene failure clears `needsDraw` (`scene.js:241,243`). **M4** `--scroll-y`/`is-scrolled` removed (`rg` none in `src`). **F-3D-4** `bindMesh` disables unsupplied `aNor` (`gl-core.js:122-135`); rings use position-only `LINE_VS`/`LINE_FS` (`:244-260`), no `aSeed` — ring appearance intentionally changed (previously read leaked normals). **F-3D-5/F-ARCH-5** dead GL paths removed (`gl-core.js` 287→260; `scene.js` 474 lines, no `createScene` wrapper). **F-ARCH-2** shared `src/lib/routes.js` (17 lines) used by `router.js:17` and `motion.js:6`. **F-ARCH-3/4** function replacers (`inline-build.mjs:54,69`) and local-ref assertion (`:77-83`). **F-CD4/F-ARCH-6** 40 zero-consumer tokens pruned across 3 blocks (`tokens.css` 334→258 lines); 0 still referenced. **C-6** `.device-dialog[open]` `z-index:60` (`cards.css:228-233`); header backdrop-filter removed, solid surface (`layout.css:8-14`). **A4** forced-colors search outline/borders (`components.css:441-464`). **A3** combobox closes on focusout; listbox mousedown prevents close before click (`search-ui.js:199-220`). **A6** dialog trigger passed in event detail (`ui.js:430-434`, `router.js:94-96`). **UI-F5/A1** static "Dark theme" name, `aria-pressed` = dark (`index.html:47`, `ui.js:62-69`). **UI-F2** status echoes typed query + `#browse-clear` (`index.html:182-187`, `ui.js:298`, `search-ui.js:232`, `layout.css:168-196`). **UI-F3** unguided device rows non-interactive (`router.js:94-96`); dialog code retained but no in-app producer of `repairiq:open-dialog` remains in normal flow (dead in normal flow — open item). **R2** ROOMY `min-height:501px` (`guide.js:10-13`). **R4** footer link `min-width:var(--touch-target)` (`layout.css:346-352`). **R6** `fitListbox` floor clamped (`search-ui.js:76-80`). **F-ARCH-11** step hash canonicalized via `history.replaceState` (`router.js:180-187`). **F-CD1** favicon `%239A3412`/`%23F4F0E8` (`index.html:9`). **F-CD2** micro-labels 01–05 and `FIG. 01`. **F-CD3** stale comments fixed (`guide.css:3-4`, `cards.css:61`). **S-1** plain status wording (`guide.js:73-76`; still `PENDING_VERIFICATION`). **S-3** non-claiming title/hero-sub/preview/step copy; h1 "Repair help, step by step."; `CATALOG_NOTICE` 'Preview catalogue — step-by-step guides are being added.' |
| **Runtime-verified — headless software GL only** | **F-3D-2** forced context loss/restoration/fallback and route dispose (`cdp-evidence-check.log` PASS); **C2** live reduced-motion toggle static + scroll ignored + resume PASS. Headless Chrome with `--disable-gpu` (software GL), **not** physical GPU or real device. |
| **Still a condition / narrowed** | **F-3D-1** orientation and physical-GPU pixels: readback only shows non-blank unequal-size canvases on SwiftShader; `orientation: UNPROVEN`, physical GPU NOT RUN. **C-1** non-claiming copy mitigates promise; 1 pending guide + 32 "Guide in preparation" rows remain (do not deploy with dead ends). **C-3** headroom now 15,065 B, still requires a Phase 02 byte/scope decision (150KB = 153,600 vs 150,000 B ambiguous; 33 problems / 1 guide; 3D layer budget). **C-7** low-end Android NOT RUN (header blur removed; GL costs still unmeasured). **C1** GPU playback/FPS NOT RUN. **C-8** `gl.getError` skipped (sync point/false-failure risk; ready ≠ pixels). |
| **Accepted / deferred** | **A2** cold-load `#main` focus reset by native fragment navigation — accept-document (alias route holds). **A5** no-`showModal` dialog fallback Tab-wrap deferred (untestable in headless; fallback stacking now fixed by C-6). **S-5** sources in `<details>` on phones accepted. **S-6** schematic diagrams accepted (visual QA still needed). Optional "Jump to Step 1" link skipped. **F-ARCH-8/9/10** informational/nits (harness sleeping/timing flake risk remains recorded). **F6** sticky-`failed` accepted unchanged. |
| **Human-only** | **V-1** guide human sign-off unwaivable — guide remains `PENDING_VERIFICATION`, owner NAME CONFIRMATION REQUIRED in `docs/content/verification-register.md`. **S-2** unsourced rationale claims in `src/data/guides.js` (~lines 75, 85, 94–95, 115) listed in `docs/content/repair-source-record.md` for the verifier to confirm/label against Apple Support 108805; guide data and status unchanged. |

### Remaining NOT RUN / BLOCKED (never compress to verified)

Visual inspection **BLOCKED** (`Read` returns no image content; checked-in
screenshots under `docs/milestone-3/` and `docs/maestro/evidence/` still show
pre-remediation hero copy until regenerated; harness screenshots go to temp
dirs). Physical-GPU pixels/orientation **UNPROVEN** (F-3D-1). Physical-GPU
context loss/restoration **NOT RUN** (headless software-GL pass logged only).
GPU playback/FPS **NOT RUN**. Lighthouse **NOT RUN**. axe-core **NOT RUN**.
Physical Android **NOT RUN**. TalkBack **NOT RUN**. NVDA **NOT RUN**.
200%/400% zoom **NOT RUN**. 360/430 widths **NOT RUN**. Real Windows High
Contrast **NOT RUN** (forced-colors was CDP emulation only). Guide human
sign-off **PENDING** (V-1). Dec 26–27 go/no-go checkpoint still applies.

### Exact next steps after remediation

1. **Human verification (V-1, unwaivable):** record the verification owner's
   NAME and review the iPhone 13 charging guide against Apple Support 108805 in
   `docs/content/verification-register.md`; confirm or label the S-2 claims in
   `docs/content/repair-source-record.md`; only then may status leave
   `PENDING_VERIFICATION`.
2. **Phase 02 gate — C-3 first:** written byte/scope decision (headroom 15,065 B;
   150KB unit ambiguity; how many guides/illustrations the budget can fund;
   whether to trim the 3D layer). Do not author content against an unfunded
   budget.
3. **Unrun verification list:** physical GPU (pixels/orientation, context loss,
   FPS), Lighthouse, axe-core, physical Android, TalkBack, NVDA, 200%/400%
   zoom, 360/430 widths, real Windows High Contrast, visual inspection; each
   becomes PASS only with a stored artifact/log. Regenerate checked-in
   screenshots before visual review.
4. **Dec 26–27 go/no-go:** if exit items remain unmet, strip/descope the WebGL
   swarm and scrubbed exploded view to the static manual as previously agreed.
5. **Decide UI-F3:** whether to remove the now-unwired device-dialog code or
   keep it documented as unused. Do not deploy with 32 "Guide in preparation"
   rows; do not describe the result as an unconditional PASS.
