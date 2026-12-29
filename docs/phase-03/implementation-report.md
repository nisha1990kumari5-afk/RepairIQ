# REPAIRIQ Product Phase 03 — Interactive Diagnostic Paths: Implementation Report

Date: 2026-12-23
Maestro session: `2026-12-23-repairiq-phase-03-diagnostics`
Archived prior sessions preserved: `docs/maestro/state/archive/2026-12-21-repairiq-premium-redesign.md` (26 phases) and `2026-12-23-repairiq-phase-02-core-platform.md`.

## 1. Objective and approved scope

Implement the approved **Product Phase 03 — Interactive Diagnostic Paths** on top of
the completed Phase 02 Core Platform:

**Select device → Select problem → Start troubleshooting → Answer one question at a
time → Follow the appropriate branch → Receive a clear, safe next step** (with Back,
change-answer, Restart and return-to-problem control).

Constraints preserved: ₹0; no AI or image analysis/photo upload; no paid service,
backend, analytics, account or new runtime dependency; Vite + vanilla JS/HTML/CSS;
static single-file build; hash routing and browser history; Industrial Editorial
design; content honesty and safety rules; 153,600 B project build gate unchanged; no
deployment.

### Document conflict resolved

`Phases.md` previously carried only a one-line future note for Phase 03. The
2026-12-23 execution brief is the authorised current scope and exit gate; it is
consistent with `Rules.md`, `Architecture.md`, `Design.md` and Phase 02 conditions.
`Phases.md` Phase 03 was expanded to the approved scope/progress/exit gate. No Phase
02 decision, guide status or existing verification/source record was overwritten;
new diagnostic records were added alongside them. `Rules.md`/`Memory.md`/README
size wording was synced to the brief's clarification that 150,000 B is Embarko's
preferred single-call transport threshold, not a hard app limit.

## 2. Baseline state (before Phase 03 edits, 2026-12-23)

- Repository: not a git repository (no `.git`); no commit/deploy performed.
- `npm run build`: exit 0, `dist/index.html` = **148,932 B** (gate 153,600 B).
- `node scripts/phase02-unit-test.mjs`: exit 0, **12/12 PASS**.
- `python -I -u scripts/phase02-journey-test.py`: exit 0, **90 PASS / 0 FAIL**, console/network PASS.
- `python -I scripts/cdp-journey-test.py`: exit 0, legacy **86 PASS / 0 FAIL**, `phase9-failures: 0 []`.
- `python -I scripts/cdp-evidence-check.py`: exit 0, `evidence-failures: 0 []`, `unresolved: 0 []`.
- `python -I scripts/gl-readback-check.py`: exit 0, `gl-readback-failures: 0 []`, `orientation: UNPROVEN`.
- Logs: `docs/phase-03/baseline-{build,unit,journey,legacy,evidence,gl}.log`.
- Maestro: Phase 02 session archived intact; Phase 03 session created with 7 phases.

## 3. Files and modules changed

Created:
- `src/data/diagnostics.js` — one evidence-backed flow keyed by problem id; compact
  data schema; reuses existing pending-guide safety/help strings where the facts
  match; short REPAIRIQ-authored outcome summaries and stop notes.
- `src/lib/diagnostic-engine.js` — pure branching engine, `maxQuestions`, and full
  graph validator (validator tree-shaken from production bundle; enforced by unit tests).
- `src/lib/diagnostic.js` — diagnostic renderer + hash helper; persistent live-region
  announcer, native radio form, outcome/review rendering.
- `scripts/phase03-unit-test.mjs` — 24 engine/graph/content checks.
- `scripts/phase03-journey-test.py` — 87 browser journey/a11y/responsive/privacy
  checks plus 20 fresh screenshots.
- `docs/content/diagnostic-source-record.md`,
  `docs/content/diagnostic-verification-register.md` — PENDING_VERIFICATION traceability.
- `docs/phase-03/byte-scope-decision.md` — explicit byte/scope + Embarko transport
  decision for the 153,600 B gate and >150,000 B multi-part upload path.
- `docs/phase-02/evidence/PHASE-03-REGENERATION-NOTE.md`
  — annotates regenerated Phase 02 screenshots.
- `docs/phase-03/` — logs, 20 evidence screenshots, `test-report.md`,
  `implementation-report.md`, `council-findings-resolution.md`.
