# Diagnostic Source Record — Interactive Diagnostic Paths (Phase 03)

Status of every diagnostic flow in this record: **PENDING_VERIFICATION** — no
human reviewer has approved the diagnostic questions, answer branches, stop notes
or outcomes. No branch is presented as a confirmed diagnosis. This record traces
each branch to the existing source record and pending guide wording, and flags
REPAIRIQ-added safety/next-step wording for the human verifier.

## Published flows (2; iPhone flow below, Galaxy flow in the 2026-12-25 addendum)

| Field | Value |
|---|---|
| Diagnostic flow ID | `diag-iphone13-charging` |
| Device | Apple iPhone 13 (`apple-iphone-13`) |
| Problem | Charging port issue (`p-iphone13-port`) |
| Primary source | Apple Support — "If your iPhone or iPod touch won't charge" (108805), https://support.apple.com/en-us/108805, retrieved 2026-12-20 (same source as `guide-iphone13-wont-charge`); restart sequence from Apple 118259, https://support.apple.com/en-us/118259 (retrieved 2026-12-26) |
| Additional content | REPAIRIQ safety notes in `docs/content/repair-source-record.md`; shared help/stop/source strings reused at runtime from the existing `PENDING_VERIFICATION` guide `src/data/guides-data.js` |
| Verification status | **PENDING_VERIFICATION** |
| Verification owner | Human Project Owner / Content Verification Lead — **NAME CONFIRMATION REQUIRED** (`docs/content/diagnostic-verification-register.md`) |
| Verification date | — (pending) |
| Flow data | `src/data/diagnostics-data.js` (`DIAGNOSTICS['p-iphone13-port']`) |
| Engine / validation | `src/lib/diagnostic-engine.js`; renderer `src/lib/diagnostic.js` |
| Graph shape | entry `s`; 6 questions (`s`, `d`, `w`, `o`, `p`, `f`), 8 outcomes (`stop`, `damaged`, `port`, `p80`, `ok`, `limited`, `check`, `service`), 26 terminal answer paths (22 before the 2026-12-26 slow/unsupported branches), max 6 questions, no cycles |
| Exposed stop notes | Q `d` → guide Step 1 `stopIf`; Q `o` → guide Step 2 `stopIf`; Q `p` → guide Step 4 `stopIf`; Q `f` → guide Step 5 `stopIf` (heat during the wait; damaged/stuck buttons are an explicit answer choice → `service`); Q `s` safety screen + outcome `stop` cover hazards/uncertainty |

## Claim-by-claim trace (actual questions, answers, stop notes, outcomes)

