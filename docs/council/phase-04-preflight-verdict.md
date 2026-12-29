# REPAIRIQ Product Phase 04 — Photo Assistance Preflight: Independent Council Verdict

Date: 2026-12-24 (preflight evidence dated 2026-12-23; Council review completed after server restarts)
Scope: pre-implementation feasibility assessment only. No Phase 04 feature was implemented.
Project: `C:\Users\Nagendra\Desktop\RepairIQ`
Maestro session: `2026-12-23-repairiq-phase-04-preflight`

## Final verdict

**NO-GO for implementation under the current frozen constraints.**

All eight reviewers supported NO-GO for implementation under current constraints: seven returned NO-GO
and the privacy/security dimension returned GO WITH CONDITIONS for privacy/security while still returning
NO-GO overall on the byte gate. The Council did not approve implementation merely because local-only photo
support sounds useful. The recommended product-owner action is **Option A — defer Phase 04**; if photo
support is still wanted, authorize a new narrower preflight for the roadmap-faithful plain local reference
plus a funded byte-recovery spike (Option B).

## Method

Eight independent read-only subagents reviewed the actual project, docs, logs, build output and isolated
prototype copies (in `%TEMP%/repairiq-phase04-*`), with no access to a desired answer beyond project files.
They covered the eight requested dimensions separately; each returned a preflight verdict and evidence.
Reviewers did not edit project files, deploy, or run writing builds in the real project. Headless/source
review only; no reviewer ran a physical device or screen reader. Full reviewer sessions:

| # | Dimension | Reviewer session | Dimension verdict |
|---|---|---|---|
| 1 | Product scope and user value | `ses_d5bef95a7ffeHfrwbjM02DMTU9` | NO-GO; recommends defer |
| 2 | Technical architecture | `ses_d5bef95a6ffeJR9EPETlDD4BcC` | NO-GO |
| 3 | Privacy and security | `ses_d5bef95a1ffdYfeDVRL7X71BjV` | GO WITH CONDITIONS (dimension); overall NO-GO on bytes |
| 4 | Repair safety and content integrity | `ses_d5bef95a0ffeJghqqkYOZ6SA7l` | NO-GO |
| 5 | Accessibility and mobile usability | `ses_d5bef959fffeyk8bxpf2Afx7Ad` | NO-GO |
| 6 | Performance and bundle-size feasibility | `ses_d5bef9379ffeKtUbcUhCeX41de` | NO-GO |
| 7 | Maintainability, testability and evidence | `ses_d5bef935effez04GDIKidQnhi0` | NO-GO |
| 8 | Competition and deployment readiness + design fit | `ses_d5bef65ddfferjJCoGLLpKgiQc` | NO-GO; recommends defer |

## Council consensus

1. **Byte gate is decisive.** Baseline 153,255 B leaves 345 B under the unchanged 153,600 B hard gate. The
   slim observation prototype measured +4,791 B (158,046 B alone). The only tested fit, E4, is 153,358 B
   (242 B headroom) after deleting the unreachable device-dialog UI/API, five synthetic Phase 02 dialog
   checks, two unused tokens, and micro-compacting optional end tags. That is not enough margin for an
   accessible production implementation; Target A (≤150,000 B) is still 3,358 B away.
2. **Packed-JS (E3) is rejected, not a saving in practice.** Raw file size 104,528 B looked smaller, but
   base64 defeats HTTP compression: packed output is 43,158 B gzip / 40,186 B brotli vs baseline
   41,628 / 36,268 B. The async injection can race `document.body`; Phase 03's console check failed with an
   uncaught promise exception and a follow-up run hung. Do not count the raw saving.
3. **Observation workflow duplicates the existing diagnostic flow and is not justified.** The four choices
   restate charging diagnostic questions/outcomes (`stop`, `damaged`, `port`) and the unanalysed photo adds
   no detected information. "None visible / not sure" lands on the same diagnostic entry already available
   from the problem page. Only one of 33 problems has content. This is a scope expansion beyond the roadmap's
   "optional local photo as a visual reference alongside steps" and competes with open V-1/S-2 sign-off and
   Phase 06 readiness.
