# REPAIRIQ Product Phase 03 — Test and Evidence Report

Date: 2026-12-23
Scope: Interactive Diagnostic Paths in `C:\Users\Nagendra\Desktop\RepairIQ`.
All commands were run from the project root on Windows with Node/Python/headless Chrome.
Headless CDP and software-GL evidence is not physical-device, screen-reader, or human proof.

## 1. Baseline (before Phase 03 edits)

| Check | Command | Exit | Result / log |
|---|---|---|---|
| Production build | `npm run build` | 0 | 148,932 B single `dist/index.html` — `docs/phase-03/baseline-build.log` |
| Unit tests | `node scripts/phase02-unit-test.mjs` | 0 | 12/12 PASS — `docs/phase-03/baseline-unit.log` |
| Phase 02 journey | `python -I -u scripts/phase02-journey-test.py` | 0 | 90 PASS / 0 FAIL — `docs/phase-03/baseline-journey.log` |
| Legacy harness | `python -I scripts/cdp-journey-test.py` | 0 | 86 PASS / 0 FAIL, `phase9-failures: 0 []` — `docs/phase-03/baseline-legacy.log` |
| Evidence check | `python -I scripts/cdp-evidence-check.py` | 0 | `evidence-failures: 0 []`, `unresolved: 0 []` — `docs/phase-03/baseline-evidence.log` |
| GL readback | `python -I scripts/gl-readback-check.py` | 0 | `gl-readback-failures: 0 []`, `orientation: UNPROVEN` — `docs/phase-03/baseline-gl.log` |

Repository status at baseline: not a git repository (no `.git`); no commit/deploy performed.

## 2. Final commands and results (frozen final build 153,255 B)

| Check | Command | Exit | Result / log |
|---|---|---|---|
| Production build | `npm run build` | 0 | **153,255 B** single `dist/index.html`; only `index.html` in `dist/`; project gate 153,600 B PASS (345 B headroom); preferred single-call 150,000 B exceeded by 3,255 B — `docs/phase-03/build.log` |
| Phase 02 unit tests | `node scripts/phase02-unit-test.mjs` | 0 | **12/12 PASS** — `docs/phase-03/phase02-unit-regression.log` |
| Phase 03 unit tests | `node scripts/phase03-unit-test.mjs` | 0 | **24/24 PASS** — `docs/phase-03/unit.log` |
| Phase 03 journey/a11y/responsive | `python -I -u scripts/phase03-journey-test.py` | 0 | **87 PASS / 0 FAIL**, console/network PASS `[]` — `docs/phase-03/phase03-journey.log` |
| Phase 02 journey regression | `python -I -u scripts/phase02-journey-test.py` | 0 | **90 PASS / 0 FAIL**, console/network PASS `[]` — `docs/phase-03/phase02-journey-regression.log` |
| Legacy harness regression | `python -I scripts/cdp-journey-test.py` | 0 | **86 PASS / 0 FAIL**, `phase9-failures: 0 []`, console/network PASS `[]` — `docs/phase-03/legacy-regression.log` |
| Evidence check regression | `python -I scripts/cdp-evidence-check.py` | 0 | `evidence-failures: 0 []`, `unresolved: 0 []` (headless software GL) — `docs/phase-03/cdp-evidence-check.log` |
| GL readback regression | `python -I scripts/gl-readback-check.py` | 0 | `gl-readback-failures: 0 []`, `orientation: UNPROVEN` (SwiftShader software GL) — `docs/phase-03/gl-readback.log` |

### Phase 02 journey test change (explicit, Council-scrutinized)

