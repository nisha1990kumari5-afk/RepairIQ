# REPAIRIQ - Memory

## 1. Project Identity
- **Name**: RepairIQ
- **Purpose**: Searchable, step-by-step device repair guidance platform
- **Primary Users**: DIY enthusiasts, everyday users, students needing structured repair help
- **Core Value**: Safety-aware, verified troubleshooting without AI provider dependencies

## 2. Confirmed Requirements
### 2.1 Embarko Competition Rules
- Individual entry only (no teams)
- App must stay live until Jan 9, 2027
- Public posts with #DeployWithEmbarko must stay public
- Video: 40s-3min, phone/screen recorded, shows app + steps
- App link must be in post description
- 250 prizes available, $7,384 total ARV
- Winners announced Jan 9, 2027

### 2.2 Technical Requirements
- **Mobile**: iOS/Android browsers (Safari, Chrome)
- **Desktop**: Chrome, Firefox, Safari, Edge (latest)
- **Responsive**: Mobile-first, desktop-friendly
- **Performance**: <3s load on 3G
- **Size**: Hard entry gate 5,000,000 B; per-asset gate 5,000,000 B; total gate 15,000,000 B. Embarko single-call `deploy_app` transport threshold 150,000 B (entry exceeds → multi-part upload path: `start_upload`→`add_upload_files`→deploy_upload`, verified 25 MB / 2,000 files per session). Current v5 premium visuals build: `dist/index.html` 154,328 B + `assets/three-GBchB9x1.js` 597,477 B + `assets/world3d-DH5U8WCc.js` 4,679 B + `assets/exploded-view-C1CmtiT5.js` 25,255 B + `assets/images/*.webp` ~159 KB; total ~782 KB raw / ~214 KB gzip. Entry over 150,000 B → multi-part upload required.
- **Accessibility**: WCAG 2.1 AA target — automated evidence passes (axe-core 4.10.2 0 violations, Lighthouse a11y 100) with manual `color-contrast` incomplete nodes and real AT/device checks NOT RUN
- **Privacy**: No personal data collection, no tracking
- **Security**: Input validation, safe repair instructions

### 2.3 Embarko Deployment Rules
- App name: 3-63 lowercase letters/digits/dashes
- Live link: `your-app-name.embarko.app`
- Claim link opens after 24h to keep app past initial period
- Must stay live until winners announced

## 3. Architecture Decisions
### 3.1 Technology Stack
- **Frontend**: Static HTML/CSS/JS (Vite) - zero backend
- **Hosting**: Embarko free tier (no API keys)
- **Search**: Client-side filtering (no external API)
- **Photo**: Client-side file input only

### 3.2 Data Model
- **Devices**: id, name, category, brand, model
- **Problems**: id, deviceId, title, description, category, severity
- **Steps**: id, problemId, stepNumber, instruction, imageUrl?, safetyWarning?
- **Search index**: device name tokens + problem keywords

### 3.3 Key Trade-offs
- **Static-first**: No backend, no API dependencies
- **Client-side only**: All logic in browser
- **Embarko compatibility**: Single HTML deployment
- **Minimal dependencies**: Vanilla JS, system fonts only

## 4. Completed Work (Phase 00)
- [x] PRD.md - Product requirements
- [x] Architecture.md - Technical architecture
- [x] Rules.md - Project constraints & standards
- [x] Phases.md - Development roadmap
- [x] Design.md - Complete design system
- [x] Memory.md - Persistent project decisions
- [ ] AGENTS.md - Agent handoff protocol (in progress)

## 5. Unresolved Decisions
- **Photo assistance**: Should we add basic photo upload capability? (Yes - optional, client-side only)
- **Content structure**: How detailed should repair steps be? (Balanced: manufacturer-verified, not overly technical)
- **Search indexing**: Should we include problem descriptions in search? (Yes - fuzzy matching on keywords)
- **Step numbering**: Should steps be numbered sequentially? (Yes - for clarity and progress tracking)

## 6. Important Lessons
- **Research first**: Embarko rules require strict adherence to deployment requirements
- **Zero-budget focus**: All decisions must consider free tools and Embarko compatibility
- **Mobile-first**: Must work flawlessly on small screens before desktop
- **Safety first**: Every step must include risk assessment
- **Consistency**: All documents must align in requirements and constraints

## 6b. Design Decisions (2026-12-20 redesign)
- Direction "Bench Manual" selected over Clinical Lab / Midnight Arcade
  (`docs/design-research/design-direction-comparison.md`).
- Palette: warm paper `#f3efe6` / ink `#1a1710` / burnt orange `#c2410c`;
  dark `#14110b` / `#f5efe0` / accent `#ff8a3d`. All text pairs measured >=4.5:1.
- Typography: system sans + Georgia serif display word + ui-monospace spec
  labels. No external fonts (Rules.md).
- 3D: CSS-3D DOM layers only. Three.js/GSAP/OGL rejected on measured raw
  size vs the 150KB gate (`docs/design-research/library-evaluation.md`).
- Exploded view is scroll-scrubbed (`--explode`), reassembles on scroll-up,
  text-equivalent cards beside it, static under reduced motion.
- Swarm effect reimplemented originally; reference repo has no license,
  no code copied.
- Unslop (CC BY 4.0, Damir Sokolovsky) installed at ~/.agents/skills/unslop;
  audit drove: removed float loop + hue gradient, solid accent progress bar.

## 6c. Milestone 2 Decisions (2026-12-20)
- Hash routing adopted (contract in Architecture.md §7c); step state in URL.
- First guide: iPhone 13 charging (Apple Support 108805), original wording,
  status PENDING_VERIFICATION — human owner name still to confirm.
- Risk classes routine/caution/technician; publication gate VERIFIED only
  after recorded human sign-off (verification-register.md).
- Council directives carried forward: design frozen; Dec 26-27 go/no-go.

## 7. Next Agent Instructions
The next agent will implement Phase 01 by setting up the Vite project structure and creating the core UI shell, after Phase 00 acceptance gate is confirmed.

**AGENTS.md section to read**: Current project phase, active task status, work completed, work remaining, decisions made, issues/blockers, tests executed, next agent's precise starting instructions.

## 8. Milestone 3 Decisions (2026-12-20)
- Illustrations are inline SVG built with `createElementNS` (no
  `innerHTML`, no image assets, no network) so the single-file build
  stays self-contained and 150KB gate holds (106,328 bytes at handoff).
- Disclosure via native `<details>`: accessible without JS; initial
  `open` set by viewport (≥768px) at render time only.
- Reveal bug root cause: `initReveal()` ran once at boot and only
  observed static home nodes; route-rendered guide/device content had
  `html.js [data-reveal] { opacity: 0 }` with no observer → invisible
  or never animated. Fixed with shared observer + `refreshReveals()`
  called inside router `showView()`.
- Headless Chrome here reports `prefers-reduced-motion: reduce`, so the
  animated IO path is verified by code review + state assertions, not
  visually observed. Recorded as limitation.
- Harness: use `python` (not `python3`) when spawning http.server as a
  subprocess on this machine; pass a fresh temp `--user-data-dir`.
- No paid assets/APIs used; no new dependencies.

## 9. Premium Redesign Decisions (2026-12-22, Phases 6–13)

- Direction: Industrial Editorial (Candidate D) supersedes Bench Manual for
  presentation — warm paper `#F4F0E8`, graphite `#171A17`/`#202521`, burnt
  orange `#9A3412`, copper `#C65D3A` (large/UI only, 3.67:1 on paper).
  System fonts only; Vite-only deps; single-file ≤153,600 B.
- 3D: one offscreen WebGL context + 2D `drawImage` copies (`scene.js:1-6`);
  Phase 12 epoch sizing + viewport sub-rect (`:228-237,248,285` — handoff
  refs `:261,298` drifted). Sub-rect orientation NOT visually proven.
  Sticky-failed accepted (`scene.js:126` shortcut comment).
- Phase 12: `--color-border` = `--color-border-strong` (dark `#7F877E`
  3.14–5.01:1, light `#7C766B` 3.36–4.25:1); skip link intercepts click —
  no hash change, focuses active heading; `#main` kept as home alias in both
  `router.js:18` and `motion.js:8`; search submit focuses `#browse-title`;
  forced-colors ButtonText borders on card/guide/problem.
- Build 141,191 B (Phase 13 rerun; historical — superseded by §10,
  138,535 B after remediation). CDP Phase 12: first run exit 1 (sole
  `keyboard-finish-destination` FAIL), rerun exit 0 — flake recorded in
  `docs/redesign/implementation-report.md`.
- NOT RUN: visual inspection (BLOCKED), WebGL context-loss runtime,
  Lighthouse, axe-core, physical Android, TalkBack, NVDA, 200%/400% zoom.
  Guide remains `PENDING_VERIFICATION` (owner sign-off still required).

## 10. Post-Council Remediation Decisions (2026-12-22)

- Three remediation work orders ran after the Council report: A
  (UI/a11y/responsive/copy), B (performance/GL/architecture/build), C
  (evidence scripts/copy); D synced docs. No new dependencies; no commit or
  deploy. Council verdict remains **PASS WITH CONDITIONS**.
- Build trajectory: 141,191 B (Council) → 142,646 (A) → 138,550 (B) →
  138,535 B (C); limit 153,600 B; headroom 15,065 B.
- Evidence logs stored in `docs/redesign/`: `cdp-final-run.log` (harness
  exit 0 on 3 consecutive runs on 138,535 B; final run saved),
  `cdp-evidence-check.log` (headless software-GL runtime PASS for context
  loss/fallback/restoration, route dispose, live reduced-motion toggle,
  forced-colors search, theme toggle state), `gl-readback.log` (SwiftShader
  non-blank unequal-size readback; `orientation: UNPROVEN`).
- Design/architecture: 40 dead tokens pruned (`tokens.css` 258 lines);
  `initAmbientMotion` removed; `--scroll-y`/`is-scrolled`/`--tilt-*` removed;
  indicators transform-only; shared `src/lib/routes.js`; F-3D-4 fixed
  (rings position-only; ring look intentionally changed); dead GL paths
  removed (`gl-core.js` 260 lines, `scene.js` 474); inliner function
  replacers + local-ref assertion; favicon/numbering/static theme-toggle
  name/non-claiming copy.
- Still NOT RUN/BLOCKED: visual inspection (checked-in screenshots
  pre-remediation), physical-GPU pixels/orientation, physical-GPU context
  loss/restoration, GPU FPS, Lighthouse, axe-core, physical Android,
  TalkBack, NVDA, 200%/400% zoom, 360/430 widths, real High Contrast; guide
  human sign-off V-1 (`PENDING_VERIFICATION`) and S-2 claims listed in
  `docs/content/repair-source-record.md`.
- Open: C-3 Phase 02 byte/scope decision (150KB unit ambiguity; 33 problems /
  1 guide); UI-F3 dialog code unwired (no in-app `repairiq:open-dialog`
  producer) — decide keep documented or remove. Dec 26–27 go/no-go stands.

## 11. Product Phase 02 — Core Platform Decisions (2026-12-23)

- **Scope conflict resolved:** the 2026-12-23 brief (seven product phases; Phase 02 =
  Core Platform) supersedes the older `Phases.md` "Content & Data" plan. No new guides
  were authored; guide stays `PENDING_VERIFICATION`. Written C-3 decision for this scope:
  no guide content added, build stays below both 150,000 B and 153,600 B (148,932 B).
- **Search:** catalogue-wide first pass; multi-category matches use a search-only
  `All categories` tab (hidden outside search; skipped by keyboard; clear restores the
  previous category); single-category matches select that tab. Alias/compact/token
  matching plus problem synonyms/category terms live in `catalog.js` + `search.js`.
  Suggestions rank device identity first, then problems; problem suggestions navigate to
  the guide when one exists, else the problem page.
- **Problem view:** new route `#/devices/<cat>/<dev>/problems/<pid>` + `#problem-view`.
  Device rows link problem titles to it; guided problems show status + Open guide;
  unguided problems show honest "No guide available yet" state with recovery links and
  available-guide list. `/problems/<pid>/guide` without a guide canonicalizes to the
  problem page; unknown ids are 404 (not silently the device page).
- **Status wording:** single source `src/lib/status.js` (`PENDING VERIFICATION` →
  "not yet checked and approved by a human reviewer"; only VERIFIED may claim human
  approval). Visible source brief added above guide fold.
- **Catalogue notice:** "Catalogue preview: 9 devices and 33 listed problems. 1 guide is
  pending human verification; no other problem has a guide yet."
- **Evidence:** `docs/phase-02/` logs (baseline, build, unit 12/12, Phase 02 journey
  90/90, legacy 86/86, evidence, GL) + 21 fresh screenshots inspected in-session. Visual
  inspection worked via the image read tool this session (previous BLOCKED note was
  environment-specific); still not physical-device or independent human visual QA.
- **Constraints:** Vite-only deps unchanged; no network/AI/photo/backend/deploy; all
  files <500 lines (`ui.js` 491 physical / 490 newline-terminated, `phase02-journey-test.py` 493); build headroom tight
  (1,068 B under 150,000 B) — future additions need size review.
- Independent Council verdict: **PASS WITH CONDITIONS**
  (`docs/council/phase-02-core-platform-verdict.md`). Feasible findings remediated
  (compound device+issue search, Browse-all reset, 150,000 B check, scoped empty
  wording, hyphen query, forced-colors tab cue, h1 headings, consistent rows,
  chip-clear 44px, real 1024 screenshot, guide step3 evidence, docs sync) and
  functional recheck PASS. Conditions remain: V-1/S-2 human sign-off, physical
  GPU/Android/AT/Lighthouse/axe/zoom/real High Contrast NOT RUN, 32 problems without
  guides, 1,068 B headroom under 150,000 B, accepted A5/UI-F3.
- Maestro: prior 26-phase session archived intact; new session
  `2026-12-23-repairiq-phase-02-core-platform` records phases 1–6 (phase 6 final
  report/handoff).

## 12. Product Phase 03 — Interactive Diagnostic Paths Decisions (2026-12-23)

- **Authorization/conflict resolved:** the 2026-12-23 execution brief is authoritative
  for Phase 03 scope; the old one-line Phase 03 note in `Phases.md` was replaced by the
  approved scope, progress and exit gate. No Phase 02 decision/status was overwritten.
- **Content honesty:** only `p-iphone13-port` has an evidence-backed diagnostic flow
  (`diag-iphone13-charging`, Apple Support 108805 + existing pending guide safety notes,
  reused from `guides.js`); 6 questions, 8 outcomes, 22 terminal paths, max depth 6, no
  cycles; visible stop notes on Q4–Q6 reuse guide `stopIf` strings; status
  **PENDING_VERIFICATION**. The other 32 problems show a one-line honest unavailable
  note. Existing guide remains `PENDING_VERIFICATION`. Records:
  `docs/content/diagnostic-source-record.md`, `diagnostic-verification-register.md`
  (pending verifier flags: 80% wording nuance, "Not supported" pathway gap, new short
  outcome/stop wording).
- **Engine/data model:** pure `src/lib/diagnostic-engine.js` replays the URL answer
  trail (`stepDiagnostic`), fails closed to `invalid` on unknown/extra answers, loops,
  missing targets/outcomes or malformed data; `maxQuestions` cycle-safe; full graph
  `validateDiagnostics` exercised by 24 unit checks (validator tree-shaken from the
  production bundle to protect the size gate). Flow schema is compact arrays in
  `src/data/diagnostics.js`.
- **UI/routing:** `#/devices/<cat>/<dev>/problems/<pid>/diagnose[/<answerId>...]`
  renders into the shared `#problem-view/#problem-root` shell; one question at a time
  native radio/fieldset form, visible progress text, Back/Continue/Restart, review list
  with Change links (names include question), short outcome copy with text kind labels
  and stop/service/resolved styling, guide links only where relevant (limited/check/
  service; not stop/damaged/port/p80/ok). Unsupported `/diagnose` canonicalizes via
  replaceState to the problem page with a one-line unavailable note; invalid trails show
  a safe invalid state; problem page keeps one guidance card with guide primary +
  secondary `Start troubleshooting` + pending chip. No storage/network/persistence;
  answers live only in the hash/history.
- **Safety:** safety screen is question 1; hazard/unsure → `stop` (no guide link, full
  expanded safety text); damaged accessory and port hazards are stops ("may need
  service" wording handles uncertainty); visible "Stop if:" notes on Q4–Q6 reused from
  guide `stopIf` strings (Q6 also has explicit "Buttons damaged or stuck" answer);
  service is professional escalation; `limited` refuses diagnosis; `ok` explicitly says
  not a confirmed diagnosis; every question offers an unsure/safe route; all wording
  traced in the diagnostic source record (pending human confirmation).
- **Accessibility/responsive (Council remediation):** h1/h2/h3 hierarchy,
  fieldset/legend/radio labels, aria-labelledby, persistent `#diag-live` role=status
  aria-live=polite aria-atomic=true updated asynchronously, state heading always focused
  on diagnostic routes (initial + transitions; scroll only on same-route transitions),
  outcome heading `aria-describedby` body, role=alert error + fieldset
  `aria-describedby` + focus first radio, 2px focus-within ring, 44px options/actions/
  Change links, reduced-motion/forced-colors (1px ButtonText borders), non-colour kind
  labels, short-height (≤500px) compaction keeps question + first option in 844×390
  first viewport (option top 369px), `scroll-margin-top:3rem` keeps progress visible,
  7 routes × 6 viewport overflow sweep. Accepted minors: Back/Change reopen unchecked;
  pre-existing problem-page h1→h3 skip; no checked-row/desktop max-width cap. Real
  AT/device/zoom/High Contrast NOT RUN; live-region real AT announcement not verified.
- **Build/size:** HTML markup compaction in `scripts/inline-build.mjs` (outside
  style/script; comments, tag whitespace, simple attribute unquote, void slash,
  block-boundary whitespace; post-compaction local-ref assertion); dead CSS/tokens
  pruned; 153,600 B hard gate unchanged. Final build **153,255 B** (345 B under gate);
  exceeds the 150,000 B preferred Embarko single-call threshold by 3,255 B — explicit
  byte/scope decision `docs/phase-03/byte-scope-decision.md` requires the official
  multi-part `start_upload`/`add_upload_files`/`deploy_upload` path in Phase 06
  (transport change, not hard app limit). Vite-only dependencies unchanged.
- **Phase 02 test change:** `scripts/phase02-journey-test.py`
  `p2-build-preferred-deploy-threshold` became `p2-build-transport-path`, passing only
  if ≤150,000 B or ≤153,600 B **with** the recorded byte-scope decision naming the
  multi-part path; documented for Council; no other Phase 02 assertion changed.
- **Council outcome:** initial reviews (Contrarian, design, accessibility, code,
  build/test dimensions) raised Major findings: missing per-question stop conditions
  (fixed with Q4–Q6 stop notes), outcome copy walls/mismatches (rewritten short),
  entry below fold/duplicate card (merged into first card), resolved styling/p80 guide
  push (fixed), landscape first viewport (fixed), live region/focus a11y (fixed),
  AGENTS/docs sync and 150,000 B assertion decision (fixed/recorded), plus engine
  prototype-chain/bare-entry fixes. Final independent recheck verdict **PASS WITH
  CONDITIONS** (`docs/council/phase-03-diagnostics-verdict.md`); all feasible
  Critical/Major findings remediated and rechecked; no Critical remains.
- **Evidence:** baseline build 148,932 B / unit 12 / journey 90 / legacy 86 / evidence/GL
  exit 0. Final: build 153,255 B; phase02 unit 12/12; phase03 unit 24/24; phase03 journey
  87 PASS/0 FAIL; phase02 journey 90 PASS/0 FAIL; legacy 86 PASS/0 FAIL; evidence 12
  PASS/0 fail; GL 4 PASS/0 fail (`orientation: UNPROVEN`). 20 fresh screenshots in
  `docs/phase-03/evidence/` inspected in-session. Logs in `docs/phase-03/`. NOT RUN:
  physical GPU/Android/AT/Lighthouse/axe/zoom/real High Contrast/human content
  sign-off/multi-part deploy.
- **Maestro:** Phase 02 session archived intact; Phase 03 session
  `2026-12-23-repairiq-phase-03-diagnostics` records the 7 phases; final verdict
  `docs/council/phase-03-diagnostics-verdict.md`.

## 13. Product Phase 04 — Photo Assistance Preflight Decisions (2026-12-23 → Council 2026-12-24)

- **Status:** preflight COMPLETE; implementation **NO-GO** under current frozen constraints; Phase 04
  remains NOT STARTED. Maestro Phase 03 session archived intact; Phase 04 preflight session
  `2026-12-23-repairiq-phase-04-preflight` completed and archived
  (`docs/maestro/state/archive/2026-12-23-repairiq-phase-04-preflight.md`); 26-phase redesign history
  preserved; no active session. No product source, dependency, threshold, guide/diagnostic status or
  deployment changed.
- **Baseline independently rebuilt:** `dist/index.html = 153,255 B`, one file; hard gate 153,600 B
  (345 B headroom); preferred single-call 150,000 B exceeded by 3,255 B; Vite-only; no git. Suites:
  phase02 unit 12/12, phase03 unit 24/24, phase03 journey 87/0, phase02 journey 90/0, legacy 86/0,
  evidence 12 PASS, GL 4 PASS (`orientation: UNPROVEN`).
- **Scope conflict:** `Phases.md`/`Architecture.md`/marketing only promise an optional local photo
  reference alongside steps; the preflight brief's broader human-observation workflow is a scope
  expansion. Council found it duplicates existing diagnostic questions/outcomes, the unanalysed photo
  adds no detected information, and only one problem has supported content; not approved/recommended.
- **Byte evidence:** slim observation prototype +4,791 B (158,046 B alone). Only tested fit E4
  (remove unreachable device-dialog code + five synthetic Phase 02 dialog checks, prune
  `--color-success`/`--color-scrim`, optional `li`/`p` end-tag compaction) = **153,358 B (242 B
  headroom)**; pre-feature E4 base 148,567 B (5,033 B budget) and 3,358 B over Target A. E4 Phase 02
  journey ran 36 PASS then aborted at removed-dialog check (54 NOT RUN) — not green. E3 packed-JS
  104,528 B rejected (console failure, hung follow-up, gzip 43,158/brotli 40,186 vs baseline
  41,628/36,268). Separate-route preview-only probe 152,269 B not adopted (not browser-tested, not
  roadmap-faithful). Experiment evidence: `docs/phase-04/experiments/e4-combo/`.
- **Council verdict:** 8 independent dimensions (product, architecture, privacy/security, safety/content,
  accessibility/mobile, bundle/performance, maintainability/evidence, competition/deployment/design) →
  **NO-GO** (`docs/council/phase-04-preflight-verdict.md`; privacy dimension GO-WC, overall NO-GO;
  evidence recheck PASS WITH CONDITIONS, NO-GO supported).
  Findings: duplicate value; 242 B margin; five (not six) dialog checks affected; 54 unrun Phase 02
  checks; prototype hides hazard advice/diagnostic fallback until decode, leaves `src`/DOM on route
  leave, breaks skip-link/`aria-labelledby` contract, infers photo support from flow presence, lacks
  alert/describedby/focus-context/selected-state/forced-colors/short-landscape fixes and screenshots;
  tests lacked a11y/JPEG/WebP/>16MP/boundaries/MIME/EXIF. Strengthened preflight smoke now 24/24
  (request allowlist + fetch/XHR/beacon/WS hooks + while-loaded storage), still feasibility-only.
- **Decision/next authorization:** report §17 offers A **defer (recommended)**, B new narrower preflight for
  roadmap-faithful plain inline local reference + tested byte-recovery spike, C explicitly authorize
  observation workflow with full remediation (not recommended), D other owner scope/threshold decision.
  No threshold changed; no feature code, deploy or status promotion authorized.

## 14. Product Phase 04 Closeout — Option A (DEFER) Decisions (2026-12-24)

- **Decision:** product owner accepted **Option A — DEFER PHASE 04**. Preflight COMPLETE,
  Council verdict **NO-GO** (`docs/council/phase-04-preflight-verdict.md`, unchanged),
  implementation **NOT STARTED**, Photo Assistance **DEFERRED**. Record:
  `docs/phase-04/closeout-report.md`. Do not implement the photo feature or begin another
  photo preflight without a new explicit authorization and fresh feasibility review.
- **Reason:** insufficient byte headroom (153,255 B baseline; 345 B under 153,600 B gate;
  242 B margin in tested E4 variant), insufficient safe implementation margin, and limited
  value of the broader observation workflow (duplicates diagnostics; photo adds no detected
  information). Experiments preserved as evidence only, not copied into production.
- **Preserved:** production build 153,255 B; hard gate 153,600 B; preferred single-call
  threshold 150,000 B; multi-part deployment decision; no deployment authorization;
  Vite-only deps; guide/diagnostic `PENDING_VERIFICATION`; all Maestro archives.
- **Maestro:** preflight session `2026-12-23-repairiq-phase-04-preflight` already
  completed/archived (5/5); tool check: no active session. Product Phase 04 is NOT marked
  completed. No Phase 05 session created.
- **Outstanding (Phase 05, NOT STARTED, awaits separate authorization):** human V-1/S-2 and
  diagnostic verification, more evidence-backed content, physical Android/GPU, screen-reader,
  Lighthouse/axe-core, zoom/real High Contrast, Embarko multi-part verification. Next product
  phase is Phase 05 — Quality & Safety; not started by this closeout.

## 15. Product Phase 05 — Quality & Safety Decisions (2026-12-24)

- **Outcome:** Phase 05 scope executed; 10-dimension independent Council + recheck →
  **PASS WITH CONDITIONS** (`docs/council/phase-05-quality-safety-verdict.md`).
  Reports: `docs/phase-05/{implementation,test,accessibility,content-safety,performance}-report.md`,
  `findings-resolution.md`, `verification-packet.md`. Maestro session
  `2026-12-24-repairiq-phase-05-quality-safety`.
- **Fixes:** P5-01 heading hierarchy h1→h2→h3 (visuals preserved); P5-02 80% note
  cooler-location/conditional wording; P5-03 Step-2 frequency claim removed; P5-04
  photo copy states not available; remediation P5-14 diagnostic Q`d` stop note
  (Q`w` note reverted — landscape first-viewport regression; rationale to verifier),
  P5-15 empty-guide h1 + subhead margins, P5-16 `noreferrer` + "do not open phone"
  into always-visible safety + evidence corrections (44-check journey).
- **Evidence (final, exit 0 recorded in logs):** build **153,466 B** (134 B headroom;
  >150,000 B → Phase 06 multi-part, untested); units 12+24; journeys 90/87/86;
  Phase 05 journey 44/0; evidence 12; GL 4 (`orientation: UNPROVEN`, software GL).
  Lighthouse 13.9.1 (home route): performance 69 default / 68 desktop,
  accessibility/BP/SEO 100 — ≥90 performance requirement **unmet**, owner decision.
- **Human/content:** guide + flow remain `PENDING_VERIFICATION`; no human review was
  performed and none fabricated; packet lists G1–G14/D1–D10 incl. service-link (D7)
  and Q`w` (D10) verifier decisions. 32 problems still have no guide/flow.
- **Not run:** physical Android/iOS, physical GPU/FPS/orientation, TalkBack/NVDA/
  VoiceOver, standalone axe-core, real browser zoom, real Windows High Contrast —
  headless/emulated equivalents only, manual procedures in accessibility-report.md.
- **Next:** Phase 06 NOT STARTED; requires separate authorization + pre-deployment
  checks (multi-part dry run, owner decisions above). No deployment performed.

## 16. Product Phase 06 — Release Readiness & Competition Preparation Decisions (2026-12-24/25)

- **Roadmap amendment (product-owner decision, 2026-12-24):** deployment and competition
  submission moved from Phase 06 to **Phase 07** (Deployment & Competition Submission,
  NOT STARTED, separate explicit authorization). Phase 06 = Release Readiness &
  Competition Preparation (authorized, **COMPLETE WITH CONDITIONS**). Historical
  Phase 01–05 docs/verdicts preserved unchanged. `Phases.md` updated.
- **Authoritative brief:** Phase 06 is preparation/validation only — no upload, deploy,
  publish, post, public link or competition submission. Budget ₹0, no AI/photo/backend,
  Vite + vanilla JS/HTML/CSS, static-first hash routes, single-file build, unchanged
  thresholds (150,000 B preferred, 153,600 B hard gate), existing statuses preserved.
- **Baseline (fresh, 2026-12-24):** build 153,466 B (134 B under gate); unit 12+24;
  journeys 87/90/86; evidence 12; GL 4 (`orientation: UNPROVEN`); Phase 05 journey 44/0;
  Lighthouse 13.9.1 home 66 mobile / 69 desktop, all routes 62–74 mobile, a11y/BP/SEO
  100. Logs `docs/phase-06/logs/baseline-*`.
- **Performance decisions:** boot-time WebGL scene was dominant script-evaluation cost
  (home 3,096 ms). `initScenes()` now arms passive first-intent listeners and upgrades to
  WebGL only after user interaction; static SVG/CSS fallback remains until then.
  Reduced-motion keeps static fallback with `--explode:1`. DPR cap 2→1.5 for decorative
  canvas. Removed dead dialog/no-op module/unused wrapper/tokens/dead nodes/`:has()`.
  Final: home script eval 235 ms (−92%); desktop Lighthouse 87 (from 69); mobile
  64–70 (environment-sensitive; bare-page controls 81/97 mobile, 100 desktop);
  **≥90 NOT met — P5-06 stays OPEN**, owner decision recommended (accept documented
  limitation or authorize architecture change). Never claim ≥90.
- **Byte budget:** final **149,230 B**, SHA-256
  `d306c3744ecfc4256922016f4b487e9674010a6e9e03b9c9d6ba51641d0a26a4`; deterministic
  double rebuild identical; **770 B under 150,000 B**, **4,370 B under 153,600 B**;
  single `dist/index.html`; Vite-only `vite@7.3.8`. Dead dialog removal retired 5
  synthetic tests; added 4 real keyboard/no-dialog checks (Phase 02 journey 90→89).
  Evidence/GL scripts send one synthetic user-intent event to exercise lazy scene.
- **Accessibility:** standalone axe-core 4.10.2 (fetched to evidence, not a project
  dependency) run on 11 route/theme states → **0 violations**, 104 rules;
  `color-contrast` incomplete/manual on home+guide. Physical Android/iOS, TalkBack,
  NVDA, VoiceOver, real 200%/400% zoom, real Windows High Contrast, physical GPU remain
  **NOT RUN** with manual checklist. No hardware/AT claim.
- **Content:** packet reviewed complete; fingerprints + safety-critical checklist +
  exact reviewer next action documented; **no human review occurred or fabricated**;
  guide/flow remain `PENDING_VERIFICATION`; 32 uncovered problems keep honest states;
  prioritisation plan only (no content added); future content needs byte/scope decision
  + human sign-off.
- **Deployment research:** official Embarko docs fetched 2026-12-24/25 (connectors,
  prerequisites, deploy, errors, quickstart, status, rollback, challenge rules).
  Current route: 149,230 B <150 KB → one-call `deploy_app`; multi-part `start_upload` /
  `add_upload_files` / `deploy_upload` fallback (60-min expiry, append rules, retry
  rules); HTTP `.tar.gz` and upload-page fallbacks; rollback last 5 builds; claim within
  24 h; CSP live-check caveat. No Embarko tool present in session; **no deploy/upload/
  publish/submission call made**.
- **Competition prep:** `docs/phase-06/competition-preparation/` materials (description,
  feature inventory, demo script/storyboard/shot list/recording checklist/narration/
  screenshot checklist/submission checklist) accurate and honest; nothing recorded,
  published or submitted.
- **Release candidate:** `docs/phase-06/release-candidate/` local copy + validation +
  SHA256SUMS + README; not uploaded. Phase 07 ready for **separate authorization** with
  open conditions explicitly carried (human sign-off, perf ≥90, physical/AT, axe manual
  contrast, 32 uncovered, live Embarko deploy/CSP verification, explicit auth).
- **Council:** `docs/council/phase-06-release-readiness-verdict.md`.
- **Next:** Phase 07 NOT started; do not start without explicit authorization and owner
  acceptance/handling of open conditions. No deployment performed.


---

## 18. Phase 06 Final Closure Verification — All Agent-Verifiable Conditions Closed (2026-12-26)

- **Build:** 142,465 bytes (SHA-256 `6cf6ea2c3e4cb9f74660a6af0c224019fdb718575d98e2e07809275c766a577c`) — 11,135 B under unchanged 153,600 B hard gate; 7,535 B under 150,000 B preferred threshold (single-call upload available). All agent-verifiable conditions closed. Human gates explicitly carried forward.
- **Final closure reports:** `docs/phase-06/final-closure-report.md` (executive summary, condition dispositions); `docs/phase-06/condition-closure-matrix.md` (48 conditions with honest dispositions); `docs/council/phase-06-final-closure-verdict.md` (independent Council verdict).
- **Multi-part upload path verified locally** (`docs/phase-06/evidence/multi-part-verification.json`): split into 2 parts (120,100 B + 32,632 B), reconstruction exact match, SHA-256 verified; NO Embarko API called.
- **Test results (2026-12-27, final build):** units 12+24+8; content library journey 59/59; phase02 journey 89/0; phase03 journey 87/0; phase05 journey 44/0; legacy CDP 88/0; CDP evidence 12/0; GL readback 4/0 (`orientation: UNPROVEN`); axe 0 violations (27 route/theme states, 104 rules); SVG contrast 0 failures (64 nodes, min 7.31:1, both themes). No Phase 07 activity.
- **Release candidate** updated (`docs/phase-06/release-candidate/`): index.html 142,465 B, SHA-256 `6cf6ea2c3e4cb9f74660a6af0c224019fdb718575d98e2e07809275c766a577c`; package-validation.json and SHA256SUMS.txt regenerated.
- **Open conditions carried to Phase 07:** (1) Human verification V-1/S-2 + diagnostic sign-off — Owner Decision 1 accepts `AGENT_VERIFIED_OWNER_ACCEPTED`; if human sign-off later desired, EXTERNAL VERIFICATION REQUIRED; (2) Lighthouse Performance ≥90 — `OWNER_ACCEPTED_EXCEPTION`; (3) Physical/AT/GPU validation NOT RUN — EXTERNAL VERIFICATION REQUIRED; (4) Phase 07 authorization required (NOT STARTED).

## 17. Content Library Expansion — First Increment, iPhone 7-step Update + Council Remediation (2026-12-25 → 2026-12-26)

- **Authorization:** source-backed expansion; no invented instructions/sources; never VERIFIED without human sign-off; no AI/paid APIs/external services/new deps; Vite + vanilla JS single-file; unchanged 153,600 B hard gate; Phase 04 deferred; no deploy/publish.
- **Guides (5 of 33, all `PENDING_VERIFICATION`):** `p-galaxys23-port`, `p-pixel7-port`, `p-mba-m1-battery`, `p-airpods2-charge`; `p-iphone13-port` updated 2026-12-26 to **7 steps** with Step 3 "Restart the iPhone" (`normal-restart`; Apple 108805 + 118259 live-checked, 2026-11-11 versions). Only the simple restart moves after cable/connections (two 30-min charges with conditional force restart match Apple's order) — flagged for human verifier; `supports`, Step 5/7 explanations and Step 3 `stopIf` corrected. 28 problems remain unguided.
- **Diagnostics (2, all `PENDING_VERIFICATION`):** `diag-galaxys23-charging` (4 questions / 6 outcomes / 13 paths) + `diag-iphone13-charging` (6 / 8 / 26 after 2026-12-26 Council fix: Q `f` says "force restart if needed"; Q `o`/`f` `ok` answers require "charges normally"; new "Still charges slowly / not supported" answer routes to `limited`). Unsure/safe route every question; stop outcomes never push the guide; invalid trails fail closed.
- **Sources (`repair-source-record.md`, `diagnostic-source-record.md`):** Samsung UK not-charging article (updated 2026-05-28); Google Pixel Help 7167687; Apple mh27540, mh20865, 108376, 102593, 118531, 120409, 108805, 118259. Council remediation removed unrecorded Galaxy/Pixel clauses, flagged MacBook Step 3 `stopIf` as REPAIRIQ safety routing, corrected Galaxy/AirPods Step 3 alt/caption to match SVGs, disclosed AirPods optional isopropyl cloth (case exterior only), and renamed MacBook catalogue titles "Cooling / thermal check" / "SSD service". Backlog (5): `p-airpods2-pads`, `p-xm5-charge`, `p-qc45-charge`, `p-iphone13-battery`, `p-xps13-ssd`.
- **Byte/architecture:** data in `src/data/{catalog,guides,diagnostics}-data.js`; `vite.config.js` gzip-embeds content (decode wrapped with visible failure notice), decoded natively via `DecompressionStream` + top-level await (`target: esnext`); zero new deps, no eval/innerHTML; `index.html` carries current notice pre-hydration; new SVGs `normal-restart`, `settings-check`, `brush-port`, `case-charge`, `clean-case`, `reset-case`, `service-referral`. **Final build 153,288 B**, SHA-256 `006c222184d41a0c2f0a230a8c4b04bd2e1aa455923331b9eb14ddfe57c6416b`; **312 B under** 153,600 B hard gate, **3,288 B over** 150,000 B preferred threshold (multi-part path required); `inline-build.mjs` checks limit before writing and removes dist on failure.
- **Measured byte blocker:** blob b64 18,088 chars / 13,565 gzip / 54,633 raw JSON; marginal cost per existing guide 4,016 (iPhone), 2,380, 2,328, 2,424, 3,216 B (AirPods) = ≈2.3–4.0 kB; synthetic truncated stubs ≈0.3–0.4 kB (invalid; only a sub-312 B stub fits); best safe saving ≈0.9–1.5 kB. Five backlog guides estimated ≈ +12–18 kB; needs product-owner byte-budget decision (keep as-is; drop/replace WebGL scenes ≈31.6 kB source; or raise self-imposed gate).
- **Tests run (2026-12-26, all pass on final build 153,288 B, hash-bound logs):** units 12 + 28 + 8; journeys content-library 59/0, phase02 89/0, phase03 87/0, phase05 44/0, legacy CDP 88/0 (TOTAL=7); CDP evidence 12/0; GL readback 4/0 (`orientation: UNPROVEN`); axe 0 violations on 11 states (32 incomplete contrast nodes) + 16 content states (13 guide states / 64 SVG-text incomplete nodes, incl. 2 light-theme states). Logs/screenshots `docs/content/evidence/`; report `docs/content/test-report.md`.
- **Harness changes (documented):** 7-step expectations across cdp/phase02/phase03/phase05 journeys and axe scripts; content journey asserts live-region text and every intermediate step (vacuous check removed); phase03 unit pins slow routes/Q `f` wording; both axe scripts wait for route render markers; `cdp-journey-test.py` and `cdp-evidence-check.py` `load()` wait for rendered content; every log begins with `sha256sum dist/index.html`. Suites run sequentially.
- **Records/Council:** `docs/content/content-coverage-report.md` (9 devices / 33 problems: 5 GUIDE, 5 BACKLOG-R, 4 BACKLOG-S, 19 NOT-RESEARCHED; 2 flows, 31 without flow), source/verification registers, README/Rules/deployment runbook updated; independent 3-dimension review + remediation + recheck → **PASS WITH CONDITIONS** (`docs/council/content-library-verdict.md`), all feasible findings fixed and re-verified.
- **Open conditions:** human sign-off for 5 guides + 2 flows (incl. iPhone order deviation and Council wording); product-owner byte-budget decision; 28 unguided problems; 312 B hard-gate headroom; physical-device/AT/zoom/High Contrast/physical GPU/Safari-Firefox not run; Lighthouse not re-run (previous desktop 87, mobile 64–70, ≥90 unmet); no deploy (Phase 07 only); no git repo.
