# REPAIRIQ Phase 06 — Release-Readiness Report

Date: 2026-12-24/25. Scope: Release Readiness & Competition Preparation; deployment,
publishing and submission belong to **Phase 07** and were not performed.
Maestro session: `2026-12-24-repairiq-phase-06-release-readiness`.

## 1. Phase 06 verdict

**COMPLETE WITH CONDITIONS** (independent Council verdict: see
`docs/council/phase-06-release-readiness-verdict.md`; this report does not claim a full
PASS). The product is locally release-candidate-ready for a separately authorized
Phase 07 deployment, with open human-verification, performance-gap, physical/AT and
deployment-verification conditions explicitly carried forward and disclosed to users.

## 2. What was done

1. **Roadmap amendment**: `Phases.md` now defines Phase 06 = Release Readiness &
   Competition Preparation (authorized) and Phase 07 = Deployment & Competition
   Submission (future, separate authorization). Phase 01–05 history/reports preserved.
2. **Fresh baseline**: rebuilt 153,466 B; all unit/journey/evidence suites green; full
   Lighthouse route baseline recorded (`baseline-report.md`).
3. **Performance remediation** (`performance-remediation.md`): identified initial WebGL
   scene work as dominant JS bottleneck; made scene lazy on first user intent, capped
   decorative DPR at 1.5, removed dead code. Home script evaluation −92%
   (3,096→235 ms); desktop Lighthouse perf 69→87; mobile unchanged/slightly varied
   (64–70) due to environment-sensitive style/layout/unattributable main-thread work.
   **≥90 performance target remains unmet and OPEN (P5-06).**
4. **Byte-budget optimisation** (`byte-budget-report.md`): 153,466 → **149,230 B**
   (−4,236 B), 770 B under 150,000 preferred single-call threshold and 4,370 B under
   unchanged 153,600 B hard gate; single-file/Vite-only architecture preserved;
   deterministic rebuild SHA-256 `d306c374…`.
5. **Accessibility/device validation** (`accessibility-and-device-validation.md`):
   standalone axe-core 4.10.2 run on 11 route/theme states — **0 violations**, 104 rules,
   `color-contrast` incomplete/manual on home+guide; all 8 regression/evidence suites
   green; physical Android/iOS, TalkBack/NVDA/VoiceOver, real zoom/200–400%, real
   Windows High Contrast and physical GPU remain **NOT RUN** with a reproducible manual
   checklist.
6. **Content verification readiness** (`content-verification-status.md`): packet
   checked complete; content fingerprints and safety-critical checklist added; no human
   review occurred; guide and diagnostic remain **PENDING_VERIFICATION**; 32 problems
   remain uncovered with honest unavailable states; prioritisation plan documented; no
   content added.
7. **Deployment runbook** (`deployment-runbook.md` + `evidence/embarko/embarko-docs-check.md`):
   current official Embarko docs/SDK schemas rechecked (2026-12-24/25). Because the
   build is now 149,230 B, current docs route is one-call `deploy_app`; multi-part
   `start_upload`/`add_upload_files`/`deploy_upload` documented as fallback (60-min
   expiry, append rules, retries); HTTP `.tar.gz` and upload-page fallbacks; status
   polling; verification; rollback (last 5 builds); auth/permissions; competition rules.
   No Embarko tool existed in the session; **no deploy/upload/claim/publish call made**.
8. **Competition preparation** (`competition-preparation/`): accurate project
   description, feature inventory, demo script, storyboard, video shot list,
   screen-recording checklist, narration, screenshot checklist, submission checklist.
9. **Local release candidate** (`release-candidate/`): index.html copy (149,230 B,
   SHA-256 `d306c374…`), validation JSON, SHA256SUMS, README; reproducible; not uploaded.
10. **Disclosure handling**: baseline Lighthouse outcome route (`/diagnose/s/y`) was an
    invalid trail; corrected to real stop outcome `/diagnose/y` in final run/screenshots
    and baseline row marked invalid-state.

## 3. Release gate summary

| Gate | Result |
|---|---|
| Revised roadmap documented (Phase 07 owns deployment) | **PASS** |
| Fresh baseline independently established | **PASS** |
| Regression suites Phase 02/03/05 + legacy + evidence/GL | **PASS** (12+24 units; 87+89+86+44 journeys; 12 evidence; 4 GL, orientation UNPROVEN) |
| Build within unchanged 153,600 B hard gate | **PASS** — 149,230 B (4,370 B headroom) |
| Preferred 150,000 B single-call threshold | **PASS** — 770 B headroom |
| Lighthouse performance ≥90 | **NOT MET / OPEN** — mobile 64–70, desktop 87 (owner decision) |
| Accessibility automated (axe-core 4.10.2) | **PASS automated** — 0 violations, 1 incomplete contrast class; manual review recommended |
| Physical device / real AT / real zoom / High Contrast / physical GPU | **NOT RUN — HUMAN/DEVICE VALIDATION REQUIRED** |
| Content verification (V-1/S-2 + diagnostic human sign-off) | **OPEN — PENDING_VERIFICATION** (no fabricated sign-off) |
| Honest unavailable states for 32 problems | **PASS** |
| Deployment runbook based on current docs/tool schema | **PREPARED** — end-to-end deploy verification belongs to Phase 07 |
| Competition materials accurate, no misleading claims | **PASS** (preparation only; nothing published/submitted) |
| Security/privacy | **PASS** — no backend/analytics/network/fetch/upload; no innerHTML; theme-only localStorage; only SVG namespace + Apple source URL strings; Vite-only deps |
| No Phase 07 activity performed | **PASS** — no deploy/upload/publish/post/submission call |

## 4. Security and privacy (Phase 06 recheck)

- Source scan: no `eval`, `document.write`, `fetch`, XHR, WebSocket, `sendBeacon`,
  `innerHTML` assignment (one comment mention only in `illustrations.js`); DOM built via
  `createElement`/`textContent`. Diagnostics keep answer trail in URL hash only; theme in
  localStorage only; no personal data, accounts, analytics, file input or remote calls.
- Artifact external strings: only `http://www.w3.org/2000/svg` (SVG namespace) and the
  visible Apple Support source link `https://support.apple.com/en-us/108805` (not
  fetched at runtime); single document request.
- Dependencies unchanged: `vite@7.3.8` only; no dependency added for axe/Lighthouse
  (npx cache / standalone evidence file not shipped).
- Phase 07 deployment caveat to verify live: Embarko sends its own CSP; confirm the
  inline single-file script executes under Embarko's CSP on the live URL (runbook §6).
  If blocked, Phase 07 must stop and escalate before submission rather than claim live.

## 5. Open conditions / blockers carried to Phase 07

1. **P6-04/P5-05** human V-1/S-2 guide + diagnostic sign-off; statuses remain
   `PENDING_VERIFICATION` (exact reviewer steps in `content-verification-status.md`).
2. **P6-02/P5-06** Lighthouse performance ≥90 unmet (mobile 64–70, desktop 87); owner
   decision on accepting documented limitation or authorizing architecture change.
3. **P6-06/P5-07/P5-11** physical Android/iOS, real TalkBack/NVDA/VoiceOver, real browser
   200%/400% zoom, real Windows High Contrast, physical GPU pixels/orientation/FPS NOT RUN.
4. **axe `color-contrast` incomplete** nodes on home/guide require manual contrast check.
5. **P6-07/P5-09** 32/33 problems without guide/flow (prioritisation plan only; any
   content needs new byte/scope decision + human verification).
6. **P6-08/P5-12** Embarko end-to-end live deploy + live verification (including CSP
   check) untested until Phase 07.
7. **Explicit Phase 07 authorization** and product-owner acceptance of above disclosures.

## 6. Phase 07 readiness statement

Phase 07 is ready for **separate authorization**: build, runbook, competition materials
and local release candidate are prepared and verified locally. It is **not** fully
release-ready without conditions — the open gates above must be accepted by the product
owner or completed first, and actual deployment/submission must not begin from Phase 06.