| Diagnostic element | Wording used | Source / trace | Verification note |
|---|---|---|---|
| Q `s` (entry) | "Any heat, swelling, smoke, sparks, burning smell, or liquid in the port?" Help: "If unsure it is safe, stop." Answers: "Yes, or not sure it is safe" → `stop`; "No - none of these" → `d` | `guides.js` `extraSafetyWarnings[0]`, `stopConditions[0]`, `extraSafetyWarnings[2]`; Rules.md §2 ("consult professional if unsure") | REPAIRIQ harm-reduction/stop wording, not Apple text; human verifier to confirm; unsure is folded into the safe stop answer |
| Outcome `stop` (kind stop, no guide link) | "Stop and unplug only if safe. Heat, swelling, smoke, sparks, burning smell, or liquid needs qualified service; stop if not sure." | Conservative summary of `guides.js` `extraSafetyWarnings[0]` + `stopConditions[0]` + `extraSafetyWarnings[2]` (REPAIRIQ-added safety guidance) | New short REPAIRIQ safety summary (not Apple text); human verifier to confirm |
| Q `d` | "Is the cable or adapter visibly damaged (fraying, cracks, bent tabs or prongs)?" Answers: "Yes" → `damaged`; "Not sure" → `limited`; "No" → `w` | Apple 108805: "Check your charging cable and USB adapter for signs of damage, like breakage or bent prongs. Don't use damaged accessories."; guide Step 1 | Sourced; plain-language rewrite |
| Outcome `damaged` (kind stop, no guide link) | "Stop. Do not use damaged accessories. Use a known-good cable/adapter or contact Apple Support or an authorised service provider." | Apple 108805 damaged-accessory instruction + guide `safetyWarnings[0]` + Step 1 `stopIf` | Apple instruction + REPAIRIQ next-step wording ("known-good" replacement/service), human verifier to confirm |
| Q `w` | "What happens when you plug in the undamaged cable and adapter?" Answers: "Won't charge or turn on" / "Charges slowly / Not supported" → `o`; "Stops at 80%" → `p80`; "Charging normally now" → `ok`; "Not sure / something else" → `limited` | Guide `symptom`; Apple 108805 covers won't charge, slow charge, Not Supported alert, battery icon but no power-on; 80% note per guide `notes[0]` | See pending-verifier notes below on the Not Supported pathway gap |
| Outcome `p80` (kind info, no guide link) | Reuses guide `notes[0].body`: Apple explains iOS may pause charging past 80% (Optimised Battery Charging, or when the phone is warm) to protect battery health; expected behaviour, not this fault; let the phone cool | Existing pending guide note (Apple 80% note per source record) | Flagged: live Apple wording distinguishes Optimised Battery Charging from warm-phone limiting ("move iPhone and charger to a cooler location; charging resumes when temperature drops"); human verifier to confirm or revise the pending guide note and this outcome |
| Q `o` | "Have you seated all connections firmly and tried another outlet or USB port?" Help = guide Step 2 `instruction` (free reused string). Visible stop note = guide Step 2 `stopIf` ("The outlet, adapter, or phone feels hot or you smell burning. Unplug and stop."). Answers: "Yes, it now charges normally or turns on" → `ok`; "Still charges slowly / not supported" → `limited`; "Yes, still not charging or turning on" → `p`; "Not yet / not sure" → `check` | Apple 108805: firm connections, different outlet, power sources incl. computer/wall outlet; guide Step 2 | Sourced; stop note reused from pending guide. 2026-12-26 Council fix: the `ok` answer requires normal-speed charging and a still-slow/not-supported answer routes to `limited`, so slow charging cannot resolve as normal |
| Q `p` | "With the cable unplugged, is the port clear and does the cable seat fully?" Help = guide Step 4 `instruction` (unplug; tip port-down; gentle shake; never insert tools/liquid; plug in firmly). Visible stop note = guide Step 4 `stopIf` ("Debris is stuck deep, the port looks bent or wet, or you would need a metal tool to reach it. Stop and use service — do not dig in the port."). Answers: "Yes, clear and seats fully" → `f`; "No, debris stuck / bent / wet" or "Not sure" → `port` | Apple 108805: remove debris, firmly plug in; REPAIRIQ safety wording in guide Step 4 / `extraSafetyWarnings[1]` / `stopConditions[1]` | Debris check is Apple; method/no tools/liquid are REPAIRIQ safety wording (S-2 open) |
| Outcome `port` (kind stop, no guide link) | "Stop - port may need service". Body: "Stop. Use Apple service or an authorised repair provider if the port is bent, wet, stuck, or you are not sure. Never insert tools or liquid into a wet port." | Guide `extraSafetyWarnings[1]` + `stopConditions[1]` (REPAIRIQ safety guidance) | New short wording handles uncertainty honestly ("may need service", "or you are not sure"); human verifier to confirm |
| Q `f` | "After a 30-minute charge, a force restart if needed, and another 30 minutes plugged in, does it now charge normally or turn on?" Help = guide Step 5 `instruction` + Step 6 `instruction` + Step 7 `instruction` (two 30-minute waits with the conditional force-restart sequence — Volume Up / Volume Down / hold Side — between them). Visible stop note = guide Step 5 `stopIf` (hot phone/cable during the wait). Answers: "Yes, it now charges normally or turns on" → `ok`; "Still charges slowly / not supported" → `limited`; "No, still not charging or turning on" or "Buttons damaged or stuck" → `service`; "Not yet / not sure" → `check` | Apple 108805 conditional force-restart sequence for iPhone 8 or later + two 30-minute charges; guide Steps 5–7 (Step 6 `stopIf` buttons damaged/stuck is surfaced as an explicit answer) | Sourced; buttons-damaged caveat and heat stop are guide stop conditions (REPAIRIQ caution); 2026-12-26: "a restart" changed to "a force restart if needed" to match Steps 5–7, and slow/unsupported branch added so it cannot resolve as normal; verifier to confirm Q `f` wording |
| Outcome `service` (kind service, guide link) | "Contact professional service". Body: "Contact Apple Support or an authorised service provider. If it still will not charge or turn on, Apple's guidance is service." | Apple 108805: "If your device still won't turn on or charge, you might need service."; guide Step 7 `stopIf` + `unresolved` | Conditional wording also fits "buttons damaged/stuck" branch; human verifier to confirm |
| Outcome `ok` (kind resolved, no guide link) | "Charging normally again". Body: "Charging appears normal now. Not a confirmed diagnosis; restart if it returns." | Conservative wording covering guide Step outcomes (charging indicator appears / phone turns on normally) and self-reported normal at Q `w` | REPAIRIQ wording; explicitly not a confirmed diagnosis; reached only when the user reports charging normally now/at normal speed (2026-12-26) |
| Outcome `limited` (kind limited, guide link) | "Not enough information". Body: "No diagnosis is made here. Review the guide and its stop conditions, or contact Apple Support or an authorised service provider." | Conservative limitation from Rules.md §2 and guide `unresolved` | REPAIRIQ limitation wording; human verifier to confirm; also used for the still-slow/not-supported branch after checks (no normal-charging claim) |
| Outcome `check` (kind check, guide link) | "Next safe checks". Body: "Follow the guide steps you have not tried yet, then restart these questions. Never insert tools or liquid into the port." | Guide Steps 2–7 safe checks + REPAIRIQ safety wording; no new procedure invented | REPAIRIQ next-step wording; human verifier to confirm |

