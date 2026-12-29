# REPAIRIQ Product Phase 06 — Release-Readiness Baseline Report

Date: 2026-12-24. Working directory: `C:\Users\Nagendra\Desktop\RepairIQ`.
Scope: fresh baseline established **before any Phase 06 code change**; no deployment,
upload, publishing or competition submission. Maestro session
`2026-12-24-repairiq-phase-06-release-readiness` registered (prior archives preserved).

## 1. Repository and completion state

- **Not a git repository**: `git status` and `git log` exit 128 ("not a git repository").
  No commit, branch, remote or deployment exists; uncommitted working-tree files are the
  source of truth.
- **Dependencies**: `npm ls --depth=0` exit 0 → only `vite@7.3.8`; `package-lock.json`
  present. No runtime dependency, CDN, font or paid service.
- **dist/**: exactly one file, `dist/index.html` (no `assets/` directory).
- **Production build (untouched baseline)**: `npm run build` exit 0 →
  **153,466 bytes** single `dist/index.html`.
  - Project hard gate `LIMIT = 150 * 1024` = **153,600 B**: 134 B headroom.
  - Preferred single-call threshold 150,000 B: exceeded by 3,466 B.
- **Content state** (reconfirmed from source): 3 categories, 9 devices, 33 problems;
  1 guide (`guide-iphone13-wont-charge`) and 1 diagnostic flow
  (`diag-iphone13-charging`) for `p-iphone13-port`; both **PENDING_VERIFICATION**;
  32 problems have no guide or diagnostic flow; no Photo Assistance code.
- **Roadmap baseline conflict**: `Phases.md` still assigned deployment to Phase 06 while
  the product owner's Phase 06 brief reserves deployment/publishing/submission for
  Phase 07. Resolved by the roadmap amendment recorded in `Phases.md` (historical
  Phase 01–05 text preserved).

## 2. Baseline commands and actual results (`docs/phase-06/logs/baseline-*.log`)

| Command | Exit | Result |
|---|---|---|
| `npm run build` | 0 | 153,466 B single `dist/index.html`; `dist/assets` removed |
| `node scripts/phase02-unit-test.mjs` | 0 | **12 passed** |
| `node scripts/phase03-unit-test.mjs` | 0 | **24 passed** |
| `python -I -u scripts/phase03-journey-test.py` | 0 | **87 PASS / 0 FAIL**, console/network PASS `[]` |
| `python -I -u scripts/phase02-journey-test.py` | 0 | **90 PASS / 0 FAIL**, console/network PASS `[]` |
| `python -I scripts/cdp-journey-test.py` | 0 | **86 PASS / 0 FAIL**, console/network PASS `[]` |
| `python -I scripts/cdp-evidence-check.py` | 0 | **12 PASS / 0 FAIL**, `evidence-unresolved: 0` |
| `python -I scripts/gl-readback-check.py` | 0 | **4 PASS / 0 FAIL**, `orientation: UNPROVEN` (SwiftShader software GL) |
| `python -I -u scripts/phase05-journey-test.py` | 0 | **44 PASS / 0 FAIL**, no console errors, no external requests |

No baseline failures; no test assertion was failing. All logs are the actual command
outputs from this session (not historical copies).

## 3. Baseline Lighthouse measurements (Lighthouse 13.9.1, system Chrome 159.0.8154.113)

Command: `python -I scripts/phase06-lighthouse.py baseline [route] [--desktop]`
(serves `dist/` on `127.0.0.1:14180`, default mobile simulated throttling; `--preset=desktop`
for the desktop run; JSON in `docs/phase-06/evidence/lighthouse/baseline-*.json`).
Every route measured once against the untouched 153,466 B build:

| Route | Perf | A11y | BP | SEO | FCP ms | LCP ms | TBT ms | SI ms | TTI ms |
|---|---|---|---|---|---|---|---|---|---|
| Home (`#/`) | 66 | 100 | 100 | 100 | 1694 | 1694 | 6099 | 4456 | 8291 |
| Device | 74 | 100 | 100 | 100 | 1427 | 1427 | 1383 | 2969 | 3117 |
| Problem | 66 | 100 | 100 | 100 | 2129 | 2129 | 3268 | 3893 | 6008 |
| Guide step 1 | 69 | 100 | 100 | 100 | 2012 | 2012 | 2106 | 3458 | 4695 |
| Diagnostic question | 62 | 100 | 100 | 100 | 1914 | 1914 | 7166 | 6831 | 9688 |
| Diagnostic outcome* | 66 | 100 | 100 | 100 | 2196 | 2196 | 3152 | 3591 | 5701 |
| Home desktop preset | 69 | 100 | 100 | 100 | 987 | 987 | 693 | 1724 | 1781 |

\* The baseline outcome route `#/.../diagnose/s/y` was later found to be an invalid trail
(missing/extra question key) rendering the safe invalid state — the baseline row is
therefore an invalid-state measurement, not a true outcome. The Phase 06 final set uses
the real stop outcome `#/.../diagnose/y` and this is disclosed in
`performance-remediation.md`.

Baseline home diagnostics: main-thread work 9.2 s (script evaluation 3,096 ms, style &
layout 1,759 ms, other 3,763 ms); bootup 3.1 s; 11 long tasks; CLS 0; unused JS ~37 KiB;
unused CSS ~23 KiB; total 154 KiB single document. The scene (`scene.js`/`gl-core.js`)
initialised at boot on the home route and ran under software rendering in headless Chrome.

## 4. Screenshot inspection

- Latest Phase 05 screenshots (`docs/phase-05/evidence/problem-390.png`,
  `guide-step1-390.png`, `guide-step6-390.png`, `diagnostic-stop-390-final.png`) were
  opened and inspected in this session: pending-verification banners, hierarchy, safety
  text and stop outcome render as reported (no new visual regression seen).
- Fresh Phase 06 baseline-equivalent evidence was later captured on the final build in
  `docs/phase-06/evidence/screenshots/` (see release-readiness report).

## 5. Unresolved Phase 05 conditions carried into Phase 06

From `docs/council/phase-05-quality-safety-verdict.md` (PASS WITH CONDITIONS):

1. P5-05 — human V-1/S-2 guide sign-off and diagnostic-flow sign-off NOT PERFORMED;
   owner name unconfirmed; both remain `PENDING_VERIFICATION`.
2. P5-06 — Lighthouse performance 69/68 vs ≥90 requirement (owner decision required).
3. P5-07/P5-11 — physical Android/iOS, physical GPU pixels/orientation/FPS, TalkBack,
   NVDA, VoiceOver, real browser 200%/400% zoom, real Windows High Contrast NOT RUN.
4. P5-08 — standalone axe-core NOT RUN.
5. P5-09 — 32 of 33 problems have no guide or diagnostic flow.
6. P5-12 — Embarko multi-part upload path untested (Phase 07 deployment work).
7. Security/privacy: PASS; no finding.

## 6. Phase 06 work derived from this baseline

- Safe performance work on the real bottleneck (initial WebGL scene work at boot) plus
  dead production code removal to recover byte headroom.
- Standalone axe-core audit; inability to run physical/AT checks recorded honestly.
- Human-verification readiness packet/status (no fabricated sign-off).
- Content prioritisation for the 32 uncovered problems (no new unverified content).
- Embarko official-docs research and Phase 07 deployment runbook (no deploy call made).
- Competition preparation materials, local release-candidate package, independent Council.
