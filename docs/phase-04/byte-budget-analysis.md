# REPAIRIQ Phase 04 Preflight — Byte-Budget Analysis

Date: 2026-12-23
Status: preflight evidence only; no Phase 04 product code was added to the repository.
All measurements are exact `dist/index.html` byte sizes from `npm run build` in this session.

## 1. Baseline

| Item | Value | Evidence |
|---|---|---|
| Production build | `153,255` bytes, one file `dist/index.html` | `logs/baseline-build.log` |
| Hard project gate | `153,600` bytes (`150 * 1024`) | `scripts/inline-build.mjs` |
| Headroom under hard gate | `345` bytes | measurement |
| Preferred single-call Embarko threshold | `150,000` bytes | `docs/phase-03/byte-scope-decision.md` |
| Over preferred threshold | `3,255` bytes | measurement |
| Dependencies | `vite@7.3.8` only | `logs/baseline-deps.log` |
| Source / asset state | no image/photo assets, no remote fonts/CDNs, not a git repo | source inspection |
| CSS bytes inside `dist/index.html` | `50,086` | extraction from built file |
| JS bytes inside `dist/index.html` | `86,556` | extraction from built file |
| Remaining inline markup bytes | `16,613` | `153,255 - 50,086 - 86,556` |
| Vite pre-inline chunks | HTML 22.80 kB, CSS 50.09 kB, JS 86.25 kB | `logs/baseline-build.log` |

## 2. Source and bundle audit

An isolated `preserveModules` analysis build (NOT the production single-file build) ranked the transformed
minified modules. It is diagnostic evidence of where size lives, not a second shipping build.

| JS module | Analysis bytes | Note |
|---|---:|---|
| `src/lib/scene.js` | 14,294 | WebGL hero/exploded scenes; user-visible feature, not removable for Phase 04 |
| `src/lib/ui.js` | 9,498 | search shell/tabs/grid + unreachable device-dialog code |
| `src/data/guides.js` | 9,401 | one PENDING_VERIFICATION guide + safety/source text; preserve |
| `src/lib/router.js` | 9,328 (prototype); 9,333 baseline | hash routes; source bytes included in probe |
| `src/data/catalog.js` | 6,787 | 9 devices / 33 problems + search aliases; preserve |
| `src/lib/guide.js` | 6,187 | guide renderer; preserve |
| `src/lib/gl-core.js` | 5,903 | WebGL micro-engine; preserve |
| `src/lib/illustrations.js` | 4,446 | inline SVG step diagrams; preserve |
| `src/lib/diagnostic.js` | 4,295 | Phase 03 diagnostic renderer |
| `src/lib/search-ui.js` | 4,205 | search combobox |
| `src/lib/search.js` | 3,740 | search logic |
| `src/data/diagnostics.js` | 3,421 | one PENDING_VERIFICATION flow |
| `src/lib/motion.js` | 3,398 | reveal/scroll/scene lifecycle |
| `src/lib/diagnostic-engine.js` | 2,021 | pure engine; validator tree-shaken |
| Other JS | < 1,200 each | main, status, routes, interactions |

Largest CSS modules in the same analysis build: `guide.css` 9,717 B, `components.css` 6,756 B,
`tokens.css` 6,393 B, `layout.css` 5,928 B, `cards.css` 5,203 B, `scene.css` 4,851 B,
`interactions.css` 3,516 B, `base.css` 3,503 B, `hero.css` 2,062 B, `exploded.css` 1,269 B,
`motion.css` 988 B.

Audit findings:

- **Dead device-dialog path:** `index.html` contains a `<dialog>` and `ui.js` contains open/close/fallback
  handlers plus `cards.css` dialog styles. `rg` found no in-app producer of the synthetic
  `repairiq:open-dialog` event; device cards navigate directly. `scripts/phase02-journey-test.py` dispatches
  that event itself in five checks (`p2-dialog-native-open`, `native-escape-focus-return`,
  `native-backdrop-close`, `fallback-open`, `fallback-escape-focus-return`). The path is not reachable
  by a user but is tested as an internal API.
- **Validator tree-shaking works:** `duplicate-flow-id`, `invalid-guide-reference` and
  `validateDiagnostics` are absent from `dist/index.html`; only engine-side `missing-outcome` remains.
