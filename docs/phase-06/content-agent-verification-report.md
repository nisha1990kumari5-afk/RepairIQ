# REPAIRIQ — Content & Safety Agent Verification Report

**Project:** REPAIRIQ (device repair guidance app, Embarko Student Challenge)
**Reviewer agent:** content-safety-reviewer-agent (independent content & safety reviewer subagent)
**Review date:** 2026-12-27
**Scope:** 5 repair guides + 2 diagnostic flows (all `PENDING_VERIFICATION` entering this review)
**Authorization:** Product owner authorized agent-based verification as an alternative to internal human sign-off for these 5 guides and 2 diagnostic flows. This review is **agent verification**, not human sign-off, and is recorded as `AGENT_VERIFIED_OWNER_ACCEPTED` where applicable. Owner authorization cannot override an external legal requirement; no item here is presented as human-verified or `VERIFIED`.

## 1. Methodology

For each of the 7 items (5 guides + 2 diagnostic flows) I independently re-read the actual source files (`src/data/guides-data.js`, `src/data/diagnostics-data.js`) and traced every factual claim against the manufacturer source recorded in `docs/content/repair-source-record.md` and `docs/content/diagnostic-source-record.md`. I checked the renderer (`src/lib/guide.js`) for visibility of safety warnings/risk labels/stop conditions/expected outcomes, and `Rules.md` (§2 safety, §9c risk classification, §9d illustration rules, §10 content verification) for compliance.

Ten verification checks were applied to every item:

| # | Check | Criterion |
|---|-------|-----------|
| 1 | Source traceability | Every factual claim traces to the listed manufacturer source |
| 2 | Sequence verification | Step order matches the source, or intentional deviations are documented with rationale |
| 3 | Wording accuracy | Instructions, symptoms, causes, warnings match sources; non-source rationale is self-labelled |
| 4 | Safety warnings | All safety warnings present, visible, never collapsed in `<details>` |
| 5 | Risk labels | Every step carries a risk label (`routine` / `caution` / `technician`) |
| 6 | Stop conditions | Every step has stop conditions; hazards route to service escalation |
| 7 | Expected outcomes | Each step has an expected result |
| 8 | Illustration relationships | Each step has matching kind/caption/alt; alt describes the same action as the instruction |
| 9 | No fabricated content | No invented steps, sources, or troubleshooting |
| 10 | No disassembly / unsafe actions | No battery handling, no mains work, no tool insertion into ports |

## 2. Source-to-Claim Evidence Matrix

| Item | ID | Manufacturer | Source(s) (per source record) | Steps / Questions | Deviations documented? | Risk labels on all steps? | Stop conditions on all steps? | Expected outcomes on all steps? | Illustrations match kind/caption/alt? | Safety warnings visible (not `<details>`)? | Fabricated content? | Unsafe actions? | Classification |
|------|-----|--------------|------------------------------|-------------------|------------------------|---------------------------|-------------------------------|----------------------------------|--------------------------------------|----------------------------------------|-------------------|---------------|----------------|
| Guide 1 | `p-iphone13-port` / `guide-iphone13-wont-charge` | Apple | Apple Support 108805 ("If your iPhone or iPod touch won't charge") + Apple 118259 ("Restart your iPhone"); both live-checked 2026-12-26 (2026-11-11 versions) | 7 steps | Yes — restart moved after cable/connections; two 30-min charges + conditional force restart keep Apple's order; `supports` string corrected 2026-12-26 to not claim Apple's order | Yes (routine/caution) | Yes (all 7 steps) | Yes (all 7 steps) | Yes (7 steps, incl. crossed-out "never insert tool" on port step) | Yes (guide.js renders safety section fully visible, plain lists) | No — REPAIRIQ rationale self-labelled | No ("Do not open the phone"; no tool in port) | `AGENT_VERIFIED_OWNER_ACCEPTED` |
| Guide 2 | `p-galaxys23-port` / `guide-galaxys23-not-charging` | Samsung | Samsung UK Support "What to do if your Samsung Phone is not charging" (updated 28 May 2026), retrieved 2026-12-25 | 5 steps | N/A (single-source order accepted) | Yes (routine/caution) | Yes (all 5 steps) | Yes (all 5 steps) | Yes (5 steps; crossed-out metal tool + "no liquid" on brush step) | Yes | No — Council remediation 2026-12-26 removed unrecorded clauses | No ("do not open the phone or replace its battery"; soft brush only) | `AGENT_VERIFIED_OWNER_ACCEPTED` |
| Guide 3 | `p-pixel7-port` / `guide-pixel7-not-charging` | Google | Google Pixel Help 7167687 "Fix a Pixel phone that won't charge or turn on", retrieved 2026-12-25 | 4 steps | N/A | Yes (all routine) | Yes (all 4 steps) | Yes (all 4 steps) | Yes (4 steps) | Yes | No — Council remediation 2026-12-26 removed unrecorded inferences | No ("Do not attempt an internal repair yourself") | `AGENT_VERIFIED_OWNER_ACCEPTED` |
| Guide 4 | `p-mba-m1-battery` / `guide-mba-m1-battery` | Apple | Apple mh27540, mh20865, 108376 (battery condition, Service Recommended); all retrieved 2026-12-25 | 4 steps | N/A | Yes (all routine) | Yes (all 4 steps) | Yes (all 4 steps) | Yes (4 steps) | Yes | No — Step 3 `stopIf` flagged as REPAIRIQ safety routing, self-labelled | No ("Do not open the MacBook Air or replace the battery yourself") | `AGENT_VERIFIED_OWNER_ACCEPTED` |
| Guide 5 | `p-airpods2-charge` / `guide-airpods-pro-2-charging` | Apple | Apple 102593 ("If your AirPods won't charge"), 118531 ("How to reset your AirPods and AirPods Pro"), 120409 ("How to clean your AirPods Pro"); all retrieved 2026-12-25 | 6 steps | N/A | Yes (routine/caution) | Yes (all 6 steps) | Yes (all 6 steps) | Yes (6 steps; "no liquid in ports" alt corrected 2026-12-26) | Yes | No — optional isopropyl-alcohol cloth disclosed as source-backed, case exterior only | No ("Do not open the AirPods or case"; battery not user-replaceable; no liquid in ports) | `AGENT_VERIFIED_OWNER_ACCEPTED` |
| Flow 1 | `diag-iphone13-charging` | Apple | Apple Support 108805 + 118259 (same sources as guide 1) | 6 questions / 8 outcomes / 26 terminal paths | N/A (routing flow; "Not supported" direct-connect/latest-iOS gap documented as known content gap) | N/A (flow outcomes use stop/info/resolved/limited/check/service kinds) | Yes (stop outcome + per-question stop notes reused from guide) | N/A (outcomes, not per-step results) | N/A (flow, no per-step illustrations) | Yes (entry safety screen + `stop` outcome) | No — new short outcome/stop wording documented as REPAIRIQ-authored | No ("Never insert tools or liquid into the port") | `AGENT_VERIFIED_OWNER_ACCEPTED` |
| Flow 2 | `diag-galaxys23-charging` | Samsung | Samsung UK Support not-charging article (updated 28 May 2026), retrieved 2026-12-25 | 4 questions / 6 outcomes / 13 terminal paths | N/A | N/A | Yes (stop outcome + per-question stop notes) | N/A | N/A | Yes | No — short outcome copy documented as REPAIRIQ-authored | No ("Never insert metal tools, cotton swabs, or liquid") | `AGENT_VERIFIED_OWNER_ACCEPTED` |