4. **The prototype is not production-ready.** Council found: safety choices and the guided-questions
   fallback hidden until decode, so a hazard user with a rejected file sees no stop advice on that page;
   route-leave cleanup revokes the URL but leaves a revoked `src` and hidden result DOM; skip-link/
   `aria-labelledby` points at `problem-heading`, not the photo heading; support is inferred from "has a
   flow", not an explicit capability; errors use polite status without input association; result heading
   lacks body/context association; hazard label omits smoke/sparks/smell; forced-colors picker and short
   landscape are unaddressed; no prototype screenshots exist.
5. **Evidence gaps:** E4's Phase 02 journey ran 36 checks and aborted at the first removed-dialog check;
   54 checks (overflow, touch, reduced motion, forced colors, headings, final console/network) were not run.
   The count is **five** checks, not six (`p2-dialog-native-open`, `native-escape-focus-return`,
   `native-backdrop-close`, `fallback-open`, `fallback-escape-focus-return`). Strengthened prototype smoke is
   24/24 but still lacks a11y/fixture coverage. Experiments lived in volatile temp folders with no repo
   patch; no visual evidence.
6. **What is sound:** local-only model; native picker/preview/remove; blob URL; no FileReader/canvas/storage;
   no answer injection; stop outcomes have no guide link; uncertain links to the bare diagnostic entry;
   source/verification honesty; no new dependency; hard gate unchanged; multi-part deploy implications stated.

## Findings and dispositions

### Blockers / Critical

| ID | Finding | Disposition in preflight artifacts |
|---|---|---|
| C1 | Product-value blocker: observation workflow duplicates existing diagnostic questions/outcomes; photo adds no detected information; only one supported problem; scope exceeds roadmap promise. | **Accepted.** Report §2/§4/§16–17 revised: workflow evaluated and rejected for now; defer recommended; future Option B is roadmap-faithful plain reference only. |
| C2 | No defensible byte budget: 4,791 B prototype vs 345 B headroom; E4 leaves 242 B after deleting tested code; Target A unreachable; packed-JS unvalidated. | **Accepted.** Report and byte analysis keep NO-GO; corrected pre-feature E4 budget to 5,033 B; added E3 on-wire evidence; added preview-only probe (152,269 B) without adopting it. |
| C3 | Safety guidance gated behind successful decode (rejected/oversized/corrupt photo hides hazard advice and diagnostic entry). | **Accepted as required fix if revisited.** Privacy/safety design and report §4/§8/acceptance require always-visible hazard stop + guided-questions fallback; prototype not promotable unchanged. |
| C4 | E4 incomplete regression: 36 passes then abort, 54 checks unrun; five dialog checks, not six; combo unit logs not initially stored. | **Accepted.** Counts corrected throughout; combo unit logs saved; acceptance AC-40 requires 5-check approval and full 90-check green rerun; report lists as blocker. |

### Major