`scripts/phase02-journey-test.py` previously asserted the preferred 150,000 B
single-call Embarko threshold as a hard pass/fail check (`p2-build-preferred-deploy-threshold`).
Because Phase 03 output is 153,255 B and the official Embarko connector documentation
(https://embarko.ai/docs/connectors.md, retrieved 2026-12-23) supports apps over
150 KB total through `start_upload` + `add_upload_files` + `deploy_upload`, that
check was replaced with `p2-build-transport-path`:
- if size ≤ 150,000 B it passes as single-call `deploy_app`;
- if size > 150,000 B it passes **only** if size ≤ 153,600 B **and**
  `docs/phase-03/byte-scope-decision.md` exists and records the multi-part path and
  the 153,600 B gate.

The hard gate assertion `p2-build-single-file-size` (≤153,600 B) is unchanged. This
is an explicit, documented supersession of Phase 02 Council finding C-02-15's
single-call assumption for Phase 03, not a silent relaxation; the decision is in
`docs/phase-03/byte-scope-decision.md` and Rules/Memory/README were synced. No other
Phase 02 test or assertion was weakened or removed.

## 3. What the automated tests cover

### Unit tests (`scripts/phase03-unit-test.mjs`, 24 checks)
- Shipped-flow integrity (1 flow only, 6 questions, 8 outcomes, pending status, source).
- Shipped graph validation passes with catalog + guide context.
- Question-to-question progression; all **22** terminal paths terminate in a valid
  outcome (exact count asserted); all 8 outcomes reachable and tested; different
  answer sequences produce different outcomes/kinds.
- Backtracking, changed answers, restart clearing answers, unknown/invalid answers,
  extra answer after outcome, malformed flow/trail, runtime loop guard.
- Validator negative cases for missing/duplicate question, flow and answer IDs;
  invalid answer IDs; missing/invalid answer targets; missing outcome definitions;
  unreachable questions/outcomes; invalid device/problem associations; invalid guide
  references; cycles; missing answers; malformed root; invalid outcome kind/copy;
  prototype-chain targets (`o:constructor` rejected); maxQuestions cycle guard.
- Data pins: stop conditions on questions `o`/`p`/`f` reuse the expected guide
  `stopIf` strings; guide-derived help/note strings are defined; outcome guide flags
  (limited/check/service link the guide; stop/damaged/port/p80/ok do not); outcome
  copy contains no `undefined`.
- Honest status wording and verification-register/content-record guard (no VERIFIED
  without named reviewer/date).

### Browser journey / a11y / responsive (`scripts/phase03-journey-test.py`, 87 checks)
- Search/device/problem journey: problem page has one guidance card containing both
  `Open step-by-step guide` (primary, existing Phase 02 order) and `Start
  troubleshooting` plus `Guided questions: Pending human verification`; no duplicate
  second card.
- Question 1 semantics/hierarchy/fieldset/legend/radio labels/live region persistent
  node/aria-atomic; form requires an answer (role=alert, aria-describedby on fieldset,
  focus first radio); focus moves to question heading on every diagnostic route
  including initial; progress text; live region text updates asynchronously without
  node replacement.
- Question progression; visible stop notes on Q4 (hot/burning outlet), Q5 (deep
  debris/bent/wet port) and Q6 (hot during wait; buttons damaged answer).
- Branch outcomes: info (`p80`, no guide link, no chip), stop, damaged, port stop
  ("may need service"), limited, safe-check, service, resolved (text kind labels, no
  guide link for stop/resolved), guide link only for limited/check/service; outcome
  body tied via `aria-describedby`; guide outcome opens the 6-step pending guide and
  browser back returns to the outcome.
- Backtracking button, changed answers, review "Change answer N: question" reopening
  earlier question, restart from outcome and question nav, browser back/forward,
  refresh keeping state.
- Invalid answer trail safe state (no arbitrary outcome), answer-after-outcome
  invalid, unsupported flow canonicalizes to honest problem page with one-line "No
  guided diagnostic questions yet." note, invalid problem/device 404, direct deep
  link to outcome.
- Keyboard-only: focus indicator (2px solid outline), ArrowDown selection, Tab to
  Continue, Enter submit; focus moves to new heading.
- Reduced motion, forced-colors borders, mobile touch targets (options/actions/Change
  links ≥44px), landscape 844×390 (question heading and first option top at 369px <
  390; option width within viewport).
- Overflow sweep over 7 routes × 6 viewports (320×700, 390×844, 844×390, 768×1024,
  1024×900, 1440×1000).
- Privacy: localStorage/sessionStorage empty after flow; no external network requests.
- Console/network error events must be empty.

## 4. Fresh visual evidence (`docs/phase-03/evidence/`, 20 PNGs)

Captured from the final 153,255 B build via the journey script, then inspected via
the image-read tool in this session:

- `problem-diagnostic-entry-390x844.png` — guide card with both primary guide and
  secondary Start troubleshooting actions + pending guided-questions chip in first viewport.
- `diag-question-1-390x844.png`, `diag-question-3-390x844.png`,
  `diag-question-5-390x844.png` (visible port stop note), `diag-question-6-390x844.png`
  (visible heat stop note and button answer).
- `diag-question-320x700.png`, `diag-question-768x1024.png`,
  `diag-question-1024x900.png`, `diag-question-landscape-844x390.png` (question and
  first option visible at top of short landscape viewport).
- `diag-question-light-390x844.png`, `diag-outcome-check-light-1024x900.png`.
- `diag-outcome-info-390x844.png`, `diag-outcome-info-1024x900.png`,
  `diag-outcome-stop-390x844.png`, `diag-outcome-check-390x844.png`,
  `diag-outcome-resolved-390x844.png` (green success treatment), `diag-outcome-limited-390x844.png`,
  `diag-outcome-service-390x844.png`.
- `diag-invalid-390x844.png`, `problem-no-diagnostic-390x844.png`.

Visual observations: Industrial Editorial tokens/typography preserved; status banner,
source brief (below the action/outcome panel to bring the question into the first
viewport), question/options and outcomes clear; dark/light themes readable; stop,
service and resolved outcomes visually distinguished with text kind labels (not
colour alone); short landscape first viewport now shows the question and first option.
No clipping or horizontal overflow observed at inspected sizes. Remaining visual
notes: pending-status banner is still prominent on phones; desktop option rail spans
the panel width (no max-width cap, deliberate byte trade-off); Back/Change reopen the
question with no radio pre-selected (prior answer remains visible in the review list).

## 5. NOT RUN — never claim as passed

- Physical Android/low-end device testing, TalkBack, NVDA, VoiceOver.
- Real Windows High Contrast (CDP forced-colors emulation only).
- 200%/400% zoom, 360/430 widths (320/390/844/768/1024/1440 tested headlessly).
- Lighthouse, axe-core (not installed; Vite-only policy).
- Physical-GPU pixels/orientation, physical-GPU context loss/restoration, GPU FPS.
- Human content verification V-1 / S-2 and diagnostic-flow human sign-off.
- Embarko multi-part deployment path (Phase 06; not yet exercised).
- Independent human visual/design QA (implementer screenshot inspection plus the
  independent Council review recorded separately).
