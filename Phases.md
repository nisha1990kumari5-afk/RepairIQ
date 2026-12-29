# REPAIRIQ - Development Roadmap

> Roadmap revised 2026-12-23 to the seven-product-phase structure used by the current
> brief (Product Phase 02 = Core Platform). Earlier Phase 00/01 history is preserved in
> `AGENTS.md`, `Memory.md`, `docs/redesign/`, `docs/council/` and the Maestro archive.
>
> **Conflict resolved:** the previous Phase 02 "Content & Data" section (≥15 devices,
> ≥45 full guides, verified sources) predated the current brief and conflicts with its
> constraints (no fabricated guides/content, ₹0, guide stays `PENDING_VERIFICATION`,
> 150 KB single-file budget, no AI/photo/deploy in Phase 02). The brief is authoritative;
> content-library expansion is deferred to the content-verification work in Phase 05
> and requires a new written byte/scope decision after human sign-off.

## Phase Overview
| Phase | Name | Status |
|-------|------|--------|
| 00 | Foundation & Research | COMPLETE |
| 01 | Core Implementation & Redesign | COMPLETE for implementation; verification conditions carried forward (`docs/redesign/council/council-report.md`) |
| 02 | Core Platform | COMPLETE for Core Platform scope — independent Council verdict **PASS WITH CONDITIONS** (`docs/council/phase-02-core-platform-verdict.md`); V-1/S-2 and physical/AT/quality checks remain open (Phase 05) |
| 03 | Interactive Diagnostic Paths | COMPLETE for Phase 03 scope — independent Council verdict **PASS WITH CONDITIONS** (`docs/council/phase-03-diagnostics-verdict.md`); human content sign-off, 32 problems without flows and physical/AT/quality checks remain open (Phase 05) |
| 04 | Photo Assistance | NOT STARTED / DEFERRED — preflight COMPLETE, Council **NO-GO**, product-owner **Option A** (`docs/phase-04/closeout-report.md`) |
| 05 | Quality & Safety | COMPLETE for Phase 05 scope — Council **PASS WITH CONDITIONS** (`docs/council/phase-05-quality-safety-verdict.md`); human V-1/S-2, Lighthouse perf <90, physical/AT/axe remain open conditions |
| 06 | Release Readiness & Competition Preparation | AUTHORIZED & EXECUTED (2026-12-24/25) — **COMPLETE WITH CONDITIONS** per independent Council (`docs/council/phase-06-release-readiness-verdict.md`); preparation/validation only, no deployment. Follow-up content-library increment + v5 premium device visuals (2026-12-25 → 2026-12-28): independent Council **PASS WITH CONDITIONS** (`docs/council/content-library-verdict.md`); v5 multi-asset build `dist/index.html` 154,328 B + lazy `assets/three-GBchB9x1.js` + `assets/world3d-DH5U8WCc.js` + `assets/exploded-view-C1CmtiT5.js` + `assets/images/*.webp`; entry under 5,000,000 B hard gate; entry over 150,000 B → Embarko multipart upload path required. 10 guides + 2 flows all `PENDING_VERIFICATION`, 23 problems unguided (`docs/content/content-coverage-report.md`, `docs/content/test-report.md`, `docs/frontend-redesign/`) |
| 07 | Deployment & Competition Submission | FUTURE PHASE — NOT STARTED; requires separate explicit authorization (all actual deployment, upload, publishing and submission live here) |

> **Roadmap amendment — product-owner decision (2026-12-24):** deployment and
> competition submission moved out of Phase 06 into **Phase 07**. This supersedes
> earlier roadmap wording that assigned deployment to Phase 06. Phase 06 is Release
> Readiness & Competition Preparation (authorized now); Phase 07 is Deployment &
> Competition Submission (not started, separate authorization). Historical Phase 01–05
> reports, verdicts and decisions are preserved unchanged; old reports are not rewritten.

---

## PHASE 00: Foundation & Research (Complete)
- Deliverables: `PRD.md`, `Architecture.md`, `Rules.md`, `Phases.md`, `Design.md`,
  `Memory.md`, `AGENTS.md`.
- Official Embarko requirements researched and cited in `AGENTS.md` (challenge,
  rules, connectors, prerequisites). Zero-budget and single-file deployment constraints set.

---

## PHASE 01: Core Implementation & Redesign (Implementation complete; conditions open)

### Core history (2026-12-20 → 2026-12-22)
- Vite 7 vanilla-JS project; single-file post-build inliner (`scripts/inline-build.mjs`)
  with hard 153,600 B gate, local-ref assertion, asset cleanup.
- Milestone 1: responsive shell, accessible mobile menu, theme toggle, search combobox,
  category tabs, preview catalogue (9 devices / 33 problems), dialog, CSS-3D hero,
  motion + reduced-motion support.