## Pending human verification notes (additions for the verifier)

In addition to the guide's S-2 items in `docs/content/repair-source-record.md`:

1. **80% wording (superseded by the Phase 05 addendum below; kept as history):**
   the guide note reused by outcome `p80` said the phone may
   pause past 80% (Optimised Battery Charging or warm phone) and "Let the phone
   cool and charging resumes." Apple's live article (checked by the Phase 03
   Council on 2026-12-23) describes Optimised Battery Charging separately from
   software limiting above 80% when the phone is warm, and suggests moving the
   phone and charger to a cooler location; resumption is not unconditional.
   Confirm or revise the pending guide note and this outcome before sign-off.
2. **"Not supported" branch gap:** Apple's article also covers connecting
   directly without adapters and updating to the latest iOS for Not Supported /
   Not Certified alerts. Q `w` merges "Charges slowly / Not supported" into the
   same outlet/port/restart path, and Q `o` help repeats the guide's "cable into
   adapter" wording. As of 2026-12-26, Q `o` and Q `f` include an explicit
   "Still charges slowly / not supported" answer that routes to `limited`
   (never `ok`); direct-connection and latest-iOS guidance are still not steps in
   this flow or the inherited guide — keep as a known content gap / future
   revision, not a validated step.
3. **New short outcome/stop wording:** `stop`, `damaged`, `port`, `ok`,
   `limited`, `check`, `service`, stop notes, and "restart" phrasing are
   REPAIRIQ-authored summaries or plain-language rewrites. Confirm they remain
   conservative and consistent with Apple 108805 and `Rules.md`.
4. **Stop notes on Q `o`/`p`/`f`** are reused verbatim from the pending guide's
   `stopIf` strings; confirm they apply in the diagnostic context.

## Flows not published for the other 31 listed problems

At Phase 03 close only `diag-iphone13-charging` existed (32 problems without a
flow). The 2026-12-25 increment added `diag-galaxys23-charging` (below), so
`src/data/diagnostics-data.js` contains exactly 2 flows: `p-iphone13-port` and
`p-galaxys23-port`. No approved source record exists for diagnostic questions on
the other 31 problems, so none were created. Their problem pages state honestly
that no guided diagnostic questions are available yet and show no questions/outcomes.

## Phase 05 addendum (2026-12-24)

- **80% wording (P5-02):** guide note / outcome `p80` now reads "Move the phone and
  charger to a cooler location; charging may resume when the temperature drops."
  (supersedes the "let the phone cool / resumes" paraphrase in the trace above).
  Verifier still to confirm against live Apple wording (packet G9/D5).
- **Stop notes:** Q `d` now also carries guide Step 1 `stopIf` visibly (P5-14).
  Q `w` carries no stop note: adding one broke the Phase 03 landscape
  first-viewport assertion (`p3-landscape-844x390-usable`); rationale recorded in
  `docs/phase-05/findings-resolution.md` P5-14 for verifier decision (packet D10).
- Flow status remains `PENDING_VERIFICATION`; no branch was re-verified by Phase 05.

## Pending human verification actions

1. Confirm the verification owner's name and date in
   `docs/content/diagnostic-verification-register.md`.
2. Re-check every diagnostic question, answer label, stop note and outcome
   against the live Apple Support 108805 page and the existing guide.
3. Resolve the pending notes above and the guide's S-2 items.
4. Only after that sign-off may `status` for the flow change from
   `PENDING_VERIFICATION` to `VERIFIED`. An agent must never impersonate the
   verifier.


---

## Added diagnostic flow (2026-12-25): `diag-galaxys23-charging`