| ID | Finding | Disposition |
|---|---|---|
| M1 | Prototype route-leave cleanup revokes URL only; src/hidden DOM not cleared; no pagehide decision. | Accepted; design §2.6/threat table/report §5 require dispose+DOM-clear; acceptance AC-36; prototype defect recorded. |
| M2 | Photo support inferred from flow presence; future flows would inherit iPhone-charging observations. | Accepted; report §5 and AC-35 require explicit capability gate. |
| M3 | Skip-link/`#problem-view` `aria-labelledby` contract broken on `/photo`; wrong heading target. | Accepted; report §5 and AC-22 require preserving/updating shell heading contract. |
| M4 | Error/status semantics don't match diagnostic convention; repeated errors may not announce; result focus lacks context; label omits hazards; forced-colors/short-landscape issues; no a11y assertions. | Accepted; privacy/safety §6, acceptance AC-22–26/AC-38, report §4 require fixes and real tests. |
| M5 | Same-origin requests could pass old network smoke; storage/filename checks narrow; no positive control/hooks. | **Partially remediated in preflight tool:** request allowlist now allows only initial GET + local blob GETs; hooks fetch/XHR/sendBeacon/WebSocket/EventSource; no-storage-while-loaded check; smoke now 24/24. Positive-control canary, JPEG/WebP/>16MP/boundary/MIME/EXIF fixtures and DOM-clear assertions remain required (AC-13/AC-36/AC-37). |
| M6 | Experiments not reproducible from repo; broken log; bad link; no visual evidence. | Partially remediated: broken log removed, experiment evidence folder added, logs corrected, Council link now exists. Visual evidence absent (not claimed); future experiments must be repo-reproducible. |
| M7 | Wrong priority before Dec 31: V-1/S-2, diagnostic sign-off, 32 content gaps, AT/device checks, multi-part deploy untested. | Accepted; final recommendation is defer (Option A) and prioritize those gates; no implementation authorization. |
| M8 | Design fit asserted without screenshots; observations use second control idiom; third button row may crowd Phase 03 guidance card. | Accepted as evidence gap; report no longer claims proven design fit; Option B requires new preflight/screenshots; prototype rejected. |

### Minor / notes accepted

- Optional-tag `li`/`p` compaction and token prune are valid but require full regression; no further large
  safe source saving found. `--color-accent` retained for `scene.js`.
- Prototype uneven uncertain-outcome copy, unsupported "yet" wording, and missing explicit "photo cannot
  establish safe" sentence are recorded for any future copy.
- E3 packed file is larger on the wire; do not count raw saving.
- Baseline 153,255 B and all baseline suites remain verified; no product source was changed by preflight.

## Council's recommended next action

**Do this first:** the product owner records **Option A — defer Phase 04**, keeps Phase 04 NOT STARTED and
the frozen 153,255 B build untouched, and prioritizes the open human content/quality conditions and a
Phase 06 multi-part upload dry run. If photo support is still wanted, the owner must authorize **Option B**
(new narrower preflight for roadmap-faithful plain inline local reference + tested byte-recovery spike);
do not implement the observation workflow or remove the five dead-dialog checks under the present scope.

## Verification status of this verdict

- Source/build/doc/log inspection completed by all eight reviewers; lead verified reviewer-cited numbers
  where used in the report (five dialog checks, 36-pass/54-unrun Phase 02 combo run, 5,033 B pre-feature
  E4 budget, E3 wire sizes, 24-check strengthened smoke).
- Not run: real browsers/devices, screen readers, Lighthouse/axe, physical GPU, HEVC/EXIF fixtures, or a
  re-implementation. All such items remain NOT RUN/conditions.
- Preflight artifacts were revised after findings (byte analysis, report, privacy/safety design, acceptance
  criteria, Phases planning note, experiment evidence, smoke tool). No product source, dependency, threshold
  or deployment was changed. This verdict is **NO-GO**; it is not an implementation approval.

## Addendum — evidence recheck (2026-12-24)

The maintainability/evidence reviewer rechecked the corrected preflight artifacts read-only:
**PASS WITH CONDITIONS (evidence consistency); NO-GO supported.** Confirmed: five `p2-dialog-*` checks;
5,033 B pre-feature E4 budget and 242 B remaining; combo unit logs 12/12 and 24/24; E4 Phase 02 journey
36 PASS then abort / 54 NOT RUN; strengthened smoke 24/0 with request allowlist/hooks/while-loaded storage;
experiment evidence folder and Council verdict exist; broken log removed. Remaining minor conditions
(not factual overclaims): token removals are prose-only in the experiment README (clarified there), smoke
does not assert URL identity/error-path/replace/JPEG/WebP/>16 MP fixtures, and reproduction is manual diff
application rather than a single script. These are accepted as preflight-evidence limitations, not
implementation approval. Final verdict remains **NO-GO**.