- `docs/council/phase-03-diagnostics-verdict.md` — independent Council record.

Modified:
- `src/lib/router.js` — `/diagnose[/<answerId>...]` route parsing/rendering into the
  shared `#problem-view/#problem-root` shell; unsupported-flow canonicalization;
  diagnostic focus/title handling; problem page keeps one guidance card with guide
  primary and secondary `Start troubleshooting` + pending chip; honest one-line
  unavailable note for problems without a flow; clears live region on leaving.
- `src/lib/status.js` — diagnostic status wording aliases (same honesty gate; only
  VERIFIED claims human approval).
- `src/styles/guide.css` — `.diag-*` styles (radio options, error, outcome stop/
  service/resolved tints, scroll-margin for progress visibility, short-height
  landscape compaction, forced-colors borders); reuses existing primitives.
- `src/styles/components.css`, `src/styles/layout.css`, `src/styles/tokens.css` —
  removed genuinely dead rules/tokens (unused button variants, disabled button rules
  with no producers, `guide-done-label`, `is-complete`, unused primitives/tokens).
- `scripts/inline-build.mjs` — HTML markup compaction outside `<style>`/`<script>`
  (comments, tag whitespace, simple attribute unquoting, HTML void-element slash,
  block-boundary whitespace), post-compaction local-reference assertion; hard
  153,600 B gate unchanged.
- `index.html` — persistent `#diag-live` status region in `#problem-view`; theme
  bootstrap script minified (same behaviour).
- `scripts/phase02-journey-test.py` — one assertion replaced by a transport-path
  check that requires the recorded byte/scope decision when >150,000 B (hard
  153,600 B gate assertion unchanged); see §11.
- Documentation: `Phases.md`, `Architecture.md` (§12), `Design.md` (§10), `Rules.md`
  (size rule sync), `Memory.md`, `AGENTS.md`, `README.md`, `docs/phase-03/*`.
- `docs/phase-02/evidence/` PNGs were regenerated by rerunning the existing Phase 02
  journey test on the new build; annotated in that directory.

## 4. Diagnostic architecture and data model

- Flow data (`src/data/diagnostics.js`): keyed by catalog problem id. Flow fields:
  `id`, `problemId`, `deviceId`, `status`, `title`, `source`, `entry`,
  `questions[{ id, text, help?, stop?, answers: [[answerId, label, 'q:<id>'|'o:<id>']] }]`,
  `outcomes{ id: { kind, title, body, guide? } }`. Outcome kinds: `stop`, `service`,
  `check`, `resolved`, `info`, `limited`. Answer IDs are restricted to `[A-Za-z0-9_-]+`.
  Questions `o`, `p`, `f` carry `stop` strings reused from the pending guide's
  `stopIf` entries and rendered expanded as a red-tinted "Stop if:" box on the
  question screen.
- Pure engine (`src/lib/diagnostic-engine.js`): `stepDiagnostic(flow, trail = [])`
  replays the URL answer trail from `flow.entry`; returns `{state:'question',...}`,
  `{state:'outcome',...}`, or `{state:'invalid', reason, trail}`. It fails closed on
  malformed flow/trail, unknown answer, answer after outcome, missing question/outcome,
  bad target, prototype-chain outcome keys and a repeated question (loop) — never
  silently picks an outcome. `maxQuestions(flow)` returns the longest path (cycle-safe
  → 0). `validateDiagnostics(flows, { devices, guides })` checks flow IDs/duplicates,
  status, question IDs/text/duplicates, answer arrays/IDs/duplicates/targets, outcome
  definitions/kinds, guide references, catalog device/problem association, bare entry
  ID, reachability (unreachable question/outcome), and cycles (DFS).
- State/routing: the answer trail is encoded in the hash path
  `#/devices/<cat>/<dev>/problems/<pid>/diagnose/<answerId>/...`; there is no
  localStorage/sessionStorage/session state (the trail is in browser history/URL,
  never sent or stored; no personal data). Back/forward, refresh, direct deep links
  and "Change answer" all replay the URL trail, so stale answers are impossible.
  Unsupported `/diagnose` URLs canonicalize to the problem page via
  `history.replaceState`; unknown device/problem IDs hit the existing 404 view; an
  invalid trail renders a safe "diagnostic link is not valid" panel with Restart and
  Back-to-problem actions.