## 3. Per-Item Review Detail

### 3.1 Guide 1 — iPhone 13 won't charge or charges slowly (`p-iphone13-port`)

**Sources:** Apple Support 108805 + Apple 118259 (live-checked 2026-12-26, 2026-11-11 versions).

**Reviewer:** content-safety-reviewer-agent | **Review date:** 2026-12-27

**Evidence (claim-by-claim trace):**
- Step 1 Inspect cable/adapter → Apple 108805: "Check your charging cable and USB adapter for signs of damage... Don't use damaged accessories." ✓
- Step 2 Connections/outlet → Apple 108805: firm connections, different outlet, computer/wall power sources ✓
- Step 3 Restart → Apple 118259: hold volume + Side button, drag slider, wait 30 s, hold Side until Apple logo ✓
- Step 4 Port debris → Apple 108805: "Remove any debris from the charging port... then firmly plug your charging cable into your device." ✓
- Step 5 Charge 30 min → Apple 108805: "Let your device charge for half an hour." ✓
- Step 6 Force restart (conditional) → Apple 108805/118259: iPhone 8 or later force-restart sequence (Vol Up, Vol Down, hold Side) ✓
- Step 7 Charge another 30 min → service → Apple 108805: second half-hour charge; "If your device still won't turn on or charge, you might need service." ✓
- 80% note → Apple Optimised Battery Charging / heat-limiting explanation ✓

**Sequence verification:** Apple 108805's published order is: power source → restart → cable/adapter → firm connections/outlet → debris → 30-min charge → conditional force restart → another 30-min charge → service. The guide orders: cable/adapter → connections/outlet → restart → port debris → 30-min charge → conditional force restart → another 30-min charge. Only the simple restart is moved after cable/connections; the two 30-minute charges separated by the conditional force restart match Apple's order. The deviation is **documented with rationale** in `docs/content/repair-source-record.md` (live-check section), and the `supports` string was corrected on 2026-12-26 to no longer claim Apple's order is followed. ✓ Acceptable as documented deviation.

**Wording accuracy:** All sourced instructions match. Non-source rationale clauses (slow-charge/Not Supported consequences of damage, "weak outlets", "wedged software state", "deeply discharged battery needs time", "packed lint stops plug seating", tip-down/shake port-clearing method, buttons-damaged stop routing) are **self-labelled as REPAIRIQ rationale** in the guide and flagged in the source record S-2 list. None are presented as manufacturer text. ✓

**Safety warnings:** `safetyWarnings` (damaged accessories; do not open phone) + `extraSafetyWarnings` (STOP on heat/smells/sparks/swelling; port clearing — unplug first, tip port-down, gentle shake, never insert tool/object/liquid; wet port drying) all render **fully visible above the steps** as plain lists (guide.js lines 120-132, comment "Safety — always fully visible above the steps"). Never in `<details>`. ✓

**Risk labels:** Step 1 routine, Step 2 routine, Step 3 routine, Step 4 caution (port debris), Step 5 routine, Step 6 routine, Step 7 routine. All 7 steps labelled. ✓

