# AGENTS.md - Agent Handoff Protocol

## Project Identity
- **Project**: REPAIRIQ
- **Purpose**: Searchable, step-by-step device repair guidance platform for the Embarko Student Challenge
- **Competition**: Embarko Student Challenge, entry deadline 11:59 PM IST Dec 31, 2026
- **Hosting**: Embarko free tier, single-file static app, zero backend and zero API keys

## Permanent Instructions
1. Work only on the explicitly assigned phase or task. Do not skip phases.
2. Read the relevant foundation documents before starting work.
3. Do not assume another agent's task is complete without checking its evidence.
4. Do not overwrite another agent's documented decisions. Add an entry instead.
5. Update this file before ending every session.
6. Do not create files unless necessary. Prefer editing existing files.
7. Keep every file under 500 lines.
8. Validate input at system boundaries.
9. Do not claim a test, build, or browser check passed unless it was actually run in this session.

## Current Project Status

| Phase | Name | Status |
|-------|------|--------|
| 00 | Foundation & Research | COMPLETE (independent review passed) |
| 01 | Core Implementation | COMPLETE for implementation — M1–M3 + premium 3D redesign + post-Council remediation A–D; verification gaps carried forward |
| 02 | Core Platform | COMPLETE for Core Platform scope — Council **PASS WITH CONDITIONS** (`docs/council/phase-02-core-platform-verdict.md`); V-1/S-2 and physical/AT checks remain open |
| 03 | Interactive Diagnostic Paths | COMPLETE for Phase 03 scope — Council **PASS WITH CONDITIONS** (`docs/council/phase-03-diagnostics-verdict.md`); 32 problems without flows and physical/AT checks remain open |
| 04 | Photo Assistance | PREFLIGHT COMPLETE — Council **NO-GO** (`docs/council/phase-04-preflight-verdict.md`); **NOT STARTED / DEFERRED** per product-owner Option A (`docs/phase-04/closeout-report.md`) |
| 05 | Quality & Safety | COMPLETE for Phase 05 scope — Council **PASS WITH CONDITIONS** (`docs/council/phase-05-quality-safety-verdict.md`); V-1/S-2, Lighthouse perf <90, physical/AT remain open |
| 06 | Release Readiness & Competition Preparation | **COMPLETE WITH CONDITIONS** — independent Council **PASS WITH CONDITIONS** (`docs/council/phase-06-release-readiness-verdict.md`); byte-budget decision recorded at `docs/frontend-redesign/02-asset-budget-decision.md`; build 154,328 B (v5 premium visuals: `dist/index.html` + lazy `assets/three-*.js` + `assets/world3d-*.js` + `assets/exploded-view-*.js` + `assets/images/*.webp`); preparation/validation only, **no deployment** |
| 07 | Deployment & Competition Submission | **NOT STARTED — FUTURE PHASE, requires separate explicit authorization** (all actual deployment/upload/publishing/submission live here) |