Status: **PENDING_VERIFICATION** — no human reviewer has approved questions, branches,
stop notes or outcomes. No branch is a confirmed diagnosis.

| Field | Value |
|---|---|
| Diagnostic flow ID | `diag-galaxys23-charging` |
| Device | Samsung Galaxy S23 (`samsung-galaxy-s23`) |
| Problem | Charging port issue (`p-galaxys23-port`) |
| Primary source | Samsung UK Support — "What to do if your Samsung Phone is not charging" (updated 28 May 2026), https://www.samsung.com/uk/support/mobile-devices/what-to-do-if-your-phone-is-not-charging/ (retrieved 2026-12-25) |
| Additional content | REPAIRIQ safety notes and the pending `guide-galaxys23-not-charging` wording; flow data in `src/data/diagnostics-data.js` |
| Verification status | **PENDING_VERIFICATION** |
| Verification owner | Human Project Owner / Content Verification Lead — **NAME CONFIRMATION REQUIRED** (`docs/content/diagnostic-verification-register.md`) |
| Graph shape | entry `s`; 4 questions (`s`, `c`, `w`, `d`), 6 outcomes (`stop`, `port`, `limited`, `ok`, `check`, `service`), 13 terminal answer paths, max 4 questions, no cycles |

### Claim trace

| Element | Wording | Source / trace |
|---|---|---|
| Q `s` | Any heat, swelling, smoke, sparks, burning smell, or liquid in the port? | REPAIRIQ harm-reduction stop screen (consistent with Rules.md §2); unsure is folded into the stop answer. |
| Q `c` | Is the cable, adapter, or charging port damaged, corroded, or wet? | Samsung: damaged or corroded ports/cables may cause slow charging or heat; approved accessories; REPAIRIQ wet-port stop note. |
| Q `w` | With an approved charger, another outlet, and room temperature, what happens? | Samsung: approved charger/cable, room-temperature charging, another outlet / connections. |
| Q `d` | Dry soft brush on loose port debris, restart, Samsung Members diagnostics? | Samsung: soft-brush port debris, reboot Power + Volume Down, Members > Support > Phone diagnostics. |
| Outcomes | stop / port / limited / ok / check / service | Stop outcomes do not push the guide; guide-linked outcomes (`limited`, `check`, `service`) link only to `p-galaxys23-port`, which exists. Short outcome copy is REPAIRIQ-authored and needs human confirmation. |

### Pending human verification actions

1. Confirm the verification owner's name and date in
   `docs/content/diagnostic-verification-register.md`.
2. Re-check every question, answer label, stop note and outcome against the live Samsung
   page and the pending Galaxy S23 guide.
3. Resolve any wording concerns before changing `status` in `src/data/diagnostics-data.js`
   from `PENDING_VERIFICATION` to `VERIFIED`. An agent must never impersonate the verifier.

## Addendum 2026-12-26 — iPhone guide gained Step 3 "Restart the iPhone"

- `guide-iphone13-wont-charge` now has **7 steps** (Step 3 Restart added from Apple
  118259; live-checked 2026-12-26). After the Council remediation below, the graph
  has 6 questions, 8 outcomes, **26 terminal paths**, max depth 6, no cycles.
- Reused guide strings were remapped so no help or stop note points at a stale step:
  Q `d` stop → guide Step 1 `stopIf`; Q `o` help/stop → Step 2; Q `p` help/stop →
  Step 4; Q `f` help → Step 5 + Step 6 + Step 7 instructions and Q `f` stop → Step 5
  `stopIf`. `scripts/phase03-unit-test.mjs` pins Q `f` help to all three instructions
  (`S[4]`, `S[5]`, `S[6]`).
- Flow remains **PENDING_VERIFICATION**. The verifier must re-check the Q `f` wording
  against the 7-step guide and its flagged step-order deviation
  (`docs/content/repair-source-record.md`).
- **2026-12-26 Council remediation (`diag-iphone13-charging`):**
  - Q `f` text is now "After a 30-minute charge, a force restart if needed, and
    another 30 minutes plugged in, does it now charge normally or turn on?" (names
    the force restart that Steps 5–7 actually contain; help still reuses Steps 5–7
    instructions and stop note Step 5 `stopIf`).
  - Q `o` and Q `f` `ok` answers now require "charges normally", and both gained a
    "Still charges slowly / not supported" answer routed to `limited`, so a phone
    showing slow/unsupported charging is never told it is "Charging normally again".
    Terminal paths: 22 → 26. `scripts/phase03-unit-test.mjs` pins the new answers,
    the slow routes and the Q `f` wording. Verifier to confirm the new answer labels
    and the `limited` routing.