- Bench Manual redesign then premium **Industrial Editorial** redesign (Phases 1–26 in
  Maestro session `2026-12-21-repairiq-premium-redesign`, archived):
  - single-context WebGL scenes (`scene.js`, `gl-core.js`) with CSS/static fallbacks,
    route disposal, context-loss handling; reduced-motion override;
  - hash routing (`#/`, `#/<section>`, `#/devices/<cat>/<device>`,
    `#/.../problems/<pid>/guide[/steps/<n>]`, not-found);
  - illustrated step engine: iPhone 13 charging guide (Apple Support 108805, original
    wording, 6 steps, inline SVG diagrams) remains **`PENDING_VERIFICATION`**;
  - independent ten-dimension Council → **PASS WITH CONDITIONS**
    (`docs/redesign/council/council-report.md`); post-Council remediation A–D
    (UI/a11y/responsive/copy, performance/GL/architecture/build, evidence scripts, docs);
  - baseline before Phase 02: **138,535 B** build; legacy harness, evidence and GL
    readback scripts all exit 0 (logs: `docs/phase-02/baseline-*.log`).

### Phase 01 conditions carried into later phases
- Human verification **V-1** (`docs/content/verification-register.md`: verification
  owner NAME CONFIRMATION REQUIRED; review against Apple Support 108805) and **S-2**
  rationale claims (`docs/content/repair-source-record.md`) — open; guide stays
  `PENDING_VERIFICATION`.
- Not run: physical-GPU pixels/orientation (F-3D-1), physical-GPU context loss/FPS
  (C1), Lighthouse, axe-core, physical low-end Android (C7), TalkBack, NVDA, 200%/400%
  zoom, 360/430 widths, real Windows High Contrast. Headless software-GL evidence exists
  and is labelled as such.
- Product/content gap **C-1**: 1 guide (pending) + 32 problems without guides. Phase 02
  addresses honesty/recovery states; it does not fabricate guides.
- Budget **C-3**: resolved for Phase 02 scope by a written decision (no new guides in
  Phase 02; Core Platform build 148,932 B < 150,000 B < 153,600 B). Further content needs
  a new decision.

---

## PHASE 02: Core Platform (implemented; Council **PASS WITH CONDITIONS**)

**Goal:** turn the Phase 00/01 foundation into a functional, responsive, tested
repair-guidance website for the central journey:

**Search → Select device → Browse its problems → Select a problem → Open the appropriate
guidance → Complete or return to the device/problem experience.**

### Approved scope (from the current brief)
- **A. Device discovery and search:** catalogue-wide search, cross-category results,
  device aliases, suggestions, clear/empty/no-result/recovery states, keyboard + live
  status announcements, results navigate to correct device/problem content.
- **B. Categories/browsing:** Phones/Laptops/Headphones navigation, correct category
  relationships, meaningful device pages, responsive touch targets, no fake cards/dead
  links/misleading counts.
- **C. Problem discovery:** relevant problems per device; selection opens correct
  content; distinguish available guidance from missing/pending; useful empty states; never
  pretend a guide exists.
- **D. Repair-guide experience:** connected to existing guide engine/content model; step
  structure/illustrations/captions/alts/risk indicators/safety/stop/escalation preserved;
  step and route navigation; Finish return path; visible source traceability; decorative
  elements not presented as instructions.
- **E. Honest content states:** guide remains `PENDING_VERIFICATION`; no fabricated
  guides/sources; verification register and source records preserved.
- **F. Functional/visual integrity:** Industrial Editorial preserved; primary actions
  clear; mobile usable; intermediate/short/landscape states checked; keyboard, focus,
  reduced motion, forced colors, dialogs preserved; no new dependencies.

Out of scope for Phase 02: Phase 03 interactive diagnostics, Phase 04 photo assistance,
Phase 05 full quality programme, Phase 06 deployment; AI, external services/CDNs/fonts,
backend/framework migration, paid anything.

### Progress (2026-12-23)
- [x] Baseline verified: build 138,535 B; legacy harness/evidence/GL exit 0; no git repo;
      no baseline failures. Maestro session `2026-12-23-repairiq-phase-02-core-platform`
      created; prior 26-phase session archived intact.
- [x] Search: catalogue-wide first pass; multi-category results with search-only
      `All categories` tab; single-category tab switch; aliases/compact matching/problem
      synonyms/category terms; device-first then problem suggestions; suggestion
      navigation to guide or problem page; clear restores previous category; honest
      no-result + recovery.
- [x] Browsing: 3 category tabs with keyboard roving; real category labels/counts;
      device pages with guide availability summary and problem links.
- [x] Problem discovery: real problem route/view; guided problems show pending/verified
      status + Open guide; unguided problems show honest "No guide available yet" state
      with recovery links and available-guide list; missing `/guide` URL canonicalizes
      to problem page; invalid ids 404.
- [x] Guide: status wording plain and truthful via `src/lib/status.js`; visible source
      brief; safety/illustrations/sources/Finish/back-forward preserved.
- [x] Tests: `node scripts/phase02-unit-test.mjs` **12/12 PASS**;
      `python -I -u scripts/phase02-journey-test.py` **90 PASS / 0 FAIL**;
      legacy `cdp-journey-test.py` **86 PASS / 0 FAIL**; `cdp-evidence-check.py` and
      `gl-readback-check.py` exit 0 (software GL; orientation UNPROVEN).
- [x] Fresh evidence: 21 screenshots in `docs/phase-02/evidence/` (dark/light, 320/390/
      768/844×390/1024/1440, search/device/problem/guide/completion) inspected this
      session; logs in `docs/phase-02/`.
- [x] Build: **148,932 B** single `dist/index.html`; Vite-only deps unchanged; all source
      files <500 lines.
- [x] Docs: `docs/phase-02/implementation-report.md`,
      `docs/phase-02/council-findings-resolution.md`, README/AGENTS/Memory/Architecture/
      Design/responsive-strategy addenda.
- [x] Independent Council review → feasible findings remediated → final recheck PASS → verdict
      **PASS WITH CONDITIONS** (`docs/council/phase-02-core-platform-verdict.md`).
- [ ] Human verification V-1/S-2 still open (not a Phase 02 code blocker; required
      before guide status leaves `PENDING_VERIFICATION`).
- [ ] Physical-GPU/Android/TalkBack/NVDA/Lighthouse/axe/zoom/High Contrast still NOT RUN
      (Phase 05).

### Phase 02 exit gate
| Criterion | Status |
|---|---|
| Approved Core Platform requirements implemented | PASS |
| Central search-to-guidance journey works | PASS (unit + CDP) |
| Categories/problem discovery correct; missing/pending honest | PASS |
| Safety rules + existing accessibility behaviour preserved | PASS in headless/CDP; real AT/High Contrast/zoom NOT RUN |
| Guide stays `PENDING_VERIFICATION`; register/source preserved | PASS (unit guard + untouched files) |
| Production build succeeds within gate | PASS — 148,932 B (<150,000 and <153,600) |
| Relevant tests/evidence checks pass | PASS — logs in `docs/phase-02/` |
| Fresh screenshots captured and inspected | PASS — 21 fresh PNGs inspected by implementer |
| No unresolved critical/major Phase 02 blocker | PASS — all feasible Council findings remediated and rechecked; no critical/major blocker remains |
| Independent Council final verdict | **PASS WITH CONDITIONS** — `docs/council/phase-02-core-platform-verdict.md` |
| Two physical/human validation items documented, not claimed | PASS — V-1/S-2, physical GPU/Android/AT/zoom/High Contrast listed NOT RUN |

---

## PHASE 03: Interactive Diagnostic Paths (COMPLETE — Council PASS WITH CONDITIONS)

**Goal:** extend the Phase 02 Core Platform into an interactive troubleshooting
experience: Select device → Select problem → Start troubleshooting → Answer one
question at a time → Follow the branch → Receive a clear, safe next step.

### Approved scope (Phase 03 brief, 2026-12-23 — supersedes the earlier one-line future note)
The current brief defines the authoritative Phase 03 scope and exits; it is consistent
with Phase 02 constraints (₹0, no AI/photo/deploy, Vite + vanilla JS/HTML/CSS, static
single-file build, hash routing preserved, no new dependencies, content honesty).
- **A. Diagnostic question interface:** one clear question at a time, meaningful plain-
  language answer choices, help where needed, visible progress, Back, Restart, safe
  "Not sure" routes, no loading states, clear outcomes.
- **B. Branching diagnostic engine:** data-driven multiple questions/answers, conditional
  next questions, branches to different outcomes, safe terminal outcomes, mapping to
  guide route where valid, backtracking/change/restart, unknown/invalid answer handling;
  content separate from rendering/navigation; no general workflow framework.
- **C. Graph validation:** automated detection of missing/duplicate IDs, missing/invalid
  targets, missing outcomes, unreachable nodes, invalid device/problem associations,
  invalid guide references, unintended loops, branches without safe terminal outcomes,
  unknown answer handling; malformed flows fail validation clearly.
- **D. Honest outcomes:** existing guide, problem return, safe non-invasive check,
  insufficient information, professional escalation, or no validated path; no automatic
  guide link for every outcome; no confirmed diagnosis claims; unsafe/unsupported stops
  say so clearly.
- **E. Safe escalation/stop:** approved Rules.md risk classifications; safety warnings
  never hidden/collapsed; hazard conditions (heat/swelling/smoke/sparks/liquid/damage)
  lead to stop/escalation; uncertain answers favour stopping/limiting advice.
- **F. Evidence-backed content:** only source-traceable, safety-consistent flows; record
  sources and verification status; keep existing guide PENDING_VERIFICATION; do not
  fabricate flows for unsupported problems; honest unavailable state for the rest.
- **G. Navigation/user control:** integrate with existing hash routing/history; direct
  routes, back/forward, previous question, changed answers, restart without stale
  answers, leave/return, invalid IDs, unsupported flows, refresh; no persistence of
  personal/sensitive data; never stuck.
- **H. Accessibility & responsive:** heading hierarchy, semantic question/answer markup,
  accessible names, keyboard-only operation, visible focus, focus handling on state
  change, screen-reader announcements, checked/selected state, accessible Back/Restart/
  Continue, contrast, 44px touch targets, reduced motion, forced colors, non-colour-only
  cues, no traps/blocking motion; phone, short-height and landscape layouts.
- **I. Tests/evidence/performance:** unit + browser journey + a11y/responsive + Phase 02
  regression + console/network checks + production build + CDP/GL checks; fresh inspected
  screenshots; track build size; 150,000 B is an Embarko preferred single-call transport
  threshold (not a hard limit); do not silently change the 153,600 B gate; no deployment.
- **J. Maestro/docs/Council:** preserve prior Maestro sessions/records; use installed
  skills; update AGENTS/Memory/Phases/Architecture/Design as applicable; create Phase 03
  implementation report, source/verification records, test/evidence logs; independent
  Council review across 12 dimensions with remediation/recheck and final verdict.

Out of scope: Phase 04 photo assistance, Phase 05 full quality programme/human content
verification, Phase 06 deployment; AI, image analysis/upload, paid services, backend,
analytics, accounts, new dependencies/fonts/CDNs.

### Progress (2026-12-23)
- [x] Baseline verified: build 148,932 B; phase02 unit 12/12; phase02 journey 90 PASS;
      legacy 86 PASS; evidence/GL exit 0 (`docs/phase-03/baseline-*.log`). Maestro Phase
      02 session archived; Phase 03 session `2026-12-23-repairiq-phase-03-diagnostics`
      created; earlier 26-phase session preserved.
- [x] Content/source gate: only `p-iphone13-port` has an evidence-backed flow (Apple
      Support 108805 + existing pending guide safety wording); diagnostic source record
      and verification register created; both flow and guide remain PENDING_VERIFICATION.
- [x] Diagnostic engine + data + validation: 1 flow, 6 questions, 8 outcomes, 22
      terminal paths, max depth 6, no cycles; fail-closed trail replay; validation
      exercised by 24 unit checks (incl. prototype-chain rejection and guide-string pins).
- [x] UI/routing: `#/.../problems/<pid>/diagnose[/<answerId>...]`; one question at a
      time; native radios/fieldset/legend; progress text; Back/Restart/Change answer;
      review list; visible per-question stop notes on Q4–Q6; short diagnostic outcome
      copy with text kind labels and stop/service/resolved styling; guide links only
      for limited/check/service; invalid trail safe state; unsupported flow canonicalizes
      to honest problem-page one-line unavailable note; problem page keeps one guidance
      card with guide primary + secondary `Start troubleshooting` + pending chip.
- [x] Accessibility fixes from Council: state heading always focused on diagnostic
      routes (initial + transitions), persistent `#diag-live` role=status region updated
      asynchronously, outcome heading `aria-describedby` body, error `role=alert` +
      fieldset `aria-describedby`, Change link names include the question, short-height
      landscape compaction keeps question + first option in first viewport (option top
      369px at 844×390), resolved success tint. Real AT remains NOT RUN.
- [x] Honest statuses: diagnostic status wording via `src/lib/status.js`; guide remains
      PENDING_VERIFICATION; 32 problems show one-line unavailable diagnostic note; no
      fake reviewer/approval/instructions; pending verifier flags (80% nuance, "Not
      supported" pathway gap, new short copy) recorded in source record/register.
- [x] Tests: phase02 unit 12/12; phase03 unit 24/24; phase03 journey 87 PASS/0 FAIL;
      phase02 journey 90 PASS/0 FAIL; legacy 86 PASS/0 FAIL; evidence 12 PASS / GL 4 PASS
      exit 0.
- [x] Fresh evidence: 20 PNGs in `docs/phase-03/evidence/` inspected in-session;
      logs in `docs/phase-03/` (clean UTF-8, final build 153,255 B).
- [x] Build: **153,255 B** single `dist/index.html`; PASS <153,600 B gate (345 B
      headroom); >150,000 B preferred single-call threshold by 3,255 B — explicit
      byte/scope decision recorded (`docs/phase-03/byte-scope-decision.md`): Phase 06
      must use Embarko multi-part upload path; Vite-only deps unchanged; all
      source/script files <500 lines.
- [x] Docs synced: `Architecture.md` §12, `Design.md` §10, `Rules.md`/`Memory.md`/
      `README.md` size wording, source/verification records, `AGENTS.md`,
      `docs/phase-03/implementation-report.md`, `test-report.md`,
      `council-findings-resolution.md`, `docs/council/phase-03-diagnostics-verdict.md`.
- [x] Independent Council review → remediation → recheck → final verdict
      **PASS WITH CONDITIONS** (`docs/council/phase-03-diagnostics-verdict.md`).
- [ ] Human V-1/S-2 and diagnostic-flow human sign-off (Phase 05; never to be fabricated).
- [ ] Physical-GPU/Android/AT/Lighthouse/axe/zoom/High Contrast/multi-part deploy (Phase 05/06).

### Phase 03 exit gate
| Criterion | Status |
|---|---|
| Approved Phase 03 requirements implemented | PASS (Council rechecked) |
| Diagnostic engine supports validated branching/outcomes | PASS (24 unit + 87 browser checks) |
| Back/change answers/restart safe and stale-state free | PASS (unit + browser) |
| Published flows source-backed; unsupported content honest | PASS (1 flow; 32 unavailable; pending flags documented) |
| Every path has a safe terminal outcome; stops/escalation present | PASS (22 exhaustive paths; visible Q4–Q6 stop notes) |
| Phase 02 behaviour remains functional | PASS (12 unit + 90 journey + 86 legacy + evidence/GL) |
| Safety/source/privacy/accessibility preserved | PASS in headless/CDP; real AT/device NOT RUN |
| Automated tests pass; fresh screenshots inspected | PASS (logs + 20 PNGs) |
| Build size and production build documented | PASS 153,255 B <153,600 B; >150,000 B byte/transport decision recorded |
| Human/physical limitations reported honestly | PASS (listed NOT RUN) |
| Independent Council final verdict | **PASS WITH CONDITIONS** — `docs/council/phase-03-diagnostics-verdict.md` |

## PHASE 04: Photo Assistance (NOT STARTED)

Future scope: optional local-only photo reference input alongside steps; no AI analysis,
never uploaded; accessibility/privacy tests. Existing marketing copy only says "when it
arrives in a later milestone".

### Phase 04 preflight planning record (2026-12-23; Council verdict 2026-12-24) — no authorization
- Preflight: `docs/phase-04/preflight-report.md`, `byte-budget-analysis.md`,
  `privacy-and-safety-design.md`, `acceptance-criteria.md`; independent Council verdict:
  `docs/council/phase-04-preflight-verdict.md` — **NO-GO (8/8 reviewers)**.
- **Scope conflict:** the roadmap/marketing wording above authorizes only an optional local
  photo reference, while the preflight brief evaluates a broader human-observation workflow.
  Council found that workflow largely duplicates the existing diagnostic questions and adds
  no photo-derived information; it is **not approved** and **not recommended**. If photo
  support is still wanted, a new narrower preflight is required for a roadmap-faithful plain
  local reference alongside guidance.
- **Byte finding:** baseline **153,255 B** (345 B under the unchanged 153,600 B hard gate);
  slim observation prototype measured **+4,791 B**; only tested fit (remove unreachable
  device-dialog code + five synthetic checks, prune two unused tokens, optional-tag
  compaction) reaches **153,358 B (242 B headroom)** and still exceeds the preferred 150,000 B
  threshold by 3,358 B. E4's Phase 02 journey ran 36 checks then aborted (54 NOT RUN). No
  threshold changed; packed-JS raw saving was rejected (failed test + worse on wire).
- **Status:** Phase 04 remains **NOT STARTED**. Council recommends **Option A — defer** and
  prioritize open V-1/S-2/content/quality and Phase 06 multi-part upload gates. No Photo
  Assistance feature code, dependency, deployment, status promotion or verification change
  is authorized. Owner decision required per preflight §17 before any further work.
- **Closeout (2026-12-24):** product owner recorded **Option A — DEFER PHASE 04**
  (`docs/phase-04/closeout-report.md`). Preflight COMPLETE; implementation NOT STARTED;
  Photo Assistance DEFERRED for insufficient byte headroom/margin and limited
  observation-workflow value. Build 153,255 B, gates 153,600/150,000 B, multi-part decision
  and `PENDING_VERIFICATION` statuses preserved. No new photo preflight without fresh
  explicit authorization + feasibility review. Next phase is Phase 05 — Quality & Safety,
  **NOT STARTED**, awaiting separate authorization (not started by this closeout).

## PHASE 05: Quality & Safety (COMPLETE WITH CONDITIONS — Council PASS WITH CONDITIONS)

Executed 2026-12-24 (`docs/phase-05/implementation-report.md`,
`docs/council/phase-05-quality-safety-verdict.md`). Baseline rebuilt; content/safety/
a11y/responsive/performance/security audits; feasible fixes P5-01–04 + Council
remediation P5-14–16 (heading hierarchy, 80% wording, unsourced-claim removal, photo
copy, Q`d` stop note, h1/margins, noreferrer/prerequisite placement); final build
**153,466 B** (134 B under gate); units 12+24, journeys 90/87/86, Phase 05 journey
44/0, evidence/GL exit 0 (`orientation: UNPROVEN`); Lighthouse perf 69/68, a11y/BP/SEO
100 (home route). Guide/flow remain `PENDING_VERIFICATION` (reviewer packet prepared;
no human sign-off performed). Open conditions: human V-1/S-2 + diagnostic sign-off,
Lighthouse ≥90 owner decision, physical Android/GPU + real AT/zoom/High Contrast,
standalone axe-core, 32-problem content roadmap, multi-part deploy test (Phase 06).

## PHASE 06: Release Readiness & Competition Preparation (COMPLETE WITH CONDITIONS)

Authorized and executed 2026-12-24/25. Maestro session
`2026-12-24-repairiq-phase-06-release-readiness`. Product-owner amendment: this phase is
preparation and validation only; **no deployment, upload, publishing or submission**.
Reports: `docs/phase-06/baseline-report.md`, `release-readiness-report.md`,
`performance-remediation.md`, `content-verification-status.md`,
`accessibility-and-device-validation.md`, `byte-budget-report.md`,
`deployment-runbook.md`, `test-report.md`, `findings-resolution.md`; competition
materials in `docs/phase-06/competition-preparation/`; local release candidate in
`docs/phase-06/release-candidate/`; independent Council verdict in
`docs/council/phase-06-release-readiness-verdict.md`.

### Executed scope
- Fresh baseline (2026-12-24): untouched build 153,466 B; Phase 02 unit 12/12, Phase 03
  unit 24/24, Phase 03 journey 87/0, Phase 02 journey 90/0, legacy 86/0, evidence 12/0,
  GL 4/0 (`orientation: UNPROVEN`), Phase 05 journey 44/0; Lighthouse 13.9.1 baseline
  home 66 mobile / 69 desktop (all routes 62–74 mobile; a11y/BP/SEO 100).
- Performance investigation (`performance-remediation.md`): identified boot-time WebGL
  scene as dominant script-evaluation bottleneck (home script eval 3,096 ms). Made scene
  initialise lazily on first user intent with the existing static fallback shown first;
  capped decorative canvas DPR at 1.5; removed dead code/selectors. Final home script
  eval 235 ms (−92%); desktop Lighthouse 69 → **87**. Mobile final 64–70 (environment
  variance; bare-page control 81/97) — **≥90 target NOT met; P5-06 remains OPEN**.
- Byte budget (`byte-budget-report.md`): removed unreachable device-dialog code
  (dead since Phase 02), no-op `interactions.js`, unused boot wrapper, `--color-scrim`,
  dead `.atmo-*` nodes/CSS, `:has()` selectors. Final build **149,230 B** (deterministic
  SHA-256 `d306c374…`): **770 B under 150,000 B preferred threshold** and **4,370 B
  under unchanged 153,600 B hard gate**. Single-file/Vite-only architecture preserved.
- Accessibility/device (`accessibility-and-device-validation.md`): standalone
  axe-core 4.10.2 run on 11 route/theme states → **0 violations** (104 rules;
  `color-contrast` incomplete/manual on home+guide). Physical Android/iOS, TalkBack,
  NVDA, VoiceOver, real 200%/400% zoom, real Windows High Contrast and physical GPU
  remain **NOT RUN** with manual checklist. Evidence/GL scripts trigger lazy scene as a
  real interaction; all assertions pass.
- Content (`content-verification-status.md`): packet checked complete; content
  fingerprints/safety-critical checklist/exact reviewer next action documented; **no
  human review fabricated**; guide + diagnostic remain `PENDING_VERIFICATION`; 32
  problems uncovered with prioritisation plan only; no content added.
- Deployment runbook (`deployment-runbook.md` + `evidence/embarko/embarko-docs-check.md`):
  rechecked current official Embarko docs (2026-12-24/25). Build under 150 KB → current
  docs primary route is one-call `deploy_app`; multi-part `start_upload` /
  `add_upload_files` / `deploy_upload` documented as fallback (60-min expiry, append
  rules, retry rules); HTTP `.tar.gz` and upload-page fallbacks; status polling;
  verification; rollback (last 5 builds); auth/permissions; CSP live-check caveat.
  No Embarko tool in session; **no deploy/upload/publish/submission call made**.
- Competition preparation: project description, feature inventory, demo script,
  storyboard, video shot list, recording checklist, narration, screenshot checklist and
  submission checklist under `docs/phase-06/competition-preparation/` (accurate, no
  invented users/results/AI/photo claims); nothing recorded/published/submitted.
- Local release candidate: `docs/phase-06/release-candidate/` (index.html copy +
  validation JSON + SHA256SUMS + README); reproducible from `npm run build`; not uploaded.
- Independent Council review: `docs/council/phase-06-release-readiness-verdict.md`.

### Phase 06 exit gate
| Criterion | Status |
|---|---|
| Revised roadmap documented (Phase 07 owns deployment/submission) | PASS |
| Fresh baseline independently established | PASS |
| Feasible performance fixes measured | PARTIAL — desktop 69→87, home script eval −92%; **≥90 NOT MET / OPEN** |
| Content verification honestly documented; statuses preserved | PASS — `PENDING_VERIFICATION`; human gate OPEN |
| Physical-device/AT gaps tested or explicitly carried forward | PASS (honest NOT RUN + checklist; axe-core RUN 0 violations) |
| Phase 02/03/05/legacy/evidence/GL regressions pass | PASS — final counts 12/24 units, 87/89/86/44 journeys, 12/4 evidence/GL |
| Build within unchanged 153,600 B hard gate | PASS — 149,230 B (also under 150,000 preferred) |
| Phase 07 deployment runbook based on current docs/schema | PREPARED (single-call now fits; multi-part fallback documented); live deploy verification OPEN in Phase 07 |
| Competition materials accurate | PASS (preparation only) |
| Fresh evidence captured and inspected | PASS — 12 screenshots, Lighthouse JSON, axe JSON, logs |
| Roadmap/docs/AGENTS/Memory accurate | PASS |
| Independent Council final verdict | **PASS WITH CONDITIONS** — `docs/council/phase-06-release-readiness-verdict.md` |
| No Phase 07 activity executed | PASS |

## PHASE 07: Deployment & Competition Submission (NOT STARTED — future)

**Phase 07 must own all actual deployment and submission operations and requires its own
explicit authorization.** Phase 06 does not authorize any upload, deployment, public
publishing, competition submission, public link or production hosting change.

Future scope (not started): execute the verified `docs/phase-06/deployment-runbook.md`
(one-call `deploy_app` for the current 149,230 B build, or multi-part
`start_upload`/`add_upload_files`/`deploy_upload` fallback if the build changes to
>150,000 B; HTTP `.tar.gz` / upload-page fallbacks if no connector), claim the app and
keep it live through Jan 9, 2027, verify the live URL including Embarko CSP behaviour,
record Phase 07 evidence, record the 40 s–3 min video, publish public post(s) with
`#DeployWithEmbarko` + app link, and submit app + post links via the entry form before
11:59 PM IST Dec 31, 2026. Do not deploy claiming verified content while guide/flow are
`PENDING_VERIFICATION`, do not claim Lighthouse ≥90, and do not submit before product
owner accepts/resolves open Phase 06 conditions.

---

## Dependencies
```
Phase 00 → Phase 01 → Phase 02 → Phase 03 → Phase 04 → Phase 05 → Phase 06 → Phase 07
 Foundation  Core UI    Core Platform  Diagnostics  Photo      Quality    Readiness  Deploy & Submit
```

## Risk Register
| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| Build size >153.6KB hard gate | Low | High | Current 153,288 B (312 B under hard gate; 3,288 B over 150,000 preferred single-call threshold — multi-part upload path required); adding backlog guides blocked on byte-budget decision |
| Content verification slow / human sign-off unavailable | High | Medium | Keep PENDING honest, no fabricated guides; V-1/S-2 packet ready |
| Unverified content presented as verified | Low | High | `src/lib/status.js` single wording source; unit guard; review checklist |
| Lighthouse performance <90 | High | Medium | Measured mobile 64–70, desktop 87; condition open; owner decision needed; never claim ≥90 |
| Physical-device/AT/GPU gaps | Medium | Medium | Documented NOT RUN + reproducible manual checklist; headless/software labels kept |
| Embarko deploy/CSP failure | Medium | High | Phase 07 only; runbook single-call + multi-part + HTTP/upload fallbacks; live CSP verification before claim/submission |
| Scope creep into Phase 07 | Medium | High | No deploy/upload/publish/submit in Phase 06; Phase 07 separate authorization |


---

## Content Library Expansion — 2026-12-25 → 2026-12-26 (post-Phase-06 follow-up; preparation only)

> Roadmap statuses for Phases 00–07 above are preserved. This follow-up brief expanded
> content within the existing Phase 06 release-readiness context; deployment and
> submission remain exclusively **Phase 07** and were NOT performed.

- **Scope delivered:** 4 new source-backed guides + 1 new branching diagnostic flow (2026-12-25),
  then the iPhone 13 guide updated to 7 steps (2026-12-26) and content-library Council
  remediation applied (2026-12-26); all content remains **PENDING_VERIFICATION** (no human
  sign-off fabricated). No AI, paid APIs, external services, new dependencies, or deployment.
- **Guides (5 total of 33 problems):** `p-iphone13-port` (Apple 108805 + 118259; 7 steps incl.
  Step 3 "Restart the iPhone"; only the simple restart moves after cable/connections — Apple's
  exact order is not followed; flagged for the human verifier), `p-galaxys23-port`,
  `p-pixel7-port`, `p-mba-m1-battery`, `p-airpods2-charge`. 28 problems remain unguided with
  honest unavailable states; 5 researched backlog items (AirPods ear tips, Sony XM5 charging,
  Bose QC45 charging, iPhone battery checks, XPS 13 SSD) are excluded by the byte gate.
- **Diagnostic flows (2 total):** `diag-iphone13-charging` (6 questions / 8 outcomes / 26
  terminal paths; Q `f` says "force restart if needed"; Q `o`/Q `f` `ok` answers require
  "charges normally"; new slow/unsupported answer routes to `limited`) +
  `diag-galaxys23-charging` (4 / 6 / 13; max depth 4).
- **Council remediation (2026-12-26):** fixed slow-charging false-normal resolution; removed
  unrecorded Galaxy/Pixel clauses; flagged MacBook Step 3 `stopIf`; corrected Galaxy/AirPods
  Step 3 alt/caption to match SVGs; renamed MacBook catalogue titles "Cooling / thermal check"
  and "SSD service"; disclosed AirPods optional isopropyl cloth; updated static catalogue
  notice; added decode-failure message; strengthened content journey (59 checks incl.
  live-region text and every step) and axe render-marker waits (content axe 16 states incl.
  2 light-theme); `inline-build.mjs` removes over-gate dist; README/Rules/deployment runbook
  updated to current build.
- **Build:** **153,288 bytes** (SHA-256
  `006c222184d41a0c2f0a230a8c4b04bd2e1aa455923331b9eb14ddfe57c6416b`) — 312 B under unchanged
  153,600 B hard gate, 3,288 B over 150,000 B preferred single-call threshold (multi-part
  upload path required). Single `dist/index.html`, Vite-only; content records are gzip-embedded
  at build time (`vite.config.js`) and decoded natively in the browser via `DecompressionStream`;
  readable source stays in `src/data/*-data.js`.
- **Measured byte blocker:** blob b64 18,088 chars / 13,565 gzip / 54,633 raw JSON; marginal
  cost per existing guide ≈ 2.3–4.0 kB (iPhone 4,016; Galaxy 2,380; Pixel 2,328; MacBook 2,424;
  AirPods 3,216 B); synthetic truncated stubs ≈ 0.3–0.4 kB (invalid; only a sub-312 B stub
  fits); safe savings explored ≈ 0.9–1.5 kB only. Five backlog guides estimated ≈ +12–18 kB;
  adding any is blocked by the unchanged hard gate pending a product-owner byte-budget decision
  (options/tradeoffs in `docs/content/content-coverage-report.md`).
- **Tests (all executed on final build 2026-12-26; logs hash-bound):** units 12 + 28 + 8;
  journeys content-library 59/0, Phase 02 89/0, Phase 03 87/0, Phase 05 44/0, legacy 88/0
  (TOTAL=7); CDP evidence 12/0; GL readback 4/0 (`orientation: UNPROVEN`); axe-core 0 violations
  (11 Phase 06 states, 32 incomplete contrast nodes; 16 content states, 13 guide states / 64
  SVG-text incomplete nodes, incl. 2 light-theme states). Logs/screenshots
  `docs/content/evidence/`; report `docs/content/test-report.md`.
- **Content records:** `docs/content/content-coverage-report.md` (audit of all 9 devices / 33
  problems + remaining work), `repair-source-record.md`, `verification-register.md`,
  `diagnostic-source-record.md`, `diagnostic-verification-register.md`.
- **Council:** independent 3-dimension review + remediation + recheck → **PASS WITH CONDITIONS**
  (`docs/council/content-library-verdict.md`); all feasible findings fixed and re-verified.
- **Open conditions:** human verification of 5 guides + 2 flows (incl. iPhone step-order
  deviation, S-2 wording and Council-remediated wording); product-owner byte-budget decision;
  28 unguided problems (5 backlog-R blocked by byte gate, 4 backlog-S, 19 not researched);
  physical-device/AT/zoom/High Contrast/physical GPU/Safari-Firefox not run; Lighthouse not
  re-run (previous desktop 87 / mobile 64–70, ≥90 unmet); 312 B hard-gate headroom / 3,288 B
  over preferred single-call threshold; no git repo; no deployment/upload/publish/submission
  (Phase 07 only).