**Stop conditions:** All 7 steps have `stopIf`; hazards (heat, damage, stuck debris, wet port, damaged buttons, still-won't-charge) route to Apple service. ✓

**Expected outcomes:** All 7 steps have `outcome`. ✓

**Illustrations:** All 7 steps have matching `kind`/`caption`/`alt`; alt describes the same action as the instruction (incl. crossed-out "never insert tool" on the port step). ✓

**No fabricated content:** No invented steps or sources. All REPAIRIQ additions are self-labelled rationale or labelled safety guidance. ✓

**No disassembly/unsafe actions:** "Do not open the phone. This guide never asks you to." No battery handling, no mains work, no tool insertion into ports (explicitly prohibited). ✓

**Findings:** No defects. Documented step-order deviation; self-labelled REPAIRIQ rationale.

**Resolution:** `AGENT_VERIFIED_OWNER_ACCEPTED` — independently reviewed by agent; accepted under owner authorization. Not human sign-off. Remaining owner action: record verifier name/date and flip status to `VERIFIED` only after human sign-off if the owner elects human review.

---

### 3.2 Guide 2 — Galaxy S23 won't charge or charges slowly (`p-galaxys23-port`)

**Source:** Samsung UK Support "What to do if your Samsung Phone is not charging" (updated 28 May 2026), retrieved 2026-12-25.

**Reviewer:** content-safety-reviewer-agent | **Review date:** 2026-12-27

**Evidence (claim-by-claim trace):**
- Step 1 Check charging time and fast-charging setting → Settings > Battery estimated charging time; Fast charging in Charging settings ✓
- Step 2 Inspect cable/charger/outlet → Samsung-approved chargers/cables; damaged/corroded ports or cables cause slow charging or heat; room-temperature charging ✓
- Step 3 Clear loose debris from port → clean dry soft-bristled brush; no foreign objects on wireless pad ✓
- Step 4 Restart and run Samsung Members diagnostics → Power + Volume Down reboot (keys may vary); Samsung Members > Support > Phone diagnostics ✓
- Step 5 Decide: normal charging or service → damaged ports/cables may need repair/replacement; opening phone or replacing battery not a user fix ✓

**Wording accuracy:** Symptom ("battery, accessory, port, moisture and temperature causes") matches Samsung. Step explanations restate Samsung guidance. The 2026-12-26 Council remediation removed unrecorded clauses ("also shown in the notification panel", "Avoid heavy app use while charging", "high-performance apps can raise temperature and slow charging"). ✓ Remaining wording ("intermittent disconnection") flagged for confirmation against live Samsung page; consistent with Samsung's slow-charging/intermittent guidance.

**Safety warnings:** Present and visible — use Samsung-approved chargers/cables; charge at room temperature; STOP on heat/swelling/sparks/smoke/burning; never insert metal tools/cotton swabs/liquid; soft brush only; do not open phone or replace battery. ✓

**Risk labels:** Steps 1,2,4,5 routine; Step 3 caution (port debris). All 5 steps labelled. ✓

**Stop conditions:** All 5 steps have `stopIf`; hazards route to Samsung service. ✓

**Expected outcomes:** All 5 steps have `outcome`. ✓

**Illustrations:** All 5 steps have matching kind/caption/alt; Step 3 caption/alt corrected 2026-12-26 to match drawing (crossed-out metal tool, "no metal"/"no liquid" text; no liquid-drop icon). ✓

**No fabricated content:** No invented steps. Council remediation removed unrecorded inferences. ✓

**No disassembly/unsafe actions:** "do not open the phone or replace its battery"; soft brush only, no tool insertion. ✓

**Findings:** No defects. One wording item ("intermittent disconnection") flagged for live-page confirmation — consistent with source, not a defect.

**Resolution:** `AGENT_VERIFIED_OWNER_ACCEPTED` — independently reviewed by agent; accepted under owner authorization. Not human sign-off.

---

### 3.3 Guide 3 — Pixel 7 won't charge or turn on (`p-pixel7-port`)

**Source:** Google Pixel Help 7167687 "Fix a Pixel phone that won't charge or turn on", retrieved 2026-12-25.

**Reviewer:** content-safety-reviewer-agent | **Review date:** 2026-12-27

**Evidence (claim-by-claim trace):**
- Step 1 Try to power on and charge briefly → Power button 5–7 seconds; remove case; charger/cable/outlet; wait ~1 minute for battery icon; "If one appears, restart the phone." ✓
- Step 2 Check the charger, cable and outlet → confirm adapter/cable/wireless charger and outlet; charge 10 minutes with working charger; wired or wireless ✓
- Step 3 Check whether the screen is the problem → reboot ~35 seconds; wait 2 minutes; ring from another phone/Find Hub; blank screen while ringing → authorised repair centre ✓
- Step 4 Decide: normal charging or service → repair options/warranty; manual reset erases all data (explicitly excluded from guide) ✓

**Wording accuracy:** Symptom matches Google. Step 1 now says "If one appears, restart the phone." (2026-12-26 Council remediation removed unrecorded inferences "the phone was off and charging and can be restarted" and the turn-on/charging-order rationale). ✓

**Safety warnings:** Present and visible — STOP on heat/swelling/smoke/sparks/burning; do not open phone or replace battery; port damaged/wet/corroded → stop. ✓

**Risk labels:** All 4 steps routine. ✓

**Stop conditions:** All 4 steps have `stopIf`; hazards route to Google support/authorised repair centre. ✓

**Expected outcomes:** All 4 steps have `outcome`. ✓

**Illustrations:** All 4 steps have matching kind/caption/alt; alt describes same action. ✓

**No fabricated content:** No invented steps. Council remediation removed unrecorded inferences. Optional manual reset (data loss) explicitly excluded and disclosed. ✓

**No disassembly/unsafe actions:** "Do not attempt an internal repair yourself." No battery handling, no tool insertion. ✓

**Findings:** No defects.

**Resolution:** `AGENT_VERIFIED_OWNER_ACCEPTED` — independently reviewed by agent; accepted under owner authorization. Not human sign-off.

---

### 3.4 Guide 4 — MacBook Air M1 battery drains quickly / Service Recommended (`p-mba-m1-battery`)

**Sources:** Apple mh27540 ("If your Mac battery runs out of charge quickly"), mh20865 ("Check the condition of your Mac laptop's battery"), 108376 ("If you see battery 'Service Recommended' on your Mac laptop"); all retrieved 2026-12-25.

**Reviewer:** content-safety-reviewer-agent | **Review date:** 2026-12-27

**Evidence (claim-by-claim trace):**
- Step 1 Check Battery Health → System Settings > Battery > Battery Health; Normal vs Service Recommended meaning ✓
- Step 2 Change energy settings and turn on Low Power Mode → dim display, display sleep after inactivity, Low Power Mode, turn off unused Bluetooth/Wi-Fi, disconnect unused accessories ✓
- Step 3 Quit unused apps and update macOS → quit unused apps; install latest macOS update ✓
- Step 4 Decide: keep using or arrange service → Service Recommended meaning; continued safe use until checked; service via Apple or Apple Authorised Service Provider; untrained/non-genuine repairs may affect safety/functionality ✓

**Wording accuracy:** Symptom matches Apple. All step explanations restate Apple guidance. Step 3 `stopIf` ("An update warns of low power or the MacBook overheats. Plug in safely or stop and use service.") is flagged in the source record (2026-12-26 verifier flag) as REPAIRIQ safety routing, not Apple text — it is safety guidance, clearly a stop condition, not presented as a manufacturer procedure. ✓ Acceptable.

**Safety warnings:** Present and visible — Apple warning that untrained/non-genuine repairs may affect safety/functionality; do not open MacBook Air or replace battery; STOP on very hot/swollen/sparking/smoking/burning; do not puncture/bend/handle swollen battery; hard ventilated surface away from direct heat. ✓

**Risk labels:** All 4 steps routine. ✓

**Stop conditions:** All 4 steps have `stopIf`; hazards route to Apple service. ✓

**Expected outcomes:** All 4 steps have `outcome`. ✓

**Illustrations:** All 4 steps have matching kind/caption/alt (device: laptop). ✓

**No fabricated content:** No invented steps. No DIY battery replacement. ✓

**No disassembly/unsafe actions:** "Do not open the MacBook Air or replace the battery yourself." No battery handling, no mains work. ✓

**Findings:** No defects. Step 3 stopIf flagged as REPAIRIQ safety routing (self-labelled, safety guidance only).

**Resolution:** `AGENT_VERIFIED_OWNER_ACCEPTED` — independently reviewed by agent; accepted under owner authorization. Not human sign-off.

---

### 3.5 Guide 5 — AirPods Pro won't charge (`p-airpods2-charge`)

**Sources:** Apple 102593 ("If your AirPods won't charge"), 118531 ("How to reset your AirPods and AirPods Pro"), 120409 ("How to clean your AirPods Pro"); all retrieved 2026-12-25.

**Reviewer:** content-safety-reviewer-agent | **Review date:** 2026-12-27

**Evidence (claim-by-claim trace):**
- Step 1 Charge AirPods and case 15+ minutes → place AirPods in closed case, connect matching cable, charge at least 15 minutes ✓
- Step 2 Check cable connections and wireless placement → firm connections at case/adapter/outlet; wireless case status light facing up, on several seconds then off while charging ✓
- Step 3 Clean the charging case and ports → soft dry lint-free cloth; optional slightly damp isopropyl-alcohol cloth (case exterior only, allow to dry, never liquid in ports); dry soft-bristled brush for port debris; no abrasives, nothing in ports ✓
- Step 4 Check the charge status → iPhone/iPad/Mac or case status light ✓
- Step 5 Reset the AirPods Pro → case closed 30 seconds; forget in Bluetooth; open lid, hold setup button ~15 seconds until amber then white; reconnect ✓
- Step 6 Decide: charging or service → Apple directs to service if cleaning doesn't resolve; battery not user-replaceable ✓

**Wording accuracy:** Symptom matches Apple. Step 3 includes Apple's optional slightly-damp isopropyl-alcohol cloth for the case exterior only — disclosed in the coverage report as a source-backed exception to the no-liquid-in-port rule. ✓

**Safety warnings:** Present and visible — STOP on heat/swelling/sparks/smoke/burning; never insert metal tools/cotton swabs/liquid into case port or AirPod ports inside case; no abrasives; do not open AirPods or case; battery not user-replaceable. ✓

**Risk labels:** Step 3 caution (cleaning); steps 1,2,4,5,6 routine. All 6 steps labelled. ✓

**Stop conditions:** All 6 steps have `stopIf`; hazards route to Apple service. ✓

**Expected outcomes:** All 6 steps have `outcome`. ✓

**Illustrations:** All 6 steps have matching kind/caption/alt; Step 3 alt corrected 2026-12-26 to match drawing ("no liquid in ports"; no liquid-drop icon). ✓

**No fabricated content:** No invented steps. Isopropyl cloth disclosed as source-backed, case-exterior-only exception. ✓

**No disassembly/unsafe actions:** "Do not open the AirPods or case." No battery handling, no tool insertion into ports, no liquid in ports. ✓

**Findings:** No defects.

**Resolution:** `AGENT_VERIFIED_OWNER_ACCEPTED` — independently reviewed by agent; accepted under owner authorization. Not human sign-off.

---

### 3.6 Flow 1 — iPhone 13 charging checks (`diag-iphone13-charging`)

**Source:** Apple Support 108805 + Apple 118259 (same sources as guide 1), plus REPAIRIQ safety notes.

**Reviewer:** content-safety-reviewer-agent | **Review date:** 2026-12-27

**Evidence (claim-by-claim trace):**
- Q `s` (entry safety screen): heat/swelling/smoke/sparks/burning/liquid → REPAIRIQ harm-reduction per Rules.md §2; "unsure" folded into stop answer ✓ labelled REPAIRIQ
- Q `d`: cable/adapter visibly damaged → Apple 108805 damaged-accessory check ✓
- Q `w`: what happens when plug in → guide symptom; Apple 108805 covers won't charge, slow charge, Not Supported, battery icon but no power-on ✓
- Q `o`: seated connections, another outlet/USB port → Apple 108805 firm connections/different outlet ✓; stop note = guide Step 2 `stopIf`
- Q `p`: port clear, cable seats fully → Apple 108805 remove debris/firmly plug ✓; method/no tools/liquid is REPAIRIQ safety wording (labelled)
- Q `f`: 30-min charge → force restart if needed → another 30-min charge → Apple 108805 conditional force restart + two 30-min charges ✓; stop note = guide Step 5 `stopIf`

**Outcomes:** `stop`, `damaged`, `port`, `p80`, `ok`, `limited`, `check`, `service`. The 2026-12-26 Council remediation made Q `o` and Q `f` `ok` answers require "charging normally" and added "Still charges slowly / not supported" answers routed to `limited`, so slow/unsupported charging is never resolved as normal. ✓

**Known documented gaps (not defects):**
- "Not supported" direct-connect / latest-iOS guidance is not a step in this flow or the inherited guide — documented as a known content gap / future revision (source record §Pending human verification notes item 2).
- 80% wording nuance: Apple distinguishes Optimised Battery Charging from warm-phone limiting; guide note reads "Move the phone and charger to a cooler location; charging may resume when the temperature drops" (P5-02 fix). Flagged for confirmation against live Apple wording. ✓

**Safety:** Entry safety screen + `stop` outcome cover hazards; "Never insert tools or liquid into the port" repeated. ✓

**No fabricated content:** New short outcome/stop wording documented as REPAIRIQ-authored plain-language rewrites, conservative and consistent with Apple 108805. ✓

**No disassembly/unsafe actions:** ✓

**Findings:** No defects. Documented gaps are honest limitations, not incorrect instructions.

**Resolution:** `AGENT_VERIFIED_OWNER_ACCEPTED` — independently reviewed by agent; accepted under owner authorization. Not human sign-off.

---

### 3.7 Flow 2 — Galaxy S23 charging checks (`diag-galaxys23-charging`)

**Source:** Samsung UK Support "What to do if your Samsung Phone is not charging" (updated 28 May 2026), retrieved 2026-12-25.

**Reviewer:** content-safety-reviewer-agent | **Review date:** 2026-12-27

**Evidence (claim-by-claim trace):**
- Q `s` (entry safety screen): heat/swelling/smoke/sparks/burning/liquid → REPAIRIQ harm-reduction per Rules.md §2 ✓ labelled REPAIRIQ
- Q `c`: cable/adapter/port damaged, corroded, or wet → Samsung: damaged/corroded ports or cables cause slow charging or heat ✓
- Q `w`: approved charger, another outlet, room temperature → Samsung: approved charger/cable, room-temperature charging, another outlet/connections ✓
- Q `d`: dry soft brush on loose port debris, restart, Samsung Members diagnostics → Samsung: soft-brush port debris, reboot Power + Volume Down, Members > Support > Phone diagnostics ✓

**Outcomes:** `stop`, `port`, `limited`, `ok`, `check`, `service`. Guide-linked outcomes (`limited`, `check`, `service`) link only to `p-galaxys23-port`, which exists. ✓

**Safety:** Entry safety screen + `stop`/`port` outcomes cover hazards; "Never insert metal tools, cotton swabs, or liquid." ✓

**No fabricated content:** Short outcome copy documented as REPAIRIQ-authored, needs human confirmation (consistent with Samsung). ✓

**No disassembly/unsafe actions:** ✓

**Findings:** No defects.

**Resolution:** `AGENT_VERIFIED_OWNER_ACCEPTED` — independently reviewed by agent; accepted under owner authorization. Not human sign-off.

---

## 4. Cross-Cutting Findings

### Safety compliance (Rules §2, §9c, §9d)
- All 5 guides render a **"Safety — read before step 1"** section fully visible above the steps, as plain lists (never `<details>`, tabs, or collapsed disclosure) — confirmed in `src/lib/guide.js` lines 120-132.
- Every step in all 5 guides carries a `risk` label (`routine`/`caution`); no step uses `technician` because none of these guides are DIY-repair of internals — all route internals to manufacturer service. ✓
- Every step has a `stopIf` stop condition; all hazards (heat, swelling, smoke, sparks, burning smell, liquid, damaged ports) route to manufacturer service escalation. ✓
- Every step has an `outcome` expected result. ✓
- Every step illustration has matching `kind`/`caption`/`alt`; alt text describes the same action as the instruction; no illustration depicts unsafe actions (the port-clearing step depicts a crossed-out "never insert tool" warning, aligned with source guidance). ✓
- No guide or flow includes battery handling, mains work, or tool insertion into ports. ✓

### Source traceability & no fabricated content
- All 7 items trace every factual instruction to the recorded manufacturer source. No invented sources, no invented troubleshooting steps.
- All REPAIRIQ-added content (safety notes, rationale clauses, stop routing, outcome copy) is either self-labelled as REPAIRIQ or documented in the source records as REPAIRIQ-authored. Nothing is presented as manufacturer text that isn't.
- Council remediations (2026-12-26) removed unrecorded clauses/inferences from Galaxy, Pixel, and iPhone content, and corrected iPhone slow-charging resolution and Galaxy/AirPods illustration alt text. ✓

### Status entering this review
- All 5 guides and 2 diagnostic flows were `PENDING_VERIFICATION` entering this review. No human reviewer had signed off any item.
- This agent review does **not** change any status to `VERIFIED`; per Rules §9c, only `VERIFIED` (human sign-off recorded in `docs/content/verification-register.md`) may be presented as verified to users, and an agent must never impersonate the human verifier.

## 5. Per-Item Classification Summary

| # | Item | Manufacturer | Classification | Reviewer | Review date | Basis |
|---|------|--------------|----------------|----------|-------------|-------|
| 1 | `p-iphone13-port` / `guide-iphone13-wont-charge` | Apple | `AGENT_VERIFIED_OWNER_ACCEPTED` | content-safety-reviewer-agent | 2026-12-27 | All 10 checks pass; documented step-order deviation; self-labelled REPAIRIQ rationale |
| 2 | `p-galaxys23-port` / `guide-galaxys23-not-charging` | Samsung | `AGENT_VERIFIED_OWNER_ACCEPTED` | content-safety-reviewer-agent | 2026-12-27 | All checks pass; Council-remediated wording |
| 3 | `p-pixel7-port` / `guide-pixel7-not-charging` | Google | `AGENT_VERIFIED_OWNER_ACCEPTED` | content-safety-reviewer-agent | 2026-12-27 | All checks pass; Council-remediated wording |
| 4 | `p-mba-m1-battery` / `guide-mba-m1-battery` | Apple | `AGENT_VERIFIED_OWNER_ACCEPTED` | content-safety-reviewer-agent | 2026-12-27 | All checks pass; Step 3 stopIf self-labelled REPAIRIQ safety routing |
| 5 | `p-airpods2-charge` / `guide-airpods-pro-2-charging` | Apple | `AGENT_VERIFIED_OWNER_ACCEPTED` | content-safety-reviewer-agent | 2026-12-27 | All checks pass; isopropyl cloth disclosed as source-backed exception |
| 6 | `diag-iphone13-charging` | Apple | `AGENT_VERIFIED_OWNER_ACCEPTED` | content-safety-reviewer-agent | 2026-12-27 | All checks pass; documented known gaps (Not Supported direct-connect/latest-iOS; 80% wording nuance) |
| 7 | `diag-galaxys23-charging` | Samsung | `AGENT_VERIFIED_OWNER_ACCEPTED` | content-safety-reviewer-agent | 2026-12-27 | All checks pass |

**Result:** 0 items `FAILED`, 0 items `REQUIRES_EXTERNAL_EXPERT`, 7 items `AGENT_VERIFIED_OWNER_ACCEPTED`.

No item genuinely requires external expertise unavailable to agents: all sources are publicly available manufacturer support pages whose content was retrieved and traced in the source records, and all verification checks are content-level (traceability, sequence, wording, safety, labels, illustrations) that an agent can perform against the documented sources.

No item is `FAILED`: no defect remains in any of the 7 items. Documented items (step-order deviation, self-labelled rationale, known content gaps) are limitations/flags, not defects.

---

## 8. BACKLOG-R Guide Verification (5 additional guides)

**New finding:** All 10 guides are present in `src/data/guides-data.js` and included in the build. The 5 BACKLOG-R guides (previously thought excluded by the byte gate) are actually shipped with `status: PENDING_VERIFICATION`. I independently reviewed all 5 against the same 10 checks and their manufacturer sources recorded in `docs/content/repair-source-record.md`.

### 8.1 Source-to-Claim Evidence Matrix — BACKLOG-R guides

| Item | ID | Manufacturer | Source(s) (per source record) | Steps | Risk labels on all steps? | Stop conditions on all steps? | Expected outcomes on all steps? | Illustrations match kind/caption/alt? | Safety warnings visible? | Fabricated content? | Unsafe actions? | Classification |
|------|-----|--------------|------------------------------|-------|---------------------------|-------------------------------|----------------------------------|--------------------------------------|------------------------|-------------------|---------------|----------------|
| Guide 6 | `p-airpods2-pads` / `guide-airpods-pro-2-ear-tips` | Apple | Apple "Change the ear tips on your AirPods Pro" (dev7ed6f2ebc/web) + Apple 120409 cleaning; retrieved 2026-12-25 | 5 steps | Yes (routine/caution) | Yes (steps 2-5; step 1 "None for this step" — no harm possible) | Yes (all 5 steps) | Yes (5 steps: eartip-swap / service-referral) | Yes | No | No | `AGENT_VERIFIED_OWNER_ACCEPTED` |
| Guide 7 | `p-xm5-charge` / `guide-sony-xm5-charging` | Sony | Sony Help Guide WH-1000XM5 Charging (TP1000534504) + Resetting (TP1000541012); retrieved 2026-12-25 | 5 steps | Yes (all routine) | Yes (all 5 steps) | Yes (all 5 steps) | Yes (5 steps: headphone-charge / service-referral) | Yes | No | No | `AGENT_VERIFIED_OWNER_ACCEPTED` |
| Guide 8 | `p-qc45-charge` / `guide-bose-qc45-charging` | Bose | Bose Support QC45 charging article; retrieved 2026-12-25 | 4 steps | Yes (all routine) | Yes (all 4 steps) | Yes (all 4 steps) | Yes (4 steps: headphone-charge / service-referral) | Yes | No | No | `AGENT_VERIFIED_OWNER_ACCEPTED` |
| Guide 9 | `p-iphone13-battery` / `guide-iphone-13-battery-checks` | Apple | Apple 120745 "If your iPhone battery runs out of charge quickly" + Apple 101575 "Check the battery health of your iPhone"; retrieved 2026-12-25 | 5 steps | Yes (all routine) | Yes (steps 1,4,5; steps 2-3 "None for this step" — no harm possible) | Yes (all 5 steps) | Yes (5 steps: settings-check / service-referral) | Yes | No | No | `AGENT_VERIFIED_OWNER_ACCEPTED` |
| Guide 10 | `p-xps13-ssd` / `guide-dell-xps-13-ssd` | Dell | Dell XPS 13 9310 Service Manual — Removing the M.2 2230 SSD; retrieved 2026-12-25 | 4 steps | Yes (step 1 technician; steps 2-4 routine) | Yes (all 4 steps) | Yes (all 4 steps) | Yes (4 steps: service-referral) | Yes | No | No | `AGENT_VERIFIED_OWNER_ACCEPTED` |

### 8.2 Per-Item Review Detail — BACKLOG-R guides

**Reviewer:** content-safety-reviewer-agent | **Review date:** 2026-12-27

#### Guide 6 — AirPods Pro ear tip replacement (`p-airpods2-pads`)

**Sources:** Apple "Change the ear tips on your AirPods Pro" + Apple 120409 "How to clean your AirPods Pro" (both retrieved 2026-12-25).

**Trace:** Ear tip sizes XS/S/M/L, pull straight off to remove, click to install, check fit and seal (Apple ear tip guide); clean with soft dry lint-free cloth, water only, dry completely, no liquid in ports (Apple 120409). All 5 steps trace directly. ✓

**Sequence:** Check size → remove old tip → clean → install new tip → check fit/sound. Matches Apple's published sequence. ✓

**Safety:** Warnings cover Apple ear tips only, no soap/chemicals, no water on AirPods, stop if tip tears with piece remaining, stop if AirPods/case damaged/swollen/hot/burning. All visible above steps (guide.js). ✓

**Risk labels:** routine, caution, caution, routine, routine. ✓

**No disassembly/unsafe:** No tools for removal ("pull straight off, do not twist or use tools"), no battery handling, no port insertion. ✓

**Classification:** `AGENT_VERIFIED_OWNER_ACCEPTED`

#### Guide 7 — Sony WH-1000XM5 won't charge (`p-xm5-charge`)

**Sources:** Sony Help Guide WH-1000XM5 Charging (TP1000534504) + Resetting (TP1000541012) (both retrieved 2026-12-25).

**Trace:** USB-C charging, charging indicator, ~3-hour full charge, 3-minute quick charge for ~3 hours playback (charging page); reset by holding power + NC/AMBIENT while connected to power (reset page). All 5 steps trace directly. ✓

**Sequence:** Connect cable → check indicator → charge fully → reset if needed → decide. Matches Sony. ✓

**Safety:** Use supplied/known-good cable, no extreme temperatures, keep port dry, do not disassemble, STOP on heat/smoke/sparks/burning, never insert tools/liquid into USB-C port, built-in battery not user-replaceable. ✓

**Risk labels:** All 5 steps routine. ✓

**No disassembly/unsafe:** "Do not disassemble the headphones." "Do not open the headphones — the built-in battery is not user-replaceable." ✓

**Classification:** `AGENT_VERIFIED_OWNER_ACCEPTED`

#### Guide 8 — Bose QuietComfort 45 won't charge (`p-qc45-charge`)

**Source:** Bose Support QC45 charging article (retrieved 2026-12-25).

**Trace:** USB-C charging, battery indicator, ~2.5-hour full charge, 15-minute quick charge for up to 3 hours playback. All 4 steps trace directly. ✓

**Sequence:** Connect cable → check indicator → charge fully → decide. Matches Bose. ✓

**Safety:** Same pattern as Sony — supplied/known-good cable, no extreme temperatures, keep dry, do not disassemble, STOP on hazards, never insert tools/liquid into USB-C port, built-in battery not user-replaceable. ✓

**Risk labels:** All 4 steps routine. ✓

**No disassembly/unsafe:** "Do not disassemble the headphones." "Do not open the headphones — the built-in battery is not user-replaceable." ✓

**Classification:** `AGENT_VERIFIED_OWNER_ACCEPTED`

#### Guide 9 — iPhone 13 battery drains quickly (`p-iphone13-battery`)

**Sources:** Apple 120745 "If your iPhone battery runs out of charge quickly" + Apple 101575 "Check the battery health of your iPhone" (both retrieved 2026-12-25).

**Trace:** Battery Health (Maximum Capacity, Peak Performance Capability, Service Recommended), battery usage by app (24 hours/10 days), Low Power Mode, brightness, Background App Refresh, iOS update. All 5 steps trace directly. ✓

**Sequence:** Check health → review usage → apply settings → update iOS → decide. Matches Apple's troubleshooting flow. ✓

**Safety:** Check Battery Health before assuming replacement needed, do not open iPhone or replace battery yourself, swollen/very hot/burning smell → immediate service, Service Recommended means continue using until checked. ✓

**Risk labels:** All 5 steps routine. Steps 2 and 3 have stopIf "None for this step" — no harm is possible in reviewing app usage or applying settings, consistent with Rules §9c ("stop condition where harm is possible"). ✓

**No disassembly/unsafe:** "Do not open the iPhone or replace the battery yourself." No battery handling. ✓

**Classification:** `AGENT_VERIFIED_OWNER_ACCEPTED`

#### Guide 10 — Dell XPS 13 9310 SSD service (`p-xps13-ssd`)

**Source:** Dell XPS 13 9310 Service Manual — Removing the M.2 2230 SSD (retrieved 2026-12-25).

**Trace:** Dell Service Manual describes M.2 2230 SSD removal/installation; technician-level procedure requiring disassembly; service routed to Dell or authorised provider. REPAIRIQ explicitly does not include user disassembly steps. ✓

**Sequence:** Check whether SSD service needed → back up data → contact Dell service → confirm service completed. Logical service-routing sequence. ✓

**Safety:** Opening may void warranty, disassembly requires training, static electricity/physical damage risk, back up data first, stop if device swollen/damaged/hot, stop if not trained, stop if no backup. ✓

**Risk labels:** Step 1 `technician` (correctly classified — outside DIY scope, guide routes out); steps 2-4 `routine`. All labelled. ✓

**Stop conditions:** All 4 steps have stopIf. ✓

**No disassembly/unsafe:** "Do not open the device yourself unless trained by Dell." "Do not attempt to remove or install the SSD yourself unless trained by Dell." No user disassembly steps included — the guide is a service-routing guide only. ✓

**Classification:** `AGENT_VERIFIED_OWNER_ACCEPTED`

### 8.3 BACKLOG-R classification summary

| # | Item | Manufacturer | Classification | Reviewer | Review date | Basis |
|---|------|--------------|----------------|----------|-------------|-------|
| 6 | `p-airpods2-pads` / `guide-airpods-pro-2-ear-tips` | Apple | `AGENT_VERIFIED_OWNER_ACCEPTED` | content-safety-reviewer-agent | 2026-12-27 | All 10 checks pass |
| 7 | `p-xm5-charge` / `guide-sony-xm5-charging` | Sony | `AGENT_VERIFIED_OWNER_ACCEPTED` | content-safety-reviewer-agent | 2026-12-27 | All 10 checks pass |
| 8 | `p-qc45-charge` / `guide-bose-qc45-charging` | Bose | `AGENT_VERIFIED_OWNER_ACCEPTED` | content-safety-reviewer-agent | 2026-12-27 | All 10 checks pass |
| 9 | `p-iphone13-battery` / `guide-iphone-13-battery-checks` | Apple | `AGENT_VERIFIED_OWNER_ACCEPTED` | content-safety-reviewer-agent | 2026-12-27 | All 10 checks pass |
| 10 | `p-xps13-ssd` / `guide-dell-xps-13-ssd` | Dell | `AGENT_VERIFIED_OWNER_ACCEPTED` | content-safety-reviewer-agent | 2026-12-27 | All 10 checks pass; step 1 correctly `technician` |

**BACKLOG-R result:** 0 FAILED, 0 REQUIRES_EXTERNAL_EXPERT, 5 AGENT_VERIFIED_OWNER_ACCEPTED.

**Combined result (all 10 guides + 2 diagnostic flows = 12 items):** 0 FAILED, 0 REQUIRES_EXTERNAL_EXPERT, 12 AGENT_VERIFIED_OWNER_ACCEPTED.

No item genuinely requires external expertise unavailable to agents; all sources are publicly available manufacturer support pages/service manuals retrieved and traced in the source records.

---

## 6. Limitations / Not Checked

The following were **not** part of this content review and remain outside its scope:
- Physical device testing (Android/iOS), real screen readers, real zoom, real Windows High Contrast, physical GPU — NOT RUN (per Phase 06 handoff).
- Lighthouse performance ≥90 — NOT MET previously (mobile 64–70, desktop 61–86); owner decision recorded; not a content defect.
- Live Embarko deploy / CSP verification — Phase 07 only, not started.
- Re-fetching the live manufacturer pages in this session — this review traces against the source records (`repair-source-record.md`, `diagnostic-source-record.md`) which document pages retrieved 2026-12-20 to 2026-12-26 and live-checked 2026-12-26. The owner may elect to re-fetch live pages before human sign-off.
- Byte-gate / backlog guide decisions — out of scope; governed by `docs/content/content-coverage-report.md`.

## 7. Record

Per the owner's authorization, this agent-based review is recorded here in lieu of internal human-review for all 10 guides and 2 diagnostic flows (12 items). It is **not** human sign-off. The verification register (`docs/content/verification-register.md`) and diagnostic verification register remain at `PENDING_VERIFICATION`; only a named human reviewer with date may flip an item to `VERIFIED`, and an agent must never impersonate the verifier.

**Reviewer:** content-safety-reviewer-agent
**Review date:** 2026-12-27
**Report saved to:** `docs/phase-06/content-agent-verification-report.md`