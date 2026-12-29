# REPAIRIQ Product Phase 03 — Council Findings Resolution Matrix

Date: 2026-12-23
Final verdict record: `docs/council/phase-03-diagnostics-verdict.md`.
Frozen final build under review/recheck: **153,255 B** single `dist/index.html`.

## Method and reviewer coverage

Independent read-only reviewers inspected actual source, `dist/index.html`, logs,
docs and fresh screenshots (no access to the lead's intended answer beyond the
project files):

1. **Contrarian / reality-checker + content-safety** (session `ses_d5cf7cdc3ffe15FER8h2Wn46fP`) —
   scope fidelity, content/source traceability, safety, honest status/evidence,
   Phase 02 regression/constraint honesty.
2. **Design / UI finish gate** (session `ses_d5cf7c724ffeKg5TQu1PBdL7dA`) — visual
   design, Industrial Editorial fidelity, mobile/landscape/desktop composition,
   plain language, evidence completeness.
3. **Accessibility / responsive auditor** (session `ses_d5cf7c726ffePBTsN4a1zb2KLp`) —
   WCAG 2.2 AA-oriented semantics, keyboard/focus, live region, contrast, touch
   targets, reduced motion, forced colors, mobile/landscape usability.
4. **Code / state / security reviewer** (relaunched session `ses_d5ce8d3daffeRTRSHFDVY0yVfU` after an
   initial session transport error) — engine correctness, validation, routing/
   history, rendering security, privacy, architecture, compaction, test/doc sync.
5. **Build / performance / test reviewer** — initial subagent dispatches failed repeatedly with
   a transport error (`Prompt text cannot contain a NUL (U+0000) character`) across
   three agent profiles/sessions; a concise final read-only build/test check
   (`ses_d5c81ca04ffeWJk7D6qla8d9Kz`) completed on the frozen tree and returned
   **PASS WITH CONDITIONS**, confirming build size, transport decision, compaction,
   tree-shaking and test counts, and catching one real defect (stray `.` in
   `tokens.css` removing dark-theme `--amber-300`); that defect was fixed and the
   matrix/verdict updated. Design recheck follow-up dispatch also hit the same
   transport error; the design findings were verified resolved by the implementer's
   re-inspection of all 20 refreshed screenshots and the Contrarian/Code rechecks.