- **No accidental production network/storage code:** source scan found only the existing theme
  `localStorage` preference; no `fetch`, XHR, WebSocket, `sendBeacon`, IndexedDB or image cache. No
  `innerHTML`/`eval` in application source.
- **No unused image/font/CDN assets:** no non-doc raster/SVG assets; system fonts; only external URL
  strings in the build are the SVG namespace and the Apple Support source link.
- **CSS class audit:** static class-selector scan found only dynamic false positives (`sev-*`, `diag-*`);
  no wholesale dead stylesheet. After dialog removal, two CSS custom properties have no remaining consumer:
  `--color-success` and `--color-scrim`. `--color-accent` is still read by `scene.js`; keep it.
- **Tiny dead items not worth churn:** `cleanups` in `main.js` is retained for a future teardown caller;
  removing it would save well under 100 B and was not pursued.
- **No separate optional-route exclusion win without a build change:** Vite inlines all modules into one
  file; dynamic import still costs bytes in that file. Excluding code from the initial route's execution
  path does not reduce the single-file byte gate unless a lazy-loading/compression pipeline is introduced.

## 3. Actual size experiments (isolated temp copies)

All experiments copied `src/`, `scripts/`, `index.html`, `package.json`, `package-lock.json` and
`vite.config.js` to separate temp folders with the existing `node_modules` junctioned. The real
application was not edited. The prototype used only the existing architecture and no new dependency.

| ID | Exact change evaluated | Before | After | Saved (+) / cost (-) | Functionality / regressions | Recommendation |
|---|---|---:|---:|---:|---|---|
| E0 | None; frozen baseline | — | 153,255 | — | Baseline suites: 12/12, 24/24, 87/0, 90/0, 86/0, evidence 12, GL 4 | Reference |
| E1 | Remove unreachable device `<dialog>` markup, dialog JS handlers/cache fields/`initDialog` call, and dialog CSS; keep device-card navigation handler | 153,255 | 149,003 | **+4,252** | Source-preserved user routes; the five Phase 02 synthetic dialog checks fail because their element/API is gone; E1 alone was not browser-tested, only the E4 combination was; owner authorization required | Conditional, not unilateral |
| E2 | Add slim Phase 04 photo prototype only (picker, blob-URL preview, remove, 3-format/8 MB/16 MP checks, observation buttons mapped to existing outcomes, `/photo` route, unsupported canonicalization, ~6 KB source) | 153,255 | 158,046 | **-4,791** | Prototype passes 24/24 strengthened smoke checks in E4 (not a11y/fixture proof); alone it exceeds the hard gate by 4,446 B | Not viable alone |
| E3 | Build-pipeline experiment: gzip the bundled module JS and inject it via `DecompressionStream` + base64; CSS left inline | 153,255 | 104,528 | **+48,727** raw | Phase 03 functional checks passed, but `p3-console-and-network-errors` failed with one uncaught promise exception; a follow-up run hung/timed out and was abandoned. On the wire the packed file is 43,158 B gzip / 40,186 B brotli vs baseline 41,628 / 36,268 (larger due to base64). Runtime injection / CSP / browser-support risk is unproven | **Not recommended** without a separate build-pipeline design and clean test pass |
| E4 | E1 + E2 + remove unused `--color-success`/`--color-scrim` declarations + HTML5 optional end-tag compaction for `li`/`p` only outside style/script + clean removal of leftover dialog references | 153,255 | **153,358** | Net **-103** vs baseline; feature cost recovered by 4,688 of non-feature bytes | `phase03-unit` 24/24 and `phase02-unit` 12/12 logs stored; Phase 03 journey 87 PASS/0 FAIL incl. console/network PASS; strengthened prototype smoke 24/0 (not a11y/fixture proof); Phase 02 journey ran **36 PASS**, then aborted at the first removed-dialog check; remaining 54 checks were NOT RUN. No visual evidence / no visual redesign | Only evidence path under gate; 242 B headroom, not comfortable |

### E4 component arithmetic

- E4 total: `153,358` bytes; hard-gate headroom: `153,600 - 153,358 = 242` bytes.
- Still over the preferred 150,000 B single-call threshold by `3,358` bytes.
- Relative to E1 (`149,003`), adding the prototype (`4,791`) and additional cleanup gives
  `153,358`; so the non-dialog recovery in E4 is `436` bytes total. In the near-complete build, optional
  end-tag compaction alone measured 230 B; the remainder is the two dead tokens plus removal of leftover
  dead references. Do not rely on this as a reusable second large saving.

### Target assessment

| Target | Requirement | Result with safe source changes |
|---|---|---|
| Target A — preferred | `<= 150,000` B final | **NOT achievable** with the tested safe changes. E4 is 3,358 B over. Packing (E3) is unvalidated and rejected for now. Reaching A needs an approved build-pipeline design, further scope reduction, or an explicit threshold decision (none authorized). |
| Target B — hard gate | `<= 153,600` B final | **Technically achievable at 153,358 B** only with E4: remove unreachable dialog + its tests, two unused tokens, optional-tag compaction, and the ~4.8 KB slim feature. Requires product-owner authorization; only 242 B margin; likely too small for final accessibility/error polish. |

## 4. Estimated final feature budget

- Measured **prototype** production delta: **+4,791 B** (E2, same code in E4).
- This includes route parsing/branch, problem-page action link, unsupported-problem canonicalization note,
  renderer/cleanup logic, copy, and CSS. Detailed per-file attribution was not isolated; tests/scripts do
  not enter the build.
- A production-hardened implementation (explicit error alert semantics, focus/announcement polish,
  data-validation guard/tests if bundled, content honesty labels, any guide-page entry) should be budgeted
  at **4.8–5.5 KB**, i.e. at or above the prototype. E4 has only 242 B free; thus E4 cannot absorb normal
  final-implementation growth. This is a key reason the preflight recommendation is NO-GO under current
  constraints rather than a false GO based on prototype bytes alone.
- Budget arithmetic: pre-prototype E4 base is `153,358 - 4,791 = 148,567` B, so the hard-gate budget
  before adding the feature is `153,600 - 148,567 = 5,033` B. The prototype consumes 4,791 B, leaving
  **242 B**. Reaching 150,000 B would require a feature cost of at most 1,433 B after the same cleanup;
  the prototype is 3,358 B over that target.
- The strengthened prototype smoke (24/24) covers local selection, rejection, preview, two observation
  paths, Remove, route leave, no photo storage, request allowlist and zero fetch/XHR/beacon/WebSocket hooks.
  It still does **not** cover accessibility/focus/overflow/forced-colors, JPEG/WebP/>16 MP/boundary
  fixtures, MIME spoofing, EXIF, or capability/cleanup defects identified by Council; it is feasibility
  evidence only, not a release test.
- Exploratory single-build probe (not browser-tested, not adopted): removing observation logic from the
  same separate-route prototype produced **152,269 B** (about +3,702 B over the 148,567 B E4 base; 1,331 B
  under the hard gate, still 2,269 B over Target A). It is a standalone viewer, not the roadmap's
  "alongside steps" reference, so it does not justify a scope change by itself.
- Minimum safe change to create real margin: authorize byte recovery beyond E4 (for example a separately
  designed and tested build-pipeline compression/CSS-optimization spike), or approve a documented scope
  reduction. No threshold is changed by this preflight.
- Reproducibility: the E4 combo prototype files, diffs and README are preserved in
  `docs/phase-04/experiments/e4-combo/`; logs are in `docs/phase-04/logs/`. Temp folders remain
  disposable; the repo copy is the durable evidence.

## 5. Embarko deployment implications

- Baseline 153,255 B already exceeds 150,000 B, so Phase 03's recorded decision
  (`docs/phase-03/byte-scope-decision.md`) already requires the multi-part
  `start_upload` / `add_upload_files` / `deploy_upload` path in Phase 06; that path remains untested.
- E4 at 153,358 B also exceeds 150,000 B and does **not** restore single-call `deploy_app`. Target B still
  requires the untested multi-part route. Target A would restore single-call convenience but was not achieved.
- Multi-part deployment does not change the 153,600 B hard project gate. No deployment was attempted.
