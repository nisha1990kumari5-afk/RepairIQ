# REPAIRIQ Phase 05 — Human Verification Packet (V-1/S-2 + Diagnostic)

Prepared 2026-12-24. **No human review has been performed.** Every field below is
blank until a qualified human reviewer completes it. An AI agent must never fill
these in or impersonate the verifier. Statuses stay `PENDING_VERIFICATION` until
this packet is completed and recorded in the registers.

## A. What is under review

| Item | Exact content | Source |
|---|---|---|
| Guide | `guide-iphone13-wont-charge` in `src/data/guides.js` (iPhone 13 won't charge; 6 steps, 6 illustrations, safety warnings, stop conditions, 80% note revised in Phase 05 P5-02) | Apple Support 108805, https://support.apple.com/en-us/108805 (retrieved 2026-12-20; re-check live page) |
| Diagnostic flow | `diag-iphone13-charging` in `src/data/diagnostics.js` (6 questions, 8 outcomes, 22 terminal paths; Q1 safety screen; stop notes on Q `d`/`o`/`p`/`f`) | Same Apple source + guide wording; claim trace in `docs/content/diagnostic-source-record.md` |

## B. Reviewer record (complete by hand)

| Field | Value |
|---|---|
| Reviewer name (print) | |
| Reviewer role / qualification | |
| Review date | |
| Apple page re-checked live on (date + URL shown) | |
| Overall decision | ☐ APPROVE both ☐ APPROVE guide only ☐ APPROVE flow only ☐ REJECT (notes below) |

## C. Guide claims to check individually

For each row mark: ☐ Correct as written ☐ Correct after my marked revision ☐ Remove/replace.
Record revisions in the notes column; do not edit `guides.js` until the owner agrees.

| # | Claim (location) | Check against live Apple 108805 | Verdict |
|---|---|---|---|
| G1 | Step 1 inspect cable/adapter; "don't use damaged accessories" (`guides.js` Step 1) | | |
| G2 | S-2: Step 1 explanation "can charge slowly / Not Supported alerts" rationale | REPAIRIQ rationale — confirm as reasonable explanation or label REPAIRIQ guidance | |
| G3 | Step 2 firm seating + alternate outlet/USB port | | |
| G4 | Step 2 explanation — Phase 05 removed "most common causes" frequency claim; confirm replacement wording | | |
| G5 | Step 3 remove debris, plug in firmly; REPAIRIQ no-tools/no-liquid method; tip port-down + gentle shake wording | Apple says remove debris; confirm method wording is safe and acceptable | |
| G6 | S-2: "Packed lint can also stop the plug seating fully" mechanism | Confirm or revise | |
| G7 | Steps 4+6 two 30-minute charges; Step 5 force-restart sequence (VolUp→VolDown→hold Side) | | |
| G8 | S-2: Step 5 "wedged software state" explanation | Confirm or revise | |
| G9 | 80% note (Phase 05 P5-02 wording: cooler location; "may resume when temperature drops") | Compare with live Apple Optimised/warm-phone wording | |
| G10 | REPAIRIQ safety additions: no metal tools/objects in port, stop on heat/swelling/sparks/smoke/burning smell, wet-port drying, deep-debris stop | Confirm each is conservative and correct; nothing encourages unsafe action | |
| G11 | All illustration captions/alts match their step instructions; crossed-out tool depiction | | |
| G12 | Service escalation wording (Step 6 + unresolved) | |
| G13 | Step 4 explanation "A deeply discharged battery can need time before it responds" (REPAIRIQ rationale, Phase 05 Council m1) | Confirm as reasonable explanation or label REPAIRIQ guidance |
| G14 | Force-restart placement: guide/flow apply it unconditionally; live Apple makes it conditional (still no charge/power after first 30 min) (Phase 05 Council m1) | Accept placement deviation or require revision | |

## D. Diagnostic flow claims to check individually

Trace detail: `docs/content/diagnostic-source-record.md` (claim-by-claim table).

| # | Element | Check | Verdict |
|---|---|---|---|
| D1 | Q1 safety screen incl. "not sure → stop" folding | Hazard coverage complete (heat, swelling, smoke, sparks, burning smell, liquid)? | |
| D2 | Outcomes `stop`, `damaged`, `port` (new short REPAIRIQ wording) | Safe, plain, no guide push? | |
| D3 | Q2 damaged-accessory branch; unsure → `limited` | | |
| D4 | Q3 symptom routing incl. "Not supported" merged path + direct-connect/latest-iOS gap (known omission) | Accept gap as documented limitation or require revision before approval? | |
| D5 | Outcome `p80` (reuses revised guide note G9) | No guide link correct? | |
| D6 | Outcomes `ok` ("not a confirmed diagnosis"), `limited`, `check` wording | | |
| D7 | Outcome `service` incl. guide link from buttons-damaged branch | Confirm guide link is appropriate given guide Step 5/6 stop conditions | |
| D8 | Stop notes on Q `o`/`p`/`f` (reused guide `stopIf` strings) | Correct in diagnostic context? | |
| D9 | Every terminal path (22) has a defensible next step; no path implies safety from partial answers | |
| D10 | Q `w` has no visible stop note (added then reverted in Phase 05: it broke the 844×390 landscape first-viewport assertion); Q `d` gained Step 1 stop note (P5-14) | Accept documented rationale (Q1 safety screen precedes plug-in) or require a compact-height redesign | |

## E. Procedure after review

1. Owner records name + date + decisions above in
   `docs/content/verification-register.md` (guide) and
   `docs/content/diagnostic-verification-register.md` (flow), with notes.
2. Only if APPROVE: flip `status` in `src/data/guides.js` / `src/data/diagnostics.js`
   to `VERIFIED` in a separate, reviewed change; re-run all suites + build.
3. If REJECT/revise: record required revisions here; statuses stay
   `PENDING_VERIFICATION`; repeat review after revision.
4. Never present content as verified from this packet alone — only the register
   entries (name + date + decision) count.