Reviewers raised no Critical finding in any completed review. The code reviewer's
initial FAIL was against a mid-remediation snapshot (source/tests/docs out of sync
during the lead's in-flight edits) and its required items were completed before the
frozen recheck.

## Round 1 findings and disposition

### Design / visual reviewer

| ID | Severity | Finding | Disposition / evidence |
|---|---|---|---|
| M1 | Major | Outcome bodies were long reused guide walls that repeated themselves, referred to "this guide", and pushed actions below fold | **Fixed.** Wrote short diagnostic-specific `stop`, `damaged`, `port`, `ok`, `service` bodies (`src/data/diagnostics.js`); trace + verifier flags updated (`docs/content/diagnostic-source-record.md`); screenshot `diag-outcome-stop-390x844.png` now fits. |
| M2 | Major | Diagnostic entry sat below the guide card and duplicated the card/banner/button | **Fixed.** Merged into the existing guidance card: `Open step-by-step guide` stays first primary; secondary `Start troubleshooting` + `Guided questions: Pending human verification` chip in the same `.problem-actions` row (`src/lib/router.js`); no second card; first phone viewport shows both (`problem-diagnostic-entry-390x844.png`). |
| M3 | Major | Resolved outcome looked identical to neutral info; generic labels | **Fixed.** Added `.diag-resolved` success tint (`.diag-stop`/`.diag-service`/`.diag-resolved` shared border) and text labels Stop/Service/Safe check/Resolved/Info/Limited (`src/styles/guide.css`, `src/lib/diagnostic.js`); `diag-outcome-resolved-390x844.png` inspected. |
| M4 | Major | Outcome `p80` said "not this fault" but pushed the full won't-charge guide as primary | **Fixed.** Removed `guide: true` from `p80`; primary action is now Restart questions; no guide link (test `p3-outcome-p80-info`). |
| M5 | Major | Short landscape (844×390) first viewport showed only header/intro; 320 showed no option | **Fixed.** Moved source brief below panel; added ≤500px height compaction in `guide.css`; question heading and first option now at top 369px in 844×390 (test `p3-landscape-844x390-usable`); landscape screenshot refreshed. |
| M6 | Major | Progress text scrolled behind sticky header after Continue | **Fixed.** `.diag-q { scroll-margin-top: 3rem; }` keeps the progress line above the focused state heading. |
| M7 | Major | No-flow problems showed a second stacked negative panel with duplicated process wording | **Fixed.** One plain sentence "No guided diagnostic questions yet." inside the existing problem panel; no second card (`src/lib/router.js`, test `p3-unsupported-flow-honest-unavailable`, screenshot `problem-no-diagnostic-390x844.png`). |
| M8 | Major | 150,000 B preferred threshold crossed; gate headroom consumed | **Addressed by explicit decision.** Final build 153,255 B (345 B under unchanged 153,600 B gate; 3,255 B over 150,000 B preferred single-call threshold). Recorded decision `docs/phase-03/byte-scope-decision.md` requires Embarko multi-part upload path in Phase 06; Rules/Memory/README synced; Phase 02 journey test now requires that decision if >150,000 B. Multi-part path untested (Phase 06 condition). |
| m1 | Minor | Title/banner collision | **Fixed.** `.device-view-title + .guide-status { margin-top: var(--space-3); }` (`guide.css`). |
| m2 | Minor | Selected option only showed tiny radio dot | **Deferred/accepted.** Native radio dot + focus-within ring remain; optional `.diag-opt:has(input:checked)` row highlight skipped to preserve byte headroom; recorded in report limitations. |
| m3 | Minor | No desktop measure cap | **Deferred/accepted.** Option/outcome rail spans panel; no max-width cap (byte trade-off); recorded in report limitations. |
| m4 | Minor | Q5/Q6 plain-language procedure in question | **Partly fixed.** Q5 heading shortened to "With the cable unplugged, is the port clear and does the cable seat fully?" with procedure in help; Q6 now says "restart" with full procedure in help and visible stop note. |
| m5 | Minor | "Not Supported" jargon / hyphen wording | **Fixed.** Label now "Charges slowly / Not supported"; ASCII hyphens used consistently in new copy. |
| m6 | Minor | Review list reads as repeated question block | **Accepted.** Compact `.guide-list` rows with 44px Change link; not worth further bytes; recorded. |
| m7 | Minor | Button/kind label naming drift | **Improved.** Labels Resolved/Safe check/Service/Stop/Limited/Info; outcome restart vs question restart wording retained as clear context. |
| m8 | Minor | Pending banner dominance | **Accepted.** Status honesty prioritised; banner kept (padding compacted in short landscape only). |
| m9 | Minor | Missing evidence for service/limited/Q5/Q6 | **Fixed.** Added `diag-outcome-service-390x844.png`, `diag-outcome-limited-390x844.png`, `diag-question-5-390x844.png`, `diag-question-6-390x844.png` (20 PNGs total). |

### Accessibility / responsive reviewer

| ID | Severity | Finding | Disposition / evidence |
|---|---|---|---|
| A11Y-1 | Major | Direct/shared diagnostic load focused h1, not question/outcome | **Fixed.** Diagnostic route always focuses `#diag-state-heading` (initial + transitions; `preventScroll` on initial, scroll only on same-route transitions; fallback h1). Tested in `p3-start-question-1`, direct outcome, invalid, service etc. |
| A11Y-2 | Major | Live region recreated each render; announcements unreliable/duplicative; kind "Result" odd | **Fixed.** Persistent `#diag-live` in `index.html` (`role=status`, `aria-live=polite`, `aria-atomic=true`); `announce()` clears then sets async via cancellable timer (cancelled on route leave/next update); node identity test `window.__diagLive`; question live text = progress only, outcome = `Outcome: <kind>`; heading gets `aria-describedby` to outcome body; labels now Resolved etc. Real AT announcement remains NOT RUN and docs say DOM-tested only. |
| A11Y-3 | Minor | Error not tied to radio group | **Fixed.** Empty submit sets fieldset `aria-describedby="diag-error"`, role=alert, focus first radio; change removes describedby; test `p3-form-requires-answer`. |
| A11Y-4 | Minor | "Change answer N" label omitted question | **Fixed.** `aria-label="Change answer N: <question text>"`; test selector updated to prefix match. |
| A11Y-5 | Minor | Problem-page h1→h3 heading skip | **Pre-existing, documented.** Not introduced by Phase 03; left unchanged for byte/regression safety; recorded as accepted minor. |
| A11Y-6 | Minor | Back/Change reopen unchecked | **Accepted/documented.** URL trail remains single state source; prior answer remains visible in review list; auto-prechecking would need extra state convention; documented limitation. |
| A11Y-7 | Minor | Q5 "Not sure" mapped to definite port-stop title/body | **Fixed.** Outcome now "Stop - port may need service" with conditional body "...or you are not sure"; test `p3-stop-port-hazard`. |
| RESP-1 | Minor | Landscape/320 first viewport boilerplate | **Fixed** per M5: state heading focused, source moved below panel, ≤500px height compaction; landscape option top 369px; 320 overflow sweep passes. |

### Contrarian / reality-checker reviewer

| ID | Severity | Finding | Disposition / evidence |
|---|---|---|---|
| Major 1 | Major | Stop conditions absent on Q o/p/f where harm can occur | **Fixed.** Questions `o`, `p`, `f` carry `stop` strings reused from guide Step 2/3/4 `stopIf`; rendered expanded as `.guide-step-stop` "Stop if:" box (no `<details>`); tests `p3-question-5-port-stop-visible`, `p3-back-to-previous-question` (Q4 stop note), `p3-question-6-stop-visible`; buttons-damaged is explicit Q6 answer; unit pins stop strings; source record updated. |
| Major 2 | Major | Phase 02 150,000 B assertion reversed without explicit decision | **Fixed.** Explicit decision documented in `docs/phase-03/byte-scope-decision.md`; Rules/Memory/README synced; `p2-build-transport-path` now requires the decision when >150,000 B (not tautological); final 153,255 B recorded; Phase 06 multi-part path required/untested documented. |
| Major 3 | Major | AGENTS.md not updated while report claimed synced; report cited missing artifacts | **Fixed.** `AGENTS.md` (498 lines) updated status table, last-updated/current agent, Phase 03 handoff, next steps; `docs/council/phase-03-diagnostics-verdict.md`, `docs/phase-03/council-findings-resolution.md`, `test-report.md` all exist. |
| Minor | Minor | Report cited non-existent verdict/finding files | **Fixed.** All cited files now exist (this matrix, verdict, test report). |
| Minor | Minor | Outcome copy mismatches (service "still will not charge", guide-context text, ok "safe check", port "needs service") | **Fixed.** Service body conditional and no damaged-accessory tail; stop/damaged/port/ok rewritten short; port "may need service"; ok says "Charging appears normal now. Not a confirmed diagnosis". |
| Minor | Minor | 80% wording and Not Supported branch gaps vs live Apple source | **Flagged in records.** Added explicit pending-verifier notes in `docs/content/diagnostic-source-record.md` and register (80% Optimised Battery Charging vs warm limit/cooler location; direct connection without adapters/latest iOS not in flow; guide + flow still PENDING_VERIFICATION). |
| Minor | Minor | Phase 02 evidence overwritten by Phase 03 run without note | **Fixed.** Added `docs/phase-02/evidence/PHASE-03-REGENERATION-NOTE.md` explaining refreshed PNGs/current build; historical Phase 02 report/Council untouched. |
| Minor | Minor | Unproven live-region announcement claim in report | **Fixed.** Persistent/async live region implemented; report explicitly says DOM-tested only and real AT NOT RUN. |
| Note | Note | Unit path assertion `>= 11` vs reported 15 paths (actual 22) | **Fixed.** Test now asserts exact `22`; all reports updated to 22. |

### Code / state / security reviewer

| ID | Severity | Finding | Disposition / evidence |
|---|---|---|---|
| M1 | Major | Mid-remediation snapshot out of sync with tests/docs/evidence | **Fixed.** Frozen final tree; phase03 journey updated for final UI/copy/flags; all suites rerun on 153,255 B (unit 24, phase03 journey 87/0, phase02 journey 90/0, legacy 86/0, evidence/GL exit 0); docs/logs/evidence synced. |
| M2 | Major | Transport check tautological / test weakened without acceptance | **Fixed.** `p2-build-transport-path` passes only for ≤150,000 B or ≤153,600 B with recorded `docs/phase-03/byte-scope-decision.md` naming multi-part and 153,600; explicit decision + Rules/Memory sync + Council recheck. |
| M3 | Major | AGENTS not updated; report certified docs synced; cited files missing | **Fixed.** As above (AGENTS 498 lines, artifacts exist, reports final). |
| m1 | Minor | Prototype-chain outcome keys (`o:constructor`) accepted | **Fixed.** `own()` hasOwnProperty checks in `stepDiagnostic` and validator; unit test `diagnostic-prototype-chain-targets-rejected`. |
| m2 | Minor | Validator stripped `q:` from entry while engine prepends | **Fixed.** Validator requires bare question id; engine/validator now agree (unit missing-entry cases pass). |
| m3 | Minor | Guide array-index coupling unvalidated | **Fixed.** Unit test `diagnostic-data-pins-reused-guide-safety-strings` pins help/stop/note strings, undefined check, outcome guide flags. |
| m4 | Minor | Future flow on guide-less problem hidden | **Fixed.** `addDiagAction` renders Start troubleshooting for a flow in both guide and no-guide branches (existing no-flow problem test unchanged). |
| m5 | Minor | Uncancelled announce timer could write stale live text | **Fixed.** Timer stored on live node, cleared before set and on non-diagnostic route transitions. |
| Note | Note | Compaction assertion order/scope sharp edges; privacy "Nothing was saved" vs URL history | **Fixed.** unquote scoped to tags; post-compaction local-ref assertion added (quoted+unquoted); script/style preserved; report clarifies answers live only in URL hash/history, never sent/stored. |

## Recheck round

Independent recheck requests were sent to the completed reviewer sessions plus a
final concise build/test check against the frozen tree (final build **153,255 B**
after the CSS token fix):

| Reviewer dimension | Recheck result | Evidence / notes |
|---|---|---|
| Contrarian / safety / scope | **PASS WITH CONDITIONS** | Re-ran unit tests (24 + 12); confirmed stop notes Q4–Q6, byte decision/Rules/Memory/test guard, AGENTS updated, outcome wording, pending flags, Phase 02 evidence note, live-region claim softened; only blocker was the missing verdict file (now written). |
| Code / state / security | **PASS WITH CONDITIONS** | Re-ran unit tests; confirmed prototype-chain/bare-entry fixes, guide-string pins, both-branch Start action, announce timer cancellation, compaction order/assertion, test/doc sync; only blocker was the missing verdict file + minor doc nits (fixed). |
| Accessibility / responsive | **PASS (implementation) with standing Phase 05 conditions** | Confirmed A11Y-1/2/3/4/7 and RESP-1 resolved; extra headless probe confirmed entry from scrolled problem page focuses state heading with question + first option visible at 390×844, 844×390, 320×700; no overclaim (real AT NOT RUN). |
| Design / visual | Recheck dispatch failed (transport NUL error); initial findings verified resolved by lead inspection of all 20 refreshed PNGs + Contrarian re-inspection of changed screenshots | Stop/resolved/entry/landscape/Q5/Q6/service/limited screenshots inspected; remaining minor items explicitly accepted/documented. Recorded as a tooling limitation. |
| Build / performance / test | **PASS WITH CONDITIONS** (concise final check) | Confirmed 153,257 B (pre-fix), transport decision, compaction/local-ref assertion, validator tree-shaking, all log counts, line counts; caught M-1 stray `.` in `tokens.css` (fixed: dark `--amber-300` restored, build 153,255 B, warning gone, `p3-dark-theme-warning-token` via computed `.sev-medium` color added) and M-2 missing verdict (fixed) and doc nits (fixed). |

### Final-round findings (all resolved before verdict)

| ID | Severity | Finding | Disposition |
|---|---|---|---|
| Build M-1 | Major | Stray `.` before `--amber-300` in `tokens.css` from token prune caused CSS syntax warning and undefined dark-theme warning tokens | **Fixed.** Removed stray `.` (`src/styles/tokens.css:26`); rebuilt with no CSS warning: **153,255 B**; all suites rerun; computed-style guard added to `p3-device-to-problem-entry` (`sevColor == rgb(243, 199, 123)`). |
| Build M-2 / Contrarian blocker / Code blocker | Major | Verdict file cited but missing | **Fixed.** `docs/council/phase-03-diagnostics-verdict.md` written with recheck addendum and carried conditions. |
| Build m-1 / Code nits | Minor | Doc counts/line count, external URL note, connector tool-availability caveat, path typo, heading status stale | **Fixed.** `Memory.md` 24 checks; `README.md` 20 screenshots + new unavailable wording; `Phases.md` heading updated; implementation-report path/URL note fixed; `byte-scope-decision.md` connector caveat added; source-record note count fixed. |
| Build m-2 | Minor/limitation | Logs do not embed shell exit codes; read-only reviewer could not re-derive exit codes | **Recorded limitation.** Logs contain full PASS/FAIL summaries and `failures: 0 []`; commands were executed with exit 0 in-session. |
| Code note | Note | Compaction regex `/<[^>]*>/g` would split a future attribute containing `>` | **Recorded.** No current occurrence; future edits should keep attribute values free of `>` or use a stronger tokenizer. |

No unresolved Critical or Major Phase 03 blocker remains from the completed reviews.
Recorded conditions are the carried human/device/AT/content/transport items below,
not waived findings.

## Conditions carried after remediation (not full PASS)

1. Human content verification V-1/S-2 + diagnostic-flow sign-off; pending verifier
   flags (80% wording nuance, "Not supported" direct-connect/latest-iOS gap, new short
   outcome/stop wording, reused stopIf strings); guide and flow stay
   `PENDING_VERIFICATION`.
2. 32 of 33 listed problems have no approved diagnostic flow; honest unavailable state.
3. NOT RUN: physical GPU/Android, TalkBack/NVDA/VoiceOver, real Windows High Contrast,
   200%/400% zoom, 360/430 widths, Lighthouse, axe-core, real AT live-region proof.
4. Build 153,255 B: 345 B headroom under unchanged 153,600 B gate; 3,255 B over the
   150,000 B preferred single-call Embarko threshold — Phase 06 must use/test the
   official multi-part upload path (see `docs/phase-03/byte-scope-decision.md`).
5. Accepted minor UX items: Back/Change reopen unchecked; pre-existing problem-page
   h1→h3 skip; no checked-row highlight or desktop max-width cap; pending banner
   prominence; build/test reviewer subagent transport failure documented and dimension
   covered by Contrarian/Code reviewers + tooling limitation recorded.
