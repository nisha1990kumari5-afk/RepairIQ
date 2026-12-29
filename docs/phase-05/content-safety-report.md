# REPAIRIQ Phase 05 — Content Accuracy and Safety Report

Date: 2026-12-24. Scope: existing guide + diagnostic flow only. No new guides/flows authored.
Statuses unchanged: guide and flow remain **PENDING_VERIFICATION**.

## Guide review (`guide-iphone13-wont-charge`, `src/data/guides.js`)

Reviewed all 6 steps, illustrations (kind/caption/alt per step), safety warnings,
stop conditions, sources, and traceability against
`docs/content/repair-source-record.md` (Apple Support 108805, retrieved 2026-12-20).

- Step→source trace holds for the six sourced actions (inspect, outlet, debris,
  two 30-min charges, force restart, service escalation).
- Illustrations: each step's diagram caption/alt describes the same action as its
  instruction; the port diagram shows the crossed-out tool (never insert objects),
  consistent with Rules.md §9d. No unsafe action is depicted as endorsed.
- Safety warnings render expanded above step 1 (verified in browser:
  `p5-guide-safety-visible` PASS; fresh screenshot `evidence/guide-step1-390.png`).
  Stop conditions per step visible (`p5-guide-stop-visible` PASS).

Phase 05 content fixes (see `findings-resolution.md`):

- **P5-02:** 80% note unconditional-resumption wording corrected to cooler-location /
  "may resume when temperature drops" (flagged nuance in diagnostic source record).
  The guide note is reused verbatim by diagnostic outcome `p80`.
- **P5-03:** Step 2 "among the most common causes" unsourced frequency claim removed.

Remaining S-2 items for the human verifier (unchanged, in verification packet):
Step 1 consequence rationale, Step 3 tip-and-shake method + "packed lint" mechanism,
Step 5 "wedged software state" explanation, and all REPAIRIQ-added safety notes.
These remain REPAIRIQ wording requiring human confirmation or revision — not silently
labelled as Apple text anywhere new.

## Diagnostic flow review (`diag-iphone13-charging`, `src/data/diagnostics.js`)

Graph: entry `s`; 6 questions (`s,d,w,o,p,f`); 8 outcomes
(`stop, damaged, port, p80, ok, limited, check, service`); 22 terminal paths;
max depth 6; no cycles (phase03 unit 24/24 re-verified this phase).

Terminal-path safety audit (all 22 paths enumerated from source):

| Path family | Terminal outcome | Safe? |
|---|---|---|
| Hazard/unsure at Q1 (`s-y`) | `stop` (no guide link) | Yes — stop/unplug-if-safe, qualified service |
| Damaged accessory (`d-y`) | `damaged` stop (no guide link) | Yes |
| Unsure damaged / unsure symptom (`d-u`, `w-u`) | `limited` (guide link + stop-conditions review wording) | Yes — no diagnosis made; guide stop conditions referenced |
| Stops at 80% (`w-p80`) | `p80` info (no guide link) | Yes — expected-behaviour explanation, revised wording (P5-02) |
| Charging normally (`w-ok`, `o-ok`, `f-ok`) | `ok` resolved (no guide link) | Yes — explicitly "Not a confirmed diagnosis" |
| Not-yet-tried safe checks (`o-notyet`, `f-notyet`) | `check` (guide link) | Yes — untried guide steps only, port-tool warning in body |
| Debris/bent/wet/unsure port (`p-n`, `p-u`) | `port` stop (no guide link) | Yes — uncertainty routes to stop |
| Still not charging / buttons damaged (`f-still`, `f-dmg`) | `service` (guide link present) | Yes with note: body directs to professional service; guide link is to the same pending guide whose Step 5/6 stop conditions repeat the service direction. Accepted since Phase 03 Council; verifier to confirm. |

Every hazardous branch terminates in stop/service/limited; no terminal path encourages
disassembly, tool insertion, force, or continued charging with damage. Uncertain answers
never produce a "safe to continue" claim: Q1 unsure→stop, Qd unsure→limited, Qp unsure→port stop,
Qo/Qf unsure→check (safe untried steps). Observation is distinguished from diagnosis
(`ok`/`limited` wording). Visible stop notes on Q `d`/`o`/`p`/`f` reuse guide `stopIf`
strings (Q `d` note added by Council remediation P5-14). Q `w` (plug-in result) carries
no stop note: adding one pushed the first answer below the 844×390 first viewport and
broke the established Phase 03 landscape assertion, so it was reverted with rationale
recorded for the verifier (P5-14) — Q1's safety screen precedes plug-in.

Phase 05 Council remediation also moved "Do not open the phone. This guide never asks
you to." from the phone-collapsed preparation disclosure into the always-visible
guide safety warnings (`src/data/guides.js`), and added `noreferrer` to the external
source link.

Known content gaps carried to the human verifier (not silently fixed):
"Not supported" direct-connect/latest-iOS pathway absent from guide and flow
(recorded in `docs/content/diagnostic-source-record.md`); new short outcome/stop wording
is REPAIRIQ-authored. Both remain pending human confirmation.

Fresh browser proof this phase: diagnostic stop outcome has **no guide link**
(`p5-diag-stop-no-guide-link` PASS, screenshot `evidence/diagnostic-stop-390.png`);
guide links present only where recorded above (phase03 journey 87/0 asserts outcome guide flags).

## Missing content (32 problems)

No guides or flows were fabricated. Honest unavailable states preserved and re-verified
(phase02 journey 90/0, phase03 journey 87/0, unguided heading/status checks in
phase05 journey). Expansion plan (requires new source research, byte/scope decision,
and human verification before anything is published):

1. Human sign-off of existing guide+flow first (crITICAL path; packet prepared).
2. Next candidates: same-device (iPhone 13) problems where an authoritative
   manufacturer source can be retrieved in full — do not reuse 108805 for unrelated faults.
3. Order by: severity/safety risk first (stop-escalation value), then source availability,
   then likely user frequency (only where a source supports the claim).
4. Each addition: source record + verification register entry + status
   `PENDING_VERIFICATION` + byte-budget decision (current headroom only 134 B —
   any new content needs funded byte recovery or an explicit owner byte decision).

## Status integrity

Single status vocabulary preserved (DRAFT / PENDING_VERIFICATION / VERIFIED /
REJECTED / NEEDS_REVIEW). Unit guards assert no VERIFIED content without named
reviewer+date. No status was changed in Phase 05.