- Renderer (`src/lib/diagnostic.js`): renders into the shared problem view using
  `textContent`/`createElement` only. Order is back link, h1 flow title, pending-status
  banner, panel, source brief, review list (source/summary placement keeps the
  question in the small landscape first viewport while keeping the status banner).
  One question at a time in a form with a `<fieldset aria-labelledby>` + sr-only
  legend + native radio labels; help text; stop note where present; visible progress
  text `Question X of up to N`; Continue/Back/Restart; review list with "Change"
  links (`aria-label="Change answer N: question"`). Outcomes reuse `.guide-outcome`
  with text kind label (`Stop`, `Service`, `Safe check`, `Resolved`, `Info`, `Limited`),
  tinted stop/service/resolved cards, `aria-describedby` linking heading to body, and
  an action row (guide link only where the outcome sets `guide: true`, Restart, Back
  to problem page). `#diag-live` is a persistent `role="status" aria-live="polite"
  aria-atomic="true"` node in `index.html`; `announce()` clears then sets its text
  asynchronously (timer cancelled on route leave / next update) so state changes are
  announced without recreating the region; focus moves to the state heading (initial
  and on state changes), with scroll only on subsequent same-route states.
- Problem page (`src/lib/router.js`): the existing guidance card keeps `Open
  step-by-step guide` as the first primary action; when a flow exists, a secondary
  `Start troubleshooting` link and `Guided questions: Pending human verification` chip
  sit in the same action row (visible in the first phone viewport). Problems without
  a flow get one plain sentence ("No guided diagnostic questions yet.") inside the
  existing panel — no duplicate card.

## 5. Implemented questions and outcome paths (1 flow)

Flow `diag-iphone13-charging` for Apple iPhone 13 / Charging port issue
(`p-iphone13-port`); status **PENDING_VERIFICATION**; entry `s`; 6 questions, 8
outcomes, **22 terminal paths**, maximum depth 6, no cycles:

| Question | Purpose | Answers → next |
|---|---|---|
| `s` | Safety screen: heat, swelling, smoke, sparks, burning smell, liquid in port | Yes / not sure safe → `stop`; No → `d` |
| `d` | Cable/adapter visible damage check | Yes → `damaged`; Not sure → `limited`; No → `w` |
| `w` | Charging symptom | Won't charge/turn on or slow/Not supported → `o`; stops at 80% → `p80`; charging normally now → `ok`; not sure/something else → `limited` |
| `o` | Firm connections, different outlet/computer USB port (stop note: hot/burning outlet, adapter or phone) | Charges/turns on → `ok`; still not charging normally → `p`; not yet/not sure → `check` |
| `p` | Port clear and cable seats fully (stop note: deep debris, bent/wet port, metal tool needed) | Yes → `f`; No (debris/bent/wet) or not sure → `port` |
| `f` | 30-minute charge, restart, another 30 minutes (stop note: phone/cable hot during wait; "Buttons damaged or stuck" is an answer) | Charges/turned on → `ok`; still not charging or buttons damaged/stuck → `service`; not yet/not sure → `check` |

Outcomes: `stop` (Stop - do not continue; short hazard/wet-port safety summary, no
guide link), `damaged` (Stop - damaged accessory, no guide link), `port` (Stop - port
may need service; uncertainty-safe wording, no guide link), `p80` (Charging stops at
80% — Apple expected-behaviour note, no guide link; primary action Restart), `ok`
(Charging normally again — explicitly not a confirmed diagnosis, no guide link),
`limited` (Not enough information, no diagnosis, guide link), `check` (Next safe
checks — follow untried guide steps + never insert tools/liquid, guide link),
`service` (Contact professional service — Apple's service guidance, guide link).

No flow exists for the other 32 listed problems (no approved source); their problem
pages show one honest unavailable sentence and no questions.

## 6. Evidence supporting the flow

- `docs/content/diagnostic-source-record.md` maps every question, answer branch,
  stop note and outcome to Apple Support 108805 ("If your iPhone or iPod touch won't
  charge", retrieved 2026-12-20; same primary source as the existing guide) and to the
  existing pending guide's REPAIRIQ safety notes (already listed in
  `docs/content/repair-source-record.md`, pending S-2 confirmation). Shared help/stop
  strings and the p80 note reuse `src/data/guides.js` verbatim; new short outcome
  summaries and stop notes are flagged for human confirmation.
- Pending-verifier flags added: (1) 80% wording nuance against live Apple guidance
  (Optimised Battery Charging vs warm-phone limit / cooler location); (2) "Not
  supported" branch gap (direct connection without adapters / latest iOS not in flow);
  (3) all new short outcome/stop wording; (4) diagnostic-context reuse of guide
  `stopIf` strings. None is claimed as independently validated.
- `docs/content/diagnostic-verification-register.md` records flow ID, source, safety
  classification, **PENDING_VERIFICATION**, owner **NAME CONFIRMATION REQUIRED**, date
  pending, and required human actions. No reviewer, date, approval or verification
  result was invented.
- Existing guide `p-iphone13-port` remains `PENDING_VERIFICATION`;
  `docs/content/verification-register.md` and `repair-source-record.md` were unchanged.

## 7. Safety and escalation behaviour

- Question `s` is the entry and routes any hazard sign or uncertainty straight to the
  `stop` outcome; stop outcomes never link the guide and always show the full expanded
  safety text (no `<details>`/collapse).
- Visible stop notes appear on Q `o` (hot/burning outlet/adapter/phone), Q `p`
  (debris stuck deep, bent/wet port, metal tool needed) and Q `f` (phone/cable hot
  during the wait), reusing the pending guide's `stopIf` strings. "Buttons damaged or
  stuck" is an explicit Q `f` answer leading to professional service.
- `damaged` and `port` are safe stop outcomes; `port` title/body say "may need
  service" and include uncertainty so a "Not sure" answer is not told a definite
  condition; `service` is professional escalation; `limited` refuses to diagnose when
  answers do not fit; `ok` explicitly states it is not a confirmed diagnosis; `check`
  is a non-invasive next step (guide checks, no tool/liquid insertion).
- Every "don't know" path has a safe route (`s`: "Yes, or not sure it is safe";
  `d`/`w`/`p`: Not sure; `o`/`f`: Not yet / not sure); no answer forces a guess.
- Safety content remains expanded and visible with questions; pending-status banner
  and source brief are on every diagnostic screen (status above the panel; source
  immediately below it).

## 8. Accessibility and responsive changes

- Headings: diagnostic h1 (`problem-heading`), state h2 (`diag-state-heading`,
  `tabIndex=-1`), review h3; one h1/h2 per state.
- Semantics: `<form>`, `<fieldset aria-labelledby="diag-state-heading">`, sr-only
  `<legend>`, native radio inputs inside `<label class="diag-opt">`; accessible names
  for links/buttons; Change links have `aria-label="Change answer N: <question>"`;
  persistent `#diag-live` `role="status" aria-live="polite" aria-atomic="true"`
  updated asynchronously without recreating the node; question/outcome heading is
  always focused on diagnostic routes (initial and state changes; scroll only on
  same-route transitions); outcome heading `aria-describedby` points to the outcome
  body; form error has `role="alert"` and fieldset `aria-describedby="diag-error"` on
  empty submit, focus moves to first radio, cleared on change.
- Touch targets: options, nav buttons/links, outcome actions and Change links ≥44px;
  focus-within 2px ring on option rows; global focus-visible rings.
- Reduced motion: no new animation; route-enter disabled under reduced-motion (tested);
  forced colors: 1px ButtonText borders on options and outcome boxes; outcome kind
  text labels provide non-colour cues; resolved/stop/service cards are tinted but
  never colour-only.
- Layout: single column on phones, 320/390/768/1024/1440 tested; short-height
  (≤500px) compaction reduces section/status/title/section-gap spacing so the question
  heading and first option are in the first 844×390 viewport (option top 369px);
  `.diag-q{scroll-margin-top:3rem}` keeps progress text visible above the heading
  after Continue; overflow sweep 7 routes × 6 viewports passes; `.device-view-title +
  .guide-status` margin fixes title/banner collision.
- Accepted minor limitations (documented for Council/Phase 05): Back/Change reopen a
  question with no radio pre-selected (prior answer remains visible in review list;
  URL trail stays the single state source); problem-page panels keep pre-existing h3
  section headings (h1→h3 heading skip); no `.diag-opt:has(:checked)` row highlight or
  desktop max-width cap (byte-budget trade-off).
- NOT RUN (honest): real screen readers (TalkBack/NVDA/VoiceOver), real Windows High
  Contrast, 200%/400% zoom, physical low-end Android/device, Lighthouse/axe-core.
  Live-region announcement behavior is implemented/tested at DOM level only, not
  verified with real AT.

## 9. Test commands and exact results (frozen final build 153,255 B)

| Command | Exit | Result | Log |
|---|---|---|---|
| `npm run build` | 0 | **153,255 B** single `dist/index.html`; PASS ≤153,600; assets removed | `docs/phase-03/build.log` |
| `node scripts/phase02-unit-test.mjs` | 0 | **12/12 PASS** | `docs/phase-03/phase02-unit-regression.log` |
| `node scripts/phase03-unit-test.mjs` | 0 | **24/24 PASS** | `docs/phase-03/unit.log` |
| `python -I -u scripts/phase03-journey-test.py` | 0 | **87 PASS / 0 FAIL**; console/network PASS `[]`; 20 screenshots | `docs/phase-03/phase03-journey.log` |
| `python -I -u scripts/phase02-journey-test.py` | 0 | **90 PASS / 0 FAIL**; console/network PASS `[]` | `docs/phase-03/phase02-journey-regression.log` |
| `python -I scripts/cdp-journey-test.py` | 0 | legacy **86 PASS / 0 FAIL**; `phase9-failures: 0 []` | `docs/phase-03/legacy-regression.log` |
| `python -I scripts/cdp-evidence-check.py` | 0 | `evidence-failures: 0 []`; `unresolved: 0 []` (headless software GL) | `docs/phase-03/cdp-evidence-check.log` |
| `python -I scripts/gl-readback-check.py` | 0 | `gl-readback-failures: 0 []`; `orientation: UNPROVEN` | `docs/phase-03/gl-readback.log` |

Baseline logs (before edits): build 148,932 B; 12/12 unit; 90 PASS journey; 86 PASS
legacy; evidence/GL exit 0 (`docs/phase-03/baseline-*.log`).

Phase 02 journey test change: `p2-build-preferred-deploy-threshold` replaced by
`p2-build-transport-path`, which passes for ≤150,000 B or for >150,000 B only when
size ≤153,600 B and `docs/phase-03/byte-scope-decision.md` records the multi-part
path. Full detail in `test-report.md` §2 and `byte-scope-decision.md`.

## 10. Screenshots and reproducible evidence

- 20 fresh PNGs in `docs/phase-03/evidence/` (listed in `test-report.md` §4) captured
  from the final build and inspected via image read in-session: merged problem
  entry, questions 1/3/5/6 (stop notes visible on 5/6), landscape/320/768/1024, light
  question and light outcome, info/stop/check/resolved/limited/service outcomes,
  invalid trail, unavailable problem.
- Observations: Industrial Editorial identity preserved; short outcome copy fits
  without walls of text; resolved uses a success tint; stop/service/limited/check
  distinct with text kind labels; question and first option visible in 844×390 first
  viewport; source brief sits below the panel; no clipping/overflow observed.
- Reproduce: run the commands in §9 from the project root; screenshots regenerate into
  `docs/phase-03/evidence/` and logs are reproducible. Headless CDP/software GL only.

## 11. Final production build size and transport implications

- `dist/` contains only `index.html` = **153,255 bytes (149.67 KB)**.
- Project gate 153,600 B (`150 * 1024`, `scripts/inline-build.mjs` unchanged): **PASS**,
  headroom **345 B**.
- Preferred Embarko single-call transport threshold 150,000 B: **exceeded by 3,255 B**.
  Official Embarko connector documentation (`https://embarko.ai/docs/connectors.md`,
  fetched 2026-12-23): apps under 150 KB total use one-call `deploy_app`; apps over
  150 KB total use `start_upload`, `add_upload_files` (`append: true` for chunks) and
  `deploy_upload` within 60 minutes from the same token. Recorded decision:
  `docs/phase-03/byte-scope-decision.md` — Phase 06 must use the multi-part path;
  this is a transport-path change, not a hard app-size limit. No deployment performed.
- Dependencies: `package.json` still Vite-only; no new runtime dependency, external
  font, CDN or network call; only external URL strings in `dist/index.html` are the
  non-fetching SVG namespace and the Apple Support source link.
- All source/script files <500 lines.

## 12. Known limitations and unresolved findings

- Only 1 of 33 problems has an interactive diagnostic flow; it is
  **PENDING_VERIFICATION** (no human sign-off); 32 problems show honest unavailable
  states. One pending guide remains; no verified repair content exists yet.
- Human V-1/S-2 and diagnostic-flow human sign-off not completed (Phase 05); pending
  verifier flags include the 80% wording nuance and the "Not supported" pathway gap
  recorded in `diagnostic-source-record.md`.
- NOT RUN: physical-GPU pixels/orientation, physical-GPU context loss/restoration, GPU
  FPS, Lighthouse, axe-core, physical Android/low-end device, TalkBack, NVDA, VoiceOver,
  200%/400% zoom, 360/430 widths, real Windows High Contrast, real AT live-region proof.
- Build headroom under the 153,600 B gate is narrow (345 B); output exceeds the
  150,000 B preferred single-call threshold by 3,255 B and Phase 06 must exercise the
  untested multi-part upload path.
- Accepted minor limitations: Back/Change reopen questions unchecked; pre-existing
  problem-page h1→h3 heading skip; no checked-row highlight/desktop max-width cap;
  pending banner prominence; option rail spans panel width on desktop.
- No git repository; no deployment; Phase 02 accepted conditions (V-1/S-2, physical/AT,
  32 problems without guides, accepted A5/UI-F3) remain carried.

## 13. Deferred work and correct future phase

- **Phase 04 — Photo Assistance:** optional local-only photo reference input (no AI,
  never uploaded); not started here.
- **Phase 05 — Quality Programme:** human content verification V-1/S-2 + diagnostic
  flow sign-off and pending source flags; Lighthouse/axe-core; physical low-end
  Android/TalkBack/NVDA/VoiceOver; 200%/400% zoom; 360/430 widths; real High Contrast;
  physical-GPU evidence; further verified guide/diagnostic content after a new
  byte/scope decision.
- **Phase 06 — Deployment & Submission:** explicit authorization required; use Embarko
  multi-part upload path for the 153,255 B single-file output; test it before
  submission; live verification, claim link, video/social/submission rules; do not
  deploy unverified content claims.
- Further diagnostic flows require source research + human verification and a new
  C-3 byte/scope decision.

## 14. Phase 03 exit-gate assessment

| Gate | Status |
|---|---|
| Approved Phase 03 requirements implemented | PASS (Council rechecked) |
| Diagnostic engine supports validated branching/outcomes | PASS (unit + browser) |
| Answer/back/change/restart control works without stale state | PASS (unit + browser) |
| Every path has a safe terminal outcome; stops/escalation | PASS (22 exhaustive paths + visible Q4–Q6 stop notes) |
| Published flow source-backed; unsupported content honest | PASS (1 flow; 32 unavailable; pending flags documented) |
| Phase 02 behaviour preserved | PASS (12 unit, 90 journey, 86 legacy, evidence/GL) |
| Safety, source traceability, privacy, accessibility preserved | PASS in headless/CDP; real AT/device NOT RUN |
| Automated tests pass; fresh screenshots inspected | PASS (logs; 20 PNGs) |
| Production build succeeds and size documented | PASS 153,255 B (<153,600; >150,000 transport decision recorded) |
| Human/physical limitations reported honestly | PASS (NOT RUN listed) |
| Documentation/AGENTS accurate | PASS (synced) |
| Independent Council final verdict | **PASS WITH CONDITIONS** — `docs/council/phase-03-diagnostics-verdict.md` |

## 15. Exact next action for Phase 04

Do not start Phase 04 Photo Assistance until the Phase 03 Council verdict and its
conditions are accepted. When authorized: read
`docs/council/phase-03-diagnostics-verdict.md`, `AGENTS.md` and `Phases.md`; keep the
build under the 153,600 B gate (only 345 B headroom) or obtain a documented byte/scope
decision first; keep all photo handling local-only with no AI/upload/network and
preserve the current diagnostic/guide/hash-route behaviour and honest content statuses.