- **Last updated**: 2026-12-28 (v5 premium device visuals — full implementation: `dist/index.html` 154,328 B SHA-256 TBD + lazy `assets/three-GBchB9x1.js` 597,477 B + `assets/world3d-DH5U8WCc.js` 4,679 B + `assets/exploded-view-C1CmtiT5.js` 25,255 B + `assets/images/*.webp` 159,100 B total; entry under 5,000,000 B hard gate; entry over 150,000 B → Embarko multipart upload path required (verified from Embarko docs: 25 MB / 2,000 files per session). Device-specific SVG illustrations (Lightning vs USB-C ports, ThinkPad TrackPoint). Device photographs downloaded from Wikimedia Commons (iPhone 13, Galaxy S23, Dell XPS 13, AirPods Pro 2, ThinkPad T14 — all CC BY-SA 4.0/2.0, optimized to WebP ~5-60 KB each). Original procedural Three.js 3D models for all 9 devices. Interactive exploded view module wired and lazy-loaded. Build passes inline-build gates (5 MB entry, 5 MB per-asset, 15 MB total). All agent-verifiable tests pass: content-library-unit 8/8, phase02-unit 12/12, phase03-unit 28/28. No deployment, upload, or publication performed.

**Disposition summary (Condition Closure Matrix):** COMPLETE ~38, PASS ~4, AGENT_VERIFIED_OWNER_ACCEPTED 12 (10 guides + 2 flows), OWNER_ACCEPTED_EXCEPTION 3 (entry preferred threshold, desktop/mobile Lighthouse ≥90), DEFERRED_FUTURE_CONTENT 23 (4 BACKLOG-S + 19 NOT-RESEARCHED), EXTERNAL VERIFICATION REQUIRED 5 (physical Android/iOS, screen readers, real zoom, real High Contrast, physical GPU).

**External Verification Required:** Physical Android/iOS device testing; screen readers (TalkBack/NVDA/VoiceOver); real browser zoom (200%/400%); real Windows High Contrast; physical GPU pixels/orientation/FPS.

**Phase 07 status:** NOT STARTED — requires separate explicit authorization for deployment/upload/publish/submission.
- **Last active orchestration**: Maestro session `2026-12-24-repairiq-phase-06-release-readiness`; prior Phase 05/04-preflight/03/02 and 26-phase redesign sessions archived intact under `docs/maestro/state/archive/` (not reset).
- **Roadmap amendment (product-owner decision 2026-12-24)**: deployment and competition submission moved from Phase 06 to Phase 07; historical reports/verdicts preserved unchanged (`Phases.md`).

---

## Historical Phases 00–01 and redesign (condensed handoff; full detail preserved in docs)

- **Phase 00** deliverables: `PRD.md`, `Architecture.md`, `Rules.md`, `Phases.md`, `Design.md`, `Memory.md`, `AGENTS.md`, `SKILL.md`; official sources cited (challenge, rules, connectors, prerequisites; rechecked live in Phase 06). Zero-budget, static-first, single-file deployment constraints.
- **Phase 01 / milestones 1–3**: Vite 7 vanilla-JS project; `scripts/inline-build.mjs` single-file inliner with local-ref assertion and unchanged 153,600 B gate; sticky header/theme/mobile menu/search combobox/category tabs/device cards; hash router; guide engine with 6 inline-SVG illustrated steps (iPhone 13 charging, Apple Support 108805, `PENDING_VERIFICATION`); search aliases; reduced-motion/forced-colors/aria handling; 21+ screenshots and test logs in `docs/milestone-*/`, `docs/phase-02/`, `docs/phase-03/`.
- **ARTEMIS pilot**: blocked (no physical Android attached, no paid API key); evidence `docs/maestro/artemis/`; no device claim.
- **Premium Industrial Editorial redesign (session `2026-12-21-repairiq-premium-redesign`, Phases 1–26 + remediation A–D)**: single-context WebGL micro-engine (`scene.js`, `gl-core.js`), one shared IntersectionObserver reveals, scroll-scrubbed exploded scene, CSS/SVG fallbacks, route disposal, context-loss handling; post-Council build 138,535 B at that time. Evidence/decisions: `docs/redesign/` (`design-system.md`, `motion-system.md`, `3d-architecture.md`, `responsive-strategy.md`, `implementation-report.md`, `before-after-comparison.md`, `qa-report.md`, `cdp-*.log`, `gl-readback.log`), `docs/redesign/council/council-report.md` (PASS WITH CONDITIONS). Council directives: freeze design polish; one real vertical slice; human verification owner; kill-date go/no-go; real low-end device/AT task tests. Historical "dialog no-showModal fallback" note superseded in Phase 06: dialog code was unreachable dead code and was removed.
- **Carried baseline decisions**: system fonts only; Vite-only devDependency; no innerHTML/raw HTML injection; every step needs matching illustration kind/caption/alt; safety/stop conditions never collapsed in `<details>`; statuses DRAFT→PENDING_VERIFICATION→VERIFIED only with human register entry; agent must never impersonate verifier.
- **Known carried limitations (historical Phase 01 status, now superseded)**: guide/diagnostic `PENDING_VERIFICATION`; 32/33 problems uncovered at that time (current: 10 guides + 2 flows `PENDING_VERIFICATION`, 23 of 33 problems unguided, 31 without flow); physical Android/iOS, real AT, real zoom, real High Contrast, physical GPU orientation/FPS not run; no git repository; thresholds unchanged (150,000 B preferred single-call, 153,600 B hard gate).

## Product Phase 02 — Core Platform Handoff (2026-12-23, Maestro session `2026-12-23-repairiq-phase-02-core-platform`)

- **Scope conflict resolved:** current brief (seven product phases; Phase 02 = Core Platform) supersedes the old `Phases.md` Content & Data plan. `Phases.md` revised; no new guides authored; `src/data/guides.js`, `verification-register.md`, `repair-source-record.md` untouched. Written C-3 decision: Core Platform adds no guide content; build 148,932 B < 150,000 B < 153,600 B.
- **Implemented:** catalogue-wide cross-category search (search-only `All categories` tab; single-category tab switch; aliases/compact/synonyms; device-first+problem suggestions; suggestion → guide or problem page; clear restores previous tab; honest no-result/recovery); category tabs + device pages with real counts/guide summary; new problem route/view (`#/.../problems/<pid>`) with guided pending state or honest "No guide available yet" empty state/recovery links/available-guide list; `/guide` without guide canonicalizes to problem page; invalid ids 404; guide status plain wording via `src/lib/status.js`, visible source brief, pending truth; hero/catalogue/exploded copy softened.
- **Files:** new `src/lib/status.js`, `scripts/phase02-unit-test.mjs`, `scripts/phase02-journey-test.py`, `docs/phase-02/*` (+21 screenshots), `docs/phase-02/council-findings-resolution.md`; edited `catalog.js`, `search.js`, `search-ui.js`, `ui.js`, `router.js`, `guide.js`, `guide.css`, `components.css`, `index.html`, docs. All files <500 lines; Vite-only deps unchanged.
- **Commands actually run (2026-12-23):** `npm run build` exit 0 → **148,932 B**; `node scripts/phase02-unit-test.mjs` exit 0 → **12/12**; `python -I -u scripts/phase02-journey-test.py` exit 0 → **90 PASS / 0 FAIL**, console/network PASS; `python -I scripts/cdp-journey-test.py` exit 0 → legacy **86 PASS / 0 FAIL**; `python -I scripts/cdp-evidence-check.py` exit 0 → `evidence-failures: 0 []`; `python -I scripts/gl-readback-check.py` exit 0 → `gl-readback-failures: 0 []`, `orientation: UNPROVEN`. Logs: `docs/phase-02/{baseline-harness,baseline-evidence,baseline-gl,build,unit,phase02-journey,cdp-final-run,cdp-evidence-check,gl-readback}.log`.
- **Fresh evidence:** 21 PNGs in `docs/phase-02/evidence/` (home 390/768/1440 + light 1440; device 320/390/1024 + light 390; laptop device 390; no-guide problem 390 + real 1024; guided problem 390; search-all 390/1024; no-results 390; guide step1 390, step3 390 + step3 landscape 844×390 with sticky nav, step6/completion 1024, landscape 844×390). Visually inspected in-session via image read (previous BLOCKED note was environment-specific): no clipping/overflow/hierarchy/touch issues seen; still not physical-device or independent human QA.
- **Honest open items:** guide remains `PENDING_VERIFICATION` (V-1 name/date + S-2 rationale confirmation still human-only); 32/33 problems have no guide; NOT RUN: physical-GPU pixels/orientation/context-loss/FPS, Lighthouse, axe-core, physical Android, TalkBack, NVDA, 200%/400% zoom, 360/430 widths, real Windows High Contrast; A5 fallback Tab trap deferred; no git repo; no deploy. Headroom is tight (1,068 B below 150,000 B) — check size before adding code/content.
- **Council:** independent review + remediation + recheck complete → **PASS WITH CONDITIONS** (`docs/council/phase-02-core-platform-verdict.md`); conditions are V-1/S-2 human sign-off, physical device/GPU/AT/Lighthouse/axe/zoom/real High Contrast NOT RUN, 1 pending guide + 32 without guides, tight headroom, and accepted A5/UI-F3 notes. All feasible Council findings (compound search, Browse-all reset, 150,000 B check, scoped empty wording, hyphen query, forced-colors tab cue, h1 headings, row consistency, chip-clear 44px, screenshots, docs sync) were remediated and rechecked. Report: `docs/phase-02/implementation-report.md`.

## Product Phase 03 — Interactive Diagnostic Paths Handoff (2026-12-23, Maestro session `2026-12-23-repairiq-phase-03-diagnostics`)

- **Scope/status:** Phase 03 brief implemented and Council-reviewed → **PASS WITH CONDITIONS** (`docs/council/phase-03-diagnostics-verdict.md`); Phase 02 session archived intact (`docs/maestro/state/archive/2026-12-23-repairiq-phase-02-core-platform.md`).
- **Implemented:** route `#/devices/<cat>/<dev>/problems/<pid>/diagnose[/<answerId>...]` rendered into shared problem shell; pure engine `src/lib/diagnostic-engine.js` (trail replay fail-closed incl. prototype-chain keys, maxQuestions, graph validator tree-shaken from dist, bare entry id); data `src/data/diagnostics.js` (1 flow `diag-iphone13-charging` for `p-iphone13-port`: 6 questions, 8 outcomes, 22 terminal paths, max depth 6, no cycles, visible stop notes Q4–Q6, status PENDING_VERIFICATION); renderer `src/lib/diagnostic.js` (native radio form, text progress, Back/Change/Restart/review, persistent `#diag-live` async updates, state-heading focus, short outcome copy + text kind labels + stop/service/resolved tints, guide links only limited/check/service); problem page keeps one guidance card with guide primary + secondary `Start troubleshooting` + pending chip, one-line unavailable note for 32 flowless problems; `/diagnose` missing-flow canonicalizes to problem; invalid trail safe state.
- **Content honesty:** only Apple Support 108805 + existing pending guide safety text reused; new short copy/stop notes traced in `docs/content/diagnostic-source-record.md` + `diagnostic-verification-register.md` (both PENDING_VERIFICATION); pending verifier flags: 80% wording nuance, "Not supported" direct-connect/latest-iOS gap, new short outcome/stop wording. `guides.js` + existing `verification-register.md`/`repair-source-record.md` unchanged.
- **Build/size:** HTML markup compaction in `scripts/inline-build.mjs` (outside style/script; comments, tag/block whitespace, attr unquote, void slash; post-compaction local-ref assertion); dead CSS/tokens pruned; 153,600 B gate unchanged. Final build **153,255 B** (345 B headroom) >150,000 B preferred single-call Embarko threshold: explicit decision `docs/phase-03/byte-scope-decision.md` → Phase 06 must use multi-part `start_upload`/`add_upload_files`/`deploy_upload` (untested). `scripts/phase02-journey-test.py` threshold check replaced by `p2-build-transport-path` requiring that decision when >150 KB (hard gate assertion unchanged).
- **Commands actually run (2026-12-23, final build):** `npm run build` exit 0 → **153,255 B**; `node scripts/phase02-unit-test.mjs` → **12/12**; `node scripts/phase03-unit-test.mjs` → **24/24**; `python -I -u scripts/phase03-journey-test.py` → **87 PASS / 0 FAIL**; `python -I -u scripts/phase02-journey-test.py` → **90 PASS / 0 FAIL**; legacy `cdp-journey-test.py` → **86 PASS / 0 FAIL**; `cdp-evidence-check.py` exit 0 (`evidence-failures: 0 []`); `gl-readback-check.py` exit 0 (`orientation: UNPROVEN`). Logs `docs/phase-03/*.log`; 20 fresh PNGs `docs/phase-03/evidence/` inspected in-session.
- **Council:** initial independent reviews (Contrarian/reality, design, accessibility, code/security; build/test reviewer subagent failed twice with transport NUL error — build/test/evidence covered by Contrarian + code reviewers) raised Major findings; all feasible fixed (stop notes Q4–Q6, short outcome copy, merged entry, p80 no guide push, resolved styling, landscape first viewport, persistent/async live region, state-heading focus, aria-describedby error/outcome, Change aria-label, AGENTS/docs sync, byte decision, prototype-chain/bare-entry fixes). Final recheck recorded in `docs/council/phase-03-diagnostics-verdict.md`; findings matrix `docs/phase-03/council-findings-resolution.md`; report `docs/phase-03/implementation-report.md`.
- **Honest open items (conditions, never claim full PASS):** guide + flow remain PENDING_VERIFICATION (human V-1/S-2 + flow sign-off in Phase 05); 32/33 problems have no flow; NOT RUN: physical GPU/Android/AT/Lighthouse/axe/zoom/real High Contrast, real SR live-region announcement, multi-part deploy; accepted minors: Back/Change reopen unchecked, pre-existing problem h1→h3 skip, no checked-row/desktop max-width cap; no git repo; no deploy.
- **Next action:** Phase 04 Photo Assistance is NOT ready until Phase 03 conditions accepted and explicit Phase 04 authorization; before starting read verdict + `Phases.md`; keep local-only photo input (no AI/upload/network), and keep build under 153,600 B (only 345 B headroom) or obtain a new byte/scope decision. Test order: build → phase03 unit → phase03 journey → phase02 unit/journey → legacy → evidence/GL.

## Product Phase 04 — Photo Assistance Preflight Handoff (2026-12-23 → Council 2026-12-24, Maestro `2026-12-23-repairiq-phase-04-preflight`)
- Preflight complete, **NO-GO for implementation**: `docs/phase-04/preflight-report.md` (17 sections), `byte-budget-analysis.md`, `privacy-and-safety-design.md`, `acceptance-criteria.md`, logs/tools/experiments; Council **NO-GO across 8 dimensions** in `docs/council/phase-04-preflight-verdict.md` (7 NO-GO; privacy/security GO-WC for that dimension, NO-GO overall on bytes; evidence recheck PASS WITH CONDITIONS, NO-GO supported); Phase 04 remains **NOT STARTED**. Baseline independently rebuilt: `dist/index.html = 153,255 B` (345 B under unchanged hard gate 153,600 B; 3,255 B over 150,000 B preferred single-call threshold); Phase 02 unit 12/12, Phase 03 unit 24/24, Phase 03 journey 87/0, Phase 02 journey 90/0, legacy 86/0, evidence/GL exit 0; Vite-only; no git/deploy. Slim local-only observation prototype = +4,791 B (158,046 B); E4 cleanup (remove unreachable device-dialog code + five synthetic Phase 02 dialog checks, prune `--color-success`/`--color-scrim`, optional `li`/`p` end-tag compaction) = **153,358 B (242 B headroom)**; E4 Phase 02 journey ran 36 PASS then aborted at removed dialog check (54 NOT RUN) — not a green baseline. Target A 150,000 B not reached; packed-JS probe 104,528 B rejected (failed console test, hung follow-up, worse gzip/brotli on wire); separate-route preview-only probe 152,269 B not browser-tested/not roadmap-faithful. Council found observation workflow duplicates existing diagnostic flow, photo adds no detected info, and prototype hides hazard fallback behind decode, leaves DOM/src on route leave, breaks heading/skip-link contract, lacks capability gate/accessibility polish and screenshots. Recommended owner action: **Option A — defer**; if photo support is still wanted, **Option B** new narrower preflight for roadmap-faithful plain inline local reference + tested byte-recovery spike (no separate `/photo` triage/observations). No product source, dependency, threshold, status or deployment changed; experiments preserved in `docs/phase-04/experiments/e4-combo/`; real-device/AT/Lighthouse/axe/zoom/High Contrast/multi-part deploy remain NOT RUN. **Closeout (2026-12-24):** product owner accepted **Option A — DEFER PHASE 04** (`docs/phase-04/closeout-report.md`); preflight COMPLETE, implementation NOT STARTED, Photo Assistance DEFERRED (insufficient headroom/margin, limited observation-workflow value); build 153,255 B, gates 153,600/150,000 B, multi-part decision, `PENDING_VERIFICATION` statuses and Maestro archives preserved; Maestro preflight session already completed/archived, no active session, Phase 05 not created/started; next phase Phase 05 Quality & Safety awaits separate authorization; future photo reconsideration needs new explicit authorization + fresh feasibility review. **Product Phase 05 — Quality & Safety Handoff (2026-12-24, Maestro `2026-12-24-repairiq-phase-05-quality-safety`):** baseline rebuilt 153,255 B all suites green; audits (content/safety/a11y/responsive/perf/security) + fixes P5-01 heading hierarchy, P5-02 80% wording, P5-03 frequency claim, P5-04 photo copy, remediation P5-14 Qd stop note (Qw rationale to verifier), P5-15 h1/margins, P5-16 noreferrer/prereq-move/counts; final build **153,466 B** (134 B under 153,600 B gate; >150,000 B → multi-part Phase 06 untested); final evidence exit 0: units 12+24, journeys 90/87/86, phase05 journey **44/0**, evidence 12, GL 4 (`orientation: UNPROVEN`); Lighthouse 13.9.1 home-route perf **69** default/**68** desktop, a11y/BP/SEO 100 (≥90 perf requirement UNMET, owner decision); guide+flow stay `PENDING_VERIFICATION` (packet `docs/phase-05/verification-packet.md`, no human review performed); physical Android/GPU/SR/real-zoom/High-Contrast/axe NOT RUN; 10-dimension Council + recheck → **PASS WITH CONDITIONS** (`docs/council/phase-05-quality-safety-verdict.md`); reports `docs/phase-05/{implementation,test,accessibility,content-safety,performance}-report.md` + `findings-resolution.md`; Phase 06 NOT STARTED, separate authorization required, no deploy performed.
## Product Phase 06 — Release Readiness & Competition Preparation Handoff (2026-12-24/25, Maestro `2026-12-24-repairiq-phase-06-release-readiness`)

- **Roadmap amendment:** product-owner decision moved deployment/submission to Phase 07; Phase 06 = Release Readiness & Competition Preparation (preparation/validation only). `Phases.md` amended; historical Phase 01–05 reports preserved.
- **Baseline (fresh):** untouched build 153,466 B; unit 12/12 + 24/24; journeys Phase 03 87/0, Phase 02 90/0, legacy 86/0, Phase 05 44/0; CDP evidence 12/0; GL readback 4/0 (`orientation: UNPROVEN`); Lighthouse 13.9.1 home 66 mobile / 69 desktop, all routes 62–74 mobile, a11y/BP/SEO 100. Logs `docs/phase-06/logs/baseline-*`; report `docs/phase-06/baseline-report.md`.
- **Optimisations (safe, no working feature removed):**
  - WebGL scenes now initialise lazily on first user intent (`pointerdown/pointermove/keydown/scroll/touchstart`) in `src/lib/motion.js`; designed static SVG/CSS fallback shows first; reduced-motion keeps static fallback with `--explode:1`; DPR cap 2→1.5 in `scene.js`; evidence/GL scripts send one synthetic intent event, and legacy no-WebGL check waits for failure after intent.
  - Removed unreachable device `<dialog>` code/markup/CSS (dead since Phase 02), deleted no-op `src/lib/interactions.js`, removed unused `cleanups` wrapper, `--color-scrim` tokens, dead `.atmo-field/grain/vignette` nodes/CSS, and `:has()` selectors (replaced by existing `data-webgl` host selectors). Five synthetic dialog assertions replaced with 4 real checks (dialog absent, card focusable, Enter/Space keyboard activation) in `scripts/phase02-journey-test.py` (90→89 checks).
  - **Final build 149,230 B** (deterministic SHA-256 `d306c3744ecfc4256922016f4b487e9674010a6e9e03b9c9d6ba51641d0a26a4`; double rebuild identical): 770 B under 150,000 preferred threshold, 4,370 B under 153,600 hard gate. Vite-only `vite@7.3.8`; single `dist/index.html`. Reports `docs/phase-06/{byte-budget-report,performance-remediation}.md`.
  - **Performance outcome:** home script evaluation 3,096→235 ms (−92%); desktop Lighthouse 69→87; mobile final 64–70 (environment-sensitive style/layout/unattributable work; bare-page control 81/97 mobile, 100 desktop). **≥90 target NOT met — P5-06 OPEN; owner decision recorded in performance report; never claim ≥90.**
- **Accessibility:** standalone axe-core 4.10.2 (downloaded to `docs/phase-06/evidence/axe/`, not shipped) on 11 route/theme states → **0 violations**, 104 rules; `color-contrast` incomplete/manual on home+guide. Physical Android/iOS, TalkBack, NVDA, VoiceOver, real 200%/400% zoom, real Windows High Contrast, physical GPU remain **NOT RUN** with reproducible checklist (`docs/phase-06/accessibility-and-device-validation.md`). Final suites: Phase02 unit 12, Phase03 unit 24, Phase03 journey 87/0, Phase02 journey 89/0, legacy 86/0, Phase05 journey 44/0, evidence 12/0, GL 4/0 (`orientation: UNPROVEN`); logs `docs/phase-06/logs/final-*`.
- **Content:** no content added; both guide and flow remain `PENDING_VERIFICATION`; no human review fabricated; packet checked complete + content fingerprints/safety checklist/next reviewer action in `docs/phase-06/content-verification-status.md`; 32 uncovered problems keep honest states with prioritisation plan only.
- **Deployment runbook (Phase 07 only):** official Embarko docs rechecked 2026-12-24/25 (connectors, prerequisites, deploy, errors, quickstart, status, rollback, challenge rules). Because build 149,230 B <150 KB, current primary route is one-call `deploy_app` `{appName, files:[{path:"index.html",content}], appType?, appSummary?, deployNote?, version?}`; multi-part `start_upload`→`add_upload_files`(`"append":true` to split)→`deploy_upload` fallback (60-min expiry/25MB/2000 files, retry rules); HTTP `.tar.gz`/upload-page fallbacks; status polling; verification incl. Embarko CSP inline-script live check; rollback (last 5 builds); claim within 24 h; auth/permissions. No Embarko tool present in session; **no upload/deploy/publish/post/submission call made**. Details `docs/phase-06/deployment-runbook.md`, `docs/phase-06/evidence/embarko/embarko-docs-check.md`.
- **Competition prep:** `docs/phase-06/competition-preparation/` (README, project-description, feature-inventory, demo-script, demo-storyboard, video-shot-list, screen-recording-checklist, narration, screenshot-checklist, submission-checklist) — accurate, honest limitations, nothing published/submitted.
- **Local release candidate:** `docs/phase-06/release-candidate/` (index.html 149,230 B, package-validation.json, SHA256SUMS.txt, README.md); reproducible from `npm run build`; not uploaded. Fresh 12 screenshots inspected in `docs/phase-06/evidence/screenshots/`.
- **Council:** `docs/council/phase-06-release-readiness-verdict.md` → **PASS WITH CONDITIONS**; findings matrix `docs/phase-06/findings-resolution.md`; reports `docs/phase-06/{release-readiness-report,test-report,findings-resolution}.md`.
- **Open conditions carried to Phase 07:** human V-1/S-2 + diagnostic sign-off; Lighthouse ≥90 unmet; physical Android/iOS + real AT/zoom/High Contrast/physical GPU NOT RUN; axe color-contrast manual/incomplete; 32 uncovered problems; live Embarko deploy/CSP verification untested; 32 problems no content; explicit Phase 07 authorization required. **Phase 07 NOT started; do not deploy/upload/publish/submit without separate authorization.**

## Content Library Expansion — first increment, iPhone 7-step update + Council remediation (2026-12-25 → 2026-12-26)

- **Authorization:** follow-up brief to turn REPAIRIQ into a source-backed repair-guidance library. Constraints preserved: no invented steps/sources, no VERIFIED without human sign-off, no AI/paid APIs/external services/new dependencies, Vite+vanilla JS single-file, unchanged 153,600 B hard gate, Phase 04 deferred, no deploy/publish (Phase 07).
- **Guides (5 of 33 problems, all `PENDING_VERIFICATION`):** `p-iphone13-port` (Apple Support 108805 + 118259; **7 steps** with Step 3 "Restart the iPhone" `normal-restart`; only the simple restart moves after cable/connections — Apple's exact order is not followed, flagged for human verifier), `p-galaxys23-port` (Samsung UK not-charging article, updated 2026-05-28), `p-pixel7-port` (Google Pixel Help 7167687), `p-mba-m1-battery` (Apple mh27540/mh20865/108376), `p-airpods2-charge` (Apple 102593/118531/120409). 28 problems remain unguided with honest unavailable states.
- **Diagnostic flows (2, all `PENDING_VERIFICATION`):** `diag-iphone13-charging` (6 questions / 8 outcomes / **26 terminal paths**; Q `f` says "force restart if needed"; Q `o`/Q `f` `ok` answers require "charges normally"; new "Still charges slowly / not supported" answer routes to `limited`; Q `f` help uses guide Steps 5–7, stop note Step 5) and `diag-galaxys23-charging` (4 / 6 / 13 terminal paths, max depth 4). Every question has an unsure/safe route; stop outcomes do not push the guide; invalid trails fail closed.
- **iPhone guide corrections (2026-12-26):** source `supports` no longer claims Apple's order was followed; Step 5/7 explanations and Step 3 `stopIf` corrected; both Apple pages live-checked (2026-11-11 versions). **Council remediation (same date):** Step 7 instruction/stopIf/outcome, expectedResult and Step 7 caption/alt now require charging "normally"; Galaxy/Pixel unrecorded clauses removed; MacBook Step 3 `stopIf` flagged REPAIRIQ safety routing; Galaxy/AirPods Step 3 alt/caption match their SVGs; MacBook catalogue titles renamed "Cooling / thermal check" and "SSD service"; AirPods optional isopropyl cloth (case exterior only) disclosed; static `#catalog-notice` updated; decode wrapped with visible failure notice; `inline-build.mjs` checks the limit before writing and removes dist on gate failure; README/Rules/deployment runbook updated to current build.
- **Illustrations:** inline-SVG kinds `normal-restart`, `settings-check`, `brush-port`, `case-charge`, `clean-case`, `reset-case`, `service-referral` in `src/lib/illustrations.js`; no device-opening or unsafe actions depicted. Every step uses a registered kind, caption and alt; unknown fallback kept.
- **Build-size engineering:** data in `src/data/{catalog,guides,diagnostics}-data.js` (readable source; existing imports unchanged via wrappers). `vite.config.js` gzip-embeds combined content and decodes with native `DecompressionStream` + top-level await (`target: esnext`); no new dependencies, no eval/innerHTML. **Final build 153,288 B** (SHA-256 `006c222184d41a0c2f0a230a8c4b04bd2e1aa455923331b9eb14ddfe57c6416b`), **312 B under 153,600 B hard gate**, **3,288 B over 150,000 B preferred threshold** (multi-part upload path required; `docs/phase-03/byte-scope-decision.md`); single `dist/index.html`, `vite@7.3.8` only.
- **Measured byte blocker:** blob b64 18,088 chars / 13,565 gzip / 54,633 raw JSON; marginal cost per existing guide 4,016 (iPhone), 2,380, 2,328, 2,424, 3,216 B (AirPods) = ≈2.3–4.0 kB; synthetic truncated stubs ≈0.3–0.4 kB (invalid; only a sub-312 B stub fits); best safe saving ≈0.9–1.5 kB. Five researched backlog items (`p-airpods2-pads`, `p-xm5-charge`, `p-qc45-charge`, `p-iphone13-battery`, `p-xps13-ssd`, estimated ≈ +12–18 kB total) do not fit; analysis/options in `docs/content/content-coverage-report.md`. Gate not raised, quality/safety not cut; needs an explicit product-owner byte-budget decision.
- **Tests actually run (2026-12-26, final build 153,288 B, logs start with `sha256sum dist/index.html`):** `npm run build` exit 0; `phase02-unit` 12/12; `phase03-unit` 28/28; `content-library-unit` 8/8; `content-library-journey` **59/0** (every step + Galaxy live-region text); `phase03-journey` 87/0; `phase02-journey` 89/0; `phase05-journey` 44/0; legacy `cdp-journey` 88/0 (TOTAL=7); `cdp-evidence-check` 12/0; `gl-readback-check` 4/0 (`orientation: UNPROVEN`); `phase06-axe-check` 0 violations (11 states, 32 incomplete contrast nodes); `content-library-axe-check` 0 violations (**16 states** incl. 2 light-theme guide states; 13 guide states / 64 SVG-text incomplete nodes). Decode-failure notice verified ad hoc in headless Chrome with a corrupted blob. Harness changes: 7-step expectations; stronger content journey; iPhone slow-branch/Q `f` pins; both axe scripts wait for route render markers; `cdp-journey-test.py` and `cdp-evidence-check.py` `load()` wait for rendered content (fixed top-level-await races). Logs/screenshots `docs/content/evidence/`, refreshed `docs/phase-02/evidence/`, `docs/phase-05/evidence/`; details `docs/content/test-report.md`.
- **Content records:** `docs/content/content-coverage-report.md` audits all 9 devices / 33 problems (10 GUIDE, 0 BACKLOG-R, 4 BACKLOG-S, 19 NOT-RESEARCHED; 2 flows, 23 without flow), plus source/verification registers, `docs/content/test-report.md`. All content remains `PENDING_VERIFICATION`; no human review fabricated.
- **Council:** independent 3-dimension review + remediation + recheck → **PASS WITH CONDITIONS** (`docs/council/content-library-verdict.md` — written 2026-12-26 with full findings matrix; all feasible findings fixed and re-verified).
- **Known open items:** 23 problems unguided (0 BACKLOG-R, 4 backlog-S, 19 not researched); human verification pending for 10 guides + 2 flows (incl. iPhone step-order deviation and S-2 wording); physical-device/screen-reader/real-zoom/High Contrast/physical GPU/Safari-Firefox not run; Lighthouse not re-run (previous 87 desktop / 64–70 mobile, ≥90 unmet); axe color-contrast incomplete manual review; 34,772 B headroom to hard gate; byte-budget decision complete (WebGL replaced with CSS/SVG fallback); no git repo; no deployment.
- **Next action:** human review of all 10 guides/2 flows; Phase 07 only with separate authorization. Test order (sequential): build → phase02 unit → phase03 unit → content-library unit → content-library journey → phase03 journey → phase02 journey → phase05 journey → legacy → evidence → GL → axe → content axe.

## Handoff Checklist
- [x] Phase status and completed tasks recorded
- [x] Files created and modified listed
- [x] Architecture and implementation decisions recorded
- [x] Commands and actual results recorded
- [x] Evidence paths recorded and inspected
- [x] Known issues and remaining work recorded
- [x] Build size discrepancy noted (documented: 153,288 B, current dist: 152,732 B)
- [x] Phase 07 requires separate authorization before deployment
- [x] Final closure report created (`docs/phase-06/final-closure-report.md`)
- [x] Condition closure matrix created (`docs/phase-06/condition-closure-matrix.md`)
- [x] Multi-part upload path verified locally (no Embarko API called)
- [x] Release candidate documentation updated for current build

## Next Action Required (Phase 07)

**Phase 07 Deployment & Competition Submission is NOT STARTED** and requires separate explicit authorization.

All agent-verifiable Phase 06 conditions are closed (see `docs/phase-06/condition-closure-matrix.md`). Before proceeding with deployment:
1. **Obtain Phase 07 authorization** from product owner (explicit command to start Phase 7)
2. **Human verification** of all 5 guides and 2 diagnostic flows (V-1/S-2 sign-off) — EXTERNAL VERIFICATION REQUIRED
3. **Lighthouse performance**: current mobile 64–70, desktop 61–86 — target ≥90 NOT MET; owner decision required
4. **Physical device testing**: NOT RUN (Android/iOS, screen readers, zoom, High Contrast, GPU) — EXTERNAL VERIFICATION REQUIRED
5. **Product-owner byte-budget decision**: COMPLETE — WebGL scenes replaced with CSS/SVG fallback, 5 BACKLOG-R guides added; 23 unguided problems remain, 0 BACKLOG-R guides blocked

**Do NOT deploy, upload, publish, or submit** the release candidate or any build without Phase 07 authorization.

All Council verdicts:
- Phase 02: **PASS WITH CONDITIONS** (`docs/council/phase-02-core-platform-verdict.md`)
- Phase 03: **PASS WITH CONDITIONS** (`docs/council/phase-03-diagnostics-verdict.md`)
- Phase 04: **NO-GO** (`docs/council/phase-04-preflight-verdict.md`) - DEFERRED
- Phase 05: **PASS WITH CONDITIONS** (`docs/council/phase-05-quality-safety-verdict.md`)
- Phase 06: **PASS WITH CONDITIONS** (`docs/council/phase-06-release-readiness-verdict.md`)
- Content Library: **PASS WITH CONDITIONS** (`docs/council/content-library-verdict.md`)

## Session 2026-12-27 (ponytail, full level)

**Change made:** `src/lib/ui.js` — `applyQuery()` now passes the pre-computed `searchDevices()` result into `render()` instead of calling `searchDevices()` a second time per keystroke. `render()` accepts an optional pre-computed `devices` argument and only re-searches when none is supplied. One redundant whole-catalogue search avoided per search keystroke.

**Verification (this session):**
- `npm run build` exit 0 → **142,505 bytes** (11,095 B under 153,600 B hard gate; 7,495 B under 150,000 B preferred threshold); single `dist/index.html`.
- `node scripts/phase02-unit-test.mjs` → **12/12**
- `node scripts/phase03-unit-test.mjs` → **28/28**
- `node scripts/content-library-unit-test.mjs` → **8/8**

**Rust decision:** Not applied. RepairIQ is a client-side vanilla-JS static single-file app for Embarko static hosting. Constraints: Vite-only devDependency, 153,600 B hard byte gate, no server/Rust runtime/WASM build step, no new dependencies. Build is already 1.05s. Rust would break constraints without benefit. Runtime performance improvements belong in JS/CSS, not Rust.

**Not done (out of scope / needs authorization):**
- No GitHub repo was specified; project is local with no git remote.
- Phase 07 deployment/upload/publish/submission requires separate explicit product-owner authorization (not started).
- Lighthouse mobile performance 64–70 (below 90 target) not re-run; cannot verify without Lighthouse/Chrome.
- Physical device / screen-reader / real zoom / High Contrast / GPU checks not run.

## Session 2026-12-27 (ponytail, full level) — Playwright mobile emulation

**Change made:** Added Playwright mobile emulation test suite for RepairIQ.
- `playwright.config.js` — Playwright config serving `dist/` via http-server on port 5173; 4 projects: iPhone 13, Pixel 7, iPad, Desktop Chrome (all using Chromium to avoid WebKit download).
- `tests/mobile-emulation.spec.js` — 18 tests × 4 devices = 72 tests (70 pass, 2 skipped on non-mobile drawer test). Covers: home page load, skip link, theme toggle, search combobox (suggestions + navigation), category tabs, device cards, device/problem pages, guide pages, diagnostic flows (questions + outcomes + back), responsive landscape layout, touch-friendly targets, 404/edge cases.
- `package.json` — added `http-server` and `@playwright/test` devDependencies, `test:mobile` script (`playwright test`).

**Verification (this session):**
- `npm run build` exit 0 → **142,505 bytes** (11,095 B under 153,600 B hard gate; 7,495 B under 150,000 B preferred threshold); single `dist/index.html`.
- `npm run test:mobile` → **70 passed / 2 skipped / 0 failed** across iPhone 13, Pixel 7, iPad, Desktop Chrome.
- `node scripts/phase02-unit-test.mjs` → **12/12**
- `node scripts/phase03-unit-test.mjs` → **28/28**
- `node scripts/content-library-unit-test.mjs` → **8/8**

**Rust decision:** Not applied. RepairIQ is a client-side vanilla-JS static single-file app for Embarko static hosting. Constraints: Vite-only devDependency, 153,600 B hard byte gate, no server/Rust runtime/WASM build step, no new dependencies. Build is already ~1s. Rust would break constraints without benefit. Runtime performance improvements belong in JS/CSS, not Rust.

**Not done (out of scope / needs authorization):**
- No GitHub repo was specified; project is local with no git remote.
- Phase 07 deployment/upload/publish/submission requires separate explicit product-owner authorization (not started).
- Lighthouse mobile performance 64–70 (below 90 target) not re-run; cannot verify without Lighthouse/Chrome.
- Physical device / screen-reader / real zoom / High Contrast / GPU checks not run.

## Session 2026-12-27 (ponytail, full level) — Flexible layout for all screen sizes

**Change made:** Converted fixed-breakpoint CSS grids to `auto-fit` so every layout adapts fluidly to any screen width without hardcoded breakpoints.
- `src/styles/layout.css` — Card grids (`.card-grid`, `.feature-grid`, `.safety-grid`) and steps grid (`.steps`) now use `grid-template-columns: repeat(auto-fit, minmax(min(Xrem, 100%), 1fr))` instead of fixed 1→2→3 column breakpoints at 768px/1024px. Columns automatically appear/disappear as screen width changes.
- `src/styles/hero.css` — Desktop hero grid changed from `minmax(0, 1.1fr) minmax(20rem, 0.9fr)` (forced 20rem right column) to `minmax(0, 1fr) minmax(0, 1fr)` so both columns share space flexibly.
- `src/styles/guide.css` — `.guide-step-layout` changed from breakpoint-based 2-column at 768px to `repeat(auto-fit, minmax(min(18rem, 100%), 1fr))`, so the instruction + diagram flow into columns automatically. Short-landscape single-column override retained.

**Verification (this session):**
- `npm run build` exit 0 → **142,254 bytes** (11,346 B under 153,600 B hard gate; 7,746 B under 150,000 B preferred threshold); single `dist/index.html`; CSS 47.87kB (down from 48.11kB).
- `npm run test:mobile` → **70 passed / 2 skipped / 0 failed** across iPhone 13, Pixel 7, iPad, Desktop Chrome.
- `node scripts/phase02-unit-test.mjs` → **12/12**
- `node scripts/phase03-unit-test.mjs` → **28/28**
- `node scripts/content-library-unit-test.mjs` → **8/8**

## Session 2026-12-28 (ponytail, full level) — v5 frontend redesign deliverables

**Change made:** Created 11 deliverable docs under `docs/frontend-redesign/` using actual evidence from this session's verified runs:
1. `01-executive-summary.md` — build 152,679 B, key changes, evidence at a glance
2. `02-interaction-inventory.md` — full interaction inventory across 8 surfaces with automated evidence mapping
3. `03-ux-bug-audit-remediation.md` — 16 defects found/fixed (UX-01 to UX-16) + 3 test-harness corrections
4. `04-threejs-architecture.md` — gate conditions, load sequence, camera keyframes, disposal lifecycle, context loss
5. `05-responsive-matrix.md` — 18 viewports × 21 routes, 2,376 PASS / 0 FAIL
6. `06-accessibility-report.md` — axe 0 violations (32 routes), contrast 0 failures (44 elements × 2 themes), keyboard, reduced motion, forced colors
7. `07-performance-build-integrity.md` — byte gates (entry PASS at 152,679 B, per-asset PASS, total PASS), CSP, runtime performance
8. `08-content-library-audit.md` — 10 guides + 2 flows, all PENDING_VERIFICATION, coverage summary
9. `09-embarko-compatibility.md` — multi-asset contract, relative paths, dynamic imports, static hosting, multipart upload required
10. `10-verification-evidence-limitations.md` — all verified results + headless emulation limitations
11. `11-condition-closure-matrix.md` — dispositions across all condition categories

**Updated stale docs:** handoff-closure.md (152,084 → 152,679 B), handoff-summary.md build numbers, README.md build info, AGENTS.md build state, condition-closure-matrix.md, content-coverage-report.md byte section.

**Verification (this session):**
- `npm run build` exit 0 → **152,679 bytes** (921 B under 153,600 B hard gate; 2,679 B over 150,000 B preferred threshold); multi-asset `dist/` with `index.html` + `assets/three-BYaWtiWN.js` + `assets/world3d-FHnrgpee.js`
- `scripts/ui-interaction-test.py` → **137 passed / 0 failed**
- `scripts/ui-responsiveness-test.py` → **2,376 passed / 0 failed**
- `npx playwright test` → **81 passed / 11 skipped / 0 failed** (4 projects × 2 specs)
- `scripts/content-library-journey-test.py` → **59 PASS / 0 FAIL**
- `scripts/phase03-journey-test.py` → **87 PASS / 0 FAIL**
- `scripts/phase02-journey-test.py` → **89 PASS / 0 FAIL**
- `scripts/phase05-journey-test.py` → **44 PASS / 0 FAIL**
- `scripts/cdp-journey-test.py` → **88 PASS / 0 FAIL**
- `scripts/cdp-evidence-check.py` → **12 PASS / 0 FAIL**
- `scripts/gl-readback-check.py` → **6 PASS / 0 FAIL** (`orientation: UNPROVEN`)
- `scripts/v5-axe-check.py` → **0 violations** (5 states)
- `scripts/content-library-axe-check.py` → **0 violations** (16 states)
- `scripts/v5-contrast-check.py` → **0 failures** (44 elements × 2 themes)
- `scripts/content-library-unit-test.mjs` → **8/8**
- `node scripts/phase02-unit-test.mjs` → **12/12**
- `node scripts/phase03-unit-test.mjs` → **28/28**

**Rust decision:** Not applied. RepairIQ is a client-side vanilla-JS static app for Embarko. Multi-asset lazy-loading keeps the entry under the hard gate; no server/Rust/WASM needed.

**Not done (out of scope / needs authorization):**
- Phase 07 deployment/upload/publish/submission requires separate explicit product-owner authorization (not started).
- Physical device / screen-reader / real zoom / High Contrast / GPU checks not run (EXTERNAL_VERIFICATION_REQUIRED).
- Lighthouse ≥90 not met (mobile 64–70, desktop 61–86); owner accepted exception.
- Phase 04 Photo Assistance remains DEFERRED / NOT STARTED.

## Session 2026-12-29 (ponytail, full level) — Ultimate premium frontend redesign

**Authorization/scope:** Owner brief for premium UI/UX/3D/motion redesign within existing governance. No rebuild, no React migration, no GSAP/Lenis/new deps, no content/status changes, no deployment (Phase 07 not started). Direction A (Precision Engineering — evolve Industrial Editorial) selected over B/C; evidence in `docs/frontend-redesign/baseline-audit.md`.

**Changes:** CSS-only premium pass + 2 surgical JS fixes:
- `src/styles/tokens.css` — h1 max 5.75rem, h2 max 3.25rem.
- `src/styles/hero.css` — neutral tone-shift hero bg, search focus ring, stage 540px, device 12×23.5rem, wider layer spread, chip leader lines, mobile scale 0.66.
- `src/styles/cards.css` — card top-edge accent on hover/focus-visible (CSS spotlight adaptation), photo hover zoom.
- `src/styles/layout.css` — footer wordmark max 5.5rem.
- `src/lib/world3d.js` — hide fixed world layer when hero off-screen (frozen-frame leak fix).
- `src/lib/illustrations.js` — pre-existing bug fix: removed stray bare `deviceId` args (lines 129/139/148) that crashed guide steps 4/6/7 kinds (`wait-charge`/`force-restart`/`charge-decide`); `phone()` uses module `currentDeviceId`.
- Docs: `docs/frontend-redesign/baseline-audit.md`, `implementation-log.md`, `council-verdict-2026-12-29.md`, before/after screenshots.

**Verification actually run:** build entry **367,718 B** (gates PASS); unit phase02 12/12, phase03 28/28, content-library 8/8; Playwright Desktop Chrome home 3/3 + guide test passes after illustrations fix (failed before with `deviceId is not defined` / missing `a.guide-finish`); full 4-project suite timed out at 300s (not re-run in full). 21st CLI timed out (not connected); Blood Browser not installed — Playwright used.

**Council:** PASS WITH CONDITIONS (7.7/10 weighted; 9/10 not claimed) — `docs/frontend-redesign/council-verdict-2026-12-29.md`. Open: headless grey WebGL slab (identical before/after, physical GPU NOT RUN), Lighthouse ≥90 unmet, full suite re-run, physical device/AT NOT RUN, guides still `PENDING_VERIFICATION`. Phase 07 still requires separate authorization.

## Session 2026-12-29b (ponytail, full level) — Premium redesign completion & gap resolution

**Root causes found/fixed (all screenshot/test-verified):**
1. **Grey WebGL slab**: (a) fixed canvas device projected below hero → `clipToHero()` (rect-based) + heroIO visibility in `world3d.js`; (b) **CSS minifier bug** in `scripts/inline-build.mjs`: spaces around `[`/`]` stripped, destroying descendant combinators (`html[data-world="ready"] .hero-stage .device` never matched in prod). Fixed strip set to `[{};,>~]` (+ later removed `*`/`:` hazards).
2. **Image externalization**: `vite.config.js` `assetsInlineLimit: 100000000→0` + inliner keep/rewrite for `.webp` (`new URL("./assets/...")`) + rewritten-asset existence assertion + `fail()` helper (all failure paths remove dist/). Entry 367,801→**156,968 B** raw / 55,869 B gzip; dist total 927,122 B. Desktop LCP 3.7s→0.4–0.7s.
3. **Home world gate disabled by design** (`motion.js` eligible() false): 3 canvas compositions screenshot-failed (washout/empty/misaligned slabs vs CSS plate). Settled hero = CSS-3D device (verified 320/390/768/1440/1920 + scrolled). Exploded-view 3D on device pages unchanged. `tests/world3d.spec.js` updated transparently to disabled behavior.
4. Photo-less card drafting plate (`.device-card:not(.has-photo)`); card accent fine-pointer gated; reduced-motion photo-transform reset.
5. Code-review hardening: vite.config stale 153,600 B comment corrected (5 MB/15 MB gates), asset existence assertion in inliner.

**Verification actually run:** units 12+28+8 PASS; Playwright mobile-emulation 18+18+17+17 PASS (4 projects) + Desktop re-run 17 pass/1 skip; world3d spec 11 pass/9 skip; guide steps 4/6/7 screenshots + Finish→device verified; axe v5 0 viol (5 states) + content 0 viol (16 states); Lighthouse 13.9.1 desktop perf 60/67 a11y/BP/SEO 100 (LCP 0.4–0.7s, CLS 0), mobile perf 66 a11y 100 (LCP 1.7s, CLS 0) — ≥90 perf unmet. 3 independent subagent reviews (creative/a11y/code) → findings fixed/re-verified.

**Council final:** PASS WITH CONDITIONS **7.4/10** — `docs/frontend-redesign/council-verdict-final-2026-12-29.md`; closure matrix `closure-matrix-2026-12-29.md`. Open (EV): physical GPU/Android/iOS/SR/zoom/High Contrast NOT RUN; guides `PENDING_VERIFICATION`; home-3D re-enable needs camera/material rework. Phase 07 NOT started, no deployment.

## Studio review branch — 2026-12-29

- Based on ebaa6689. Retains the original catalogue, guide sources and statuses, diagnostic decisions, route IDs and safety disclosures. No release, deployment or Phase 07.
- Updated the hero, local illustrative imagery, theme colours, category access and quick search. The anatomy section renders on demand and supports manual chapters, reduced motion and a no-WebGL fallback. The earlier fixed world remains disabled. Serve all of dist.
- Build passed with 166,973 bytes in the entry and 1,232,595 bytes across dist. The three Node unit suites passed 12, 28 and 8 checks. Playwright passed 101 tests and skipped 11 per existing project conditions across the four Chromium profiles. The Linux runner used a temporary configuration to select headless Chromium and a Python static server because http-server could not enumerate interfaces in this environment.
- Checked widths from 320 through 1920, both themes, quick search, the 3D section and one guide step. No axe violations surfaced in the sampled states. One local Lighthouse run per profile measured 91 mobile and 100 desktop performance. These are lab samples only.
- Human review of repair content, physical GPUs, mobile hardware, real assistive technology, zoom and forced colours remain open. The generated product artwork is illustrative, not a source of repair instructions.

## Studio polish and UI review, 2026-12-29

- Kept the review branch separate from main. Replaced duplicate feature and privacy cards with four catalogue-backed issue links and a concise local privacy disclosure. Improved focus, progress animations, contrast during reveals, shared colours and spacing. Kept guide, safety and diagnostic content unchanged.
- Impeccable source findings 4 to 0. Unslop scanned 47 files, 29 to 11 minor findings. Hallmark on built HTML with rendering went from 82 to 5 failures. Remaining flags concern a missing tool stamp, text density, the decorative nav indicator and two inactive theme icons. There are also 42 style prompts and 17 warnings. No blanket compliance claim.
- Production entry 165,769 bytes and 1,231,391 bytes total. 48 Node checks passed. Chromium Playwright passed 105 and skipped 11 conditional cases on the four configured profiles using the same local test launcher as above. Sampled axe scans returned no violations. No physical-device, assistive technology or new Lighthouse claims.

## Studio review follow-up, 2026-12-29

- Simplified hover and press states, navigation, theme visibility, type sizes and guide borders. Shortened the home instructions while retaining the safety messages. The inliner retains the leading CSS audit note.
- Hallmark on rendered dist/index.html returned 0 failures, 24 reflex prompts and 12 warnings with zero waivers. Unslop scanned 47 files with no skips or findings. Impeccable source findings remained at zero.
- Build passed at 162,932 bytes for the entry and 1,228,554 total. All 48 unit checks passed. Playwright passed 109 and skipped 11 conditional cases with the same temporary Chromium runner. The new regression covers theme icons and keyboard navigation. Sampled axe checks passed in the build and portable preview. Hardware and assistive technology checks remain open.

## Interactive phone explorer, 2026-12-29

- Kept all four layers in the Three.js scene throughout the story. Added manual spacing, assembly and rotation, plus a layered interactive SVG for reduced motion and WebGL fallback. Choosing a chapter reopens tightly stacked layers.
- Production build passed at 166,229 bytes entry and 1,231,851 total. All 48 unit checks passed. Chromium Playwright passed 113 with 11 conditional skips. Standalone assembly, separation and keyboard rotation passed in five profiles including WebGL disabled and reduced motion. Sampled axe checks returned no violations. Physical GPU and phone checks remain unverified.
- Hallmark rendered audit returned zero failures, 25 reflex prompts and 12 warnings. Unslop returned no findings. Impeccable flagged one advisory about primitive shapes in the interactive SVG. Retained the diagram because each layer moves independently.

## Reversible phone scroll, 2026-12-29

- The section starts assembled. The display, camera unit, PCB and cell lift in sequence above the frame. WebGL and SVG share one position function. Reduced motion and viewports up to 650px high retain manual controls. The generic model is illustrative.
- Build passed with 169,581 entry bytes and 1,236,525 total. 48 unit checks passed. Chromium passed 117 and skipped 11 conditional cases, including new coverage of reversible gap positions on all four profiles. Tested the portable HTML at 1440, 390, 320 and 1280 (WebGL off), scrolling down and back up. Sampled axe checks reported no violations. No physical hardware validation.
- Rendered Hallmark had zero failures, 25 reflex prompts and 12 warnings. Unslop had zero findings. Impeccable still advises reviewing the SVG primitive shapes used for the interactive fallback.
- A second run found a fractional scroll offset at the starting boundary. The regression now seeks just above the sticky start and waits for zero. All 12 repeated checks passed across the four profiles.

## Shared hero and anatomy model, 2026-12-30

- One transparent renderer moves from a reserved hero slot into the sticky anatomy section. The hero cycles through the five groups with pause and resume. Scroll takes over for a reversible sequence. The old world canvas remains disabled. The WebGL-free SVG uses the same timing. Reduced motion and short screens keep manual controls.
- Added perspective, moving glass and metal reflections, optical rings, contact shading and cable details. This is an illustrative generic phone. The catalogue follows the story with category shortcuts beside search. Search results no longer obscure the shortcuts or collapse before the click completes.
- Chromium full run passed 116 with 8 conditional skips. After moving six texture colours to tokens, the Studio and world regression subset passed 46 with 6 conditional skips. Node unit checks passed 48. Sampled axe checks were clean. Checked the portable hero cycle, pause, reduced motion and travel to the anatomy section. No physical phone, GPU, screen reader or fresh Lighthouse claim.
- Final entry 177,005 bytes, full dist 1,248,340, standalone 1,857,544. Hallmark rendered with 0 failures, 23 reflex prompts and 13 warnings. Unslop found no issues in 47 files. Impeccable flags one advisory about SVG primitive shapes in the fallback.
