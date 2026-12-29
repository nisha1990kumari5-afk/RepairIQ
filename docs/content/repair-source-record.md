# Repair Source Record

## Primary source (retrieved in full, 2026-12-20)
- **Title**: If your iPhone or iPod touch won't charge
- **Publisher**: Apple Support (official manufacturer documentation)
- **URL**: https://support.apple.com/en-us/108805
- **Published**: November 11, 2026 (as shown on page)
- **Retrieval**: direct fetch this session; full text captured in session log.

### Claim-by-claim trace (source → guide step)
| Guide step | Source statement |
|---|---|
| 1 Inspect cable/adapter | "Check your charging cable and USB adapter for signs of damage, like breakage or bent prongs. Don't use damaged accessories." |
| 2 Connections/outlet | "check for firm connections between your charging cable, USB wall adapter, and wall outlet… or try a different outlet"; power sources incl. computer/wall outlet |
| 3 Restart (simple) | "Restart your iPhone or iPod touch" (108805 links to Apple article 118259, "Restart your iPhone", https://support.apple.com/en-us/118259: hold either volume button and the Side button until the power-off slider appears, drag it, wait 30 seconds, hold the Side button until the Apple logo appears; both pages live-checked 2026-12-26). |
| 4 Port debris | "Remove any debris from the charging port on the bottom of your device, then firmly plug your charging cable into your device." |
| 5 Charge 30 min | "Let your device charge for half an hour." |
| 6 Force restart (conditional) | "If your device still won't turn on or if the screen displays a battery icon, force your device to restart. iPhone 8 or later…: Press and quickly release volume up… volume down… press and hold the side button until the Apple logo appears." |
| 7 Charge 30 min → service | "Let your device charge for another half hour." / "If your device still won't turn on or charge, you might need service." |
| 80% note | Optimised Battery Charging / heat limiting charging above 80% section |

### Step order — live check 2026-12-26 (order deviation flagged for human verifier)
Apple 108805 (2026-11-11 version) and Apple 118259 were re-fetched live on
2026-12-26. Apple 108805 orders its checks:
1 power source, 2 restart, 3 cable/adapter damage, 4 firm connections/outlet,
5 debris + firmly plug, 6 charge 30 min, 7 conditional force restart (Vol Up,
Vol Down, hold Side), 8 charge another 30 min, then service.

The guide has **7 steps** in this order: 1 cable/adapter, 2 connections/outlet,
3 restart, 4 port debris, 5 charge 30 min, 6 conditional force restart,
7 charge another 30 min and decide. It performs Apple's checks but moves **only
the simple restart** after cable/adapter and connections/outlet; the two
30-minute charges with the conditional force restart between them keep Apple's
order. So **Apple's exact step order is not followed**. The source `supports` string was corrected on 2026-12-26
(it had wrongly claimed Apple's order was followed). On the same date:
- Step 5 explanation no longer says Apple waits before a restart; it now reads
  "A deeply discharged battery can need time before it responds. Give the phone
  the full half hour plugged in before judging whether these checks worked."
  (first sentence is REPAIRIQ rationale; second restates the sourced wait).
- Step 7 explanation now ties the second 30-minute charge to the conditional
  force restart, matching Apple's order.
- Step 3 `stopIf` now says a frozen phone that will not restart normally should
  continue to the force-restart step "or stop and use service if unsure".
  Apple 118259 states "If your device is frozen or unresponsive, force restart
  your device."; the "or stop and use service if unsure" clause is REPAIRIQ
  uncertainty routing, flagged for the verifier.
The human verifier must confirm whether this step order is acceptable or ask
for a reorder. Docs and tests were re-run against this text (see `docs/content/test-report.md`).

### REPAIRIQ-added safety guidance (NOT Apple text, labelled in guide)
No liquid / no metal tools in port; stop on heat, sparks, swelling,
burning smell; wet port drying; stop if debris is deep/stuck.
Rationale: conservative harm-reduction consistent with Rules.md §2.
These need human-reviewer confirmation like everything else.

### Access notes
Older Apple ID HT204347 now redirects to an unrelated page (verified
2026-12-20); the current canonical article was found via Apple's own
support search as 108805. Apple returns HTTP 429 to some automated
clients; the fetch tool retrieved the page successfully.

## Pending human verification notes (Council S-2)

Guide status remains **PENDING_VERIFICATION**; guide data, steps and status were
not changed by the post-Council documentation pass. The following rationale
statements inside `src/data/guides.js` are REPAIRIQ wording that is not a
direct quotation of Apple Support 108805 and was flagged by the Council (S-2).
The human verifier should re-check each against the live Apple page and either
confirm it as reasonable explanation, label it as REPAIRIQ guidance, or revise
it before sign-off:

| Location (`src/data/guides-data.js`, line 3) | Statement to confirm | Why flagged |
|---|---|---|
| Step 1 explanation | "A damaged accessory can charge slowly, not charge at all, or trigger Not Supported alerts." | Apple's source says not to use damaged accessories; the slow-charge / Not Supported consequences are REPAIRIQ rationale. |
| Step 2 explanation | "Loose connections and weak outlets can prevent charging, and swapping the outlet rules them out without tools." (Phase 05 P5-03 removed the earlier "among the most common causes" frequency claim; confirm current wording.) | Outlet swap is sourced; the "weak outlets" rationale is REPAIRIQ wording. |
| Step 3 explanation | "This is Apple's published restart sequence for iPhone X, 11, 12, 13 and later (article 118259). A restart clears a wedged software state that can block charging. (REPAIRIQ rationale for that last clause.)" | Restart sequence is sourced (118259); "wedged software state" is REPAIRIQ rationale and is self-labelled in the guide. Confirm the label/wording. |
| Step 3 `stopIf` | "The phone is frozen and will not restart normally — continue to the force-restart step later in this guide, or stop and use service if unsure." | Apple 118259 says a frozen or unresponsive device should be force-restarted; "or stop and use service if unsure" is REPAIRIQ uncertainty routing (rewritten 2026-12-26). |
| Step 4 instruction | "Tip the phone port-down over a soft surface and gently shake out any loose debris." | Apple says to remove debris from the port; the tip-down/shake method is REPAIRIQ's added method wording (and overlaps the safety guidance). |
| Step 4 explanation | "Packed lint can also stop the plug seating fully." | Apple lists debris; the "packed lint stops the plug seating" mechanism is REPAIRIQ rationale. |
| Step 4 explanation (first sentence) | "Apple lists a dirty charging port as a cause of both charging failures and Not Supported alerts." | Sourced: Apple 108805 lists debris removal and says a dirty or damaged charging port might cause unsupported-accessory alerts; confirm wording. |
| Step 5 explanation | "A deeply discharged battery can need time before it responds. Give the phone the full half hour plugged in before judging whether these checks worked." | Second sentence restates Apple's 30-minute wait; the "deeply discharged battery needs time" rationale is REPAIRIQ wording (rewritten 2026-12-26). |
| Step 6 `stopIf` | "Buttons are physically damaged or stuck. Skip to the final step and plan service." | REPAIRIQ safety routing; not Apple text. |
| Step 7 explanation | "After the conditional force restart, Apple's sequence gives the battery a second 30-minute charge before concluding service is needed." | Restates Apple 108805's second half-hour charge; confirm wording (rewritten 2026-12-26). |

Also confirm the REPAIRIQ-added safety guidance above, and record the reviewer
name + date in `docs/content/verification-register.md`. Only after that human
sign-off may `status` in `src/data/guides.js` move off `PENDING_VERIFICATION`.

## Phase 05 addendum (2026-12-24) — wording revisions since the table above

- **P5-02 (80% note):** `guides.js` note now reads "Move the phone and charger to a
  cooler location; charging may resume when the temperature drops." (previously
  unconditional "Let the phone cool and charging resumes"). Still `PENDING_VERIFICATION`;
  verifier to confirm against live Apple wording (packet G9).
- **P5-03 (Step 2):** frequency claim removed (row above updated to current text).
- **Additional verifier items found by Phase 05 Council (content dimension):**
  "A deeply discharged battery can need time before it responds" (now Step 5
  explanation; formerly Step 4 before the 2026-12-26 restart step was inserted)
  is REPAIRIQ rationale (confirm/label); the force-restart step is applied
  conditionally in the current guide (Step 6) — confirm wording and placement
  against live Apple 108805; symptom elements (battery icon but no power-on;
  Not Supported alert) are covered by the diagnostic record and live page —
  confirm guide symptom wording.
- **2026-12-26 note:** guide data now lives in `src/data/guides-data.js`; the
  Step 3 restart row (Apple 118259), Step 3 stopIf rewrite, Step 5/7 explanation
  rewrites and source-order correction are recorded in the live-check section
  above and in `docs/content/verification-register.md`. Status unchanged
  (`PENDING_VERIFICATION`).
- **2026-12-26 Council remediation (slow-charging resolution):** Step 7
  instruction/stopIf, `expectedResult`, Step 7 outcome, and Step 7 illustration
  caption/alt now say "charging normally" so a phone that turns on but still
  charges slowly / reports Not Supported is not treated as resolved normal.
  The diagnostic flow's slow/unsupported branches route to `limited` (see
  `docs/content/diagnostic-source-record.md`). Human verifier to confirm wording.
- "Do not open the phone" prerequisite moved into always-visible safety warnings
  (Phase 05 remediation). Guide data changed in Phase 05 only as recorded here and
  in `docs/phase-05/findings-resolution.md`; status unchanged.


---

## Added guide sources (retrieved 2026-12-25)

All pages below were retrieved in this session (Firecrawl / direct HTTP fetch) and
checked against the wording used in `src/data/guides-data.js`. No source text is
reproduced as-is; guide wording is original and every factual instruction stays within
the claim trace below. All added guides remain **PENDING_VERIFICATION**.

### `p-galaxys23-port` — Samsung Galaxy S23
- Source: Samsung UK Support — "What to do if your Samsung Phone is not charging"
  (updated 28 May 2026), https://www.samsung.com/uk/support/mobile-devices/what-to-do-if-your-phone-is-not-charging/ (retrieved 2026-12-25).
- Trace: Settings > Battery estimated charging time; Fast charging in Settings > Battery >
  Charging settings (normal charger not fast; wireless fast needs a fast wireless charger);
  room-temperature charging; Samsung-approved chargers/cables; damaged/corroded ports or
  cables cause slow charging or heat; soft-brush debris removal from the charging port and
  no foreign objects on a wireless pad; reboot with Power + Volume Down (keys may vary);
  Samsung Members > Support > Get started > Battery status / Cable charging / Wireless
  charging; repair booking. Samsung does not specify metal tools or liquids in the port —
  REPAIRIQ's "never metal/liquid, stop if deep/stuck/bent/wet" wording is a labelled
  safety note, not Samsung text.
- **2026-12-26 Council remediation:** the unrecorded clauses "also shown in the
  notification panel", "Avoid heavy app use while charging" and "high-performance apps
  can raise temperature and slow charging" were removed from the guide. Step 2 now says
  approved accessories and room temperature matter and damaged/corroded parts can cause
  slow charging or intermittent disconnection. Step 3 caption and alt were corrected to
  match the drawing (crossed-out metal tool plus "No metal" / "No liquid" text; there
  is no liquid-drop icon). Human verifier to confirm the remaining wording
  ("intermittent disconnection") against the live Samsung page.

### `p-pixel7-port` — Google Pixel 7
- Source: Google Pixel Phone Help — "Fix a Pixel phone that won't charge or turn on",
  https://support.google.com/pixelphone/answer/7167687?hl=en (retrieved 2026-12-25).
- Trace: charger ratings (Google 30 W USB-C / PPS 30 W+ or PD 15 W+); press Power 5–7
  seconds; remove the case; check adapter/cable/wireless charger and outlet; wait about a
  minute for a battery icon; charge with a working charger for 10 minutes; screen check by
  rebooting about 35 seconds, waiting about 2 minutes and making the phone ring (another
  phone or Find Hub); blank screen while ringing → authorised repair centre; optional manual
  reset erases all data (not included in guide); repair options/warranty. REPAIRIQ safety
  notes (stop on heat/swelling/smoke/liquid; do not open) are labelled as such.
- **2026-12-26 Council remediation:** the unrecorded inferences "the phone was off and
  charging and can be restarted" and "Google lists turn-on and charging checks first
  because a drained battery or a case blocking the plug can look like a dead phone" were
  removed. Step 1 now says "If one appears, restart the phone." and its explanation
  restates the listed steps (Power-button hold, case removal, then charger/cable/outlet).

### `p-mba-m1-battery` — MacBook Air (M1, 2020)
- Sources:
  - Apple Support — "If your Mac battery runs out of charge quickly", https://support.apple.com/guide/mac-help/if-your-battery-runs-out-of-charge-quickly-mh27540/mac (retrieved 2026-12-25).
  - Apple Support — "Check the condition of your Mac laptop's battery", https://support.apple.com/guide/mac-help/check-the-condition-of-your-computers-battery-mh20865/mac (retrieved 2026-12-25).
  - Apple Support — "If you see battery 'Service Recommended' on your Mac laptop", https://support.apple.com/en-us/108376 (retrieved 2026-12-25).
- Trace: System Settings > Battery > Battery Health conditions Normal / Service
  Recommended; dim display, turn off unused Bluetooth/Wi-Fi, display sleep after
  inactivity, Low Power Mode, quit unused apps, disconnect unused accessories, keep macOS
  up to date; Service Recommended meaning and continued safe use until checked; Apple
  directs service to Apple or an Apple Authorised Service Provider and warns untrained or
  non-genuine repairs may affect safety/functionality. REPAIRIQ adds stop-on-heat/swelling
  and no self-repair notes as labelled safety guidance.
- **2026-12-26 verifier flag:** Step 3 `stopIf` ("An update warns of low power or the
  MacBook overheats. Plug in safely or stop and use service.") is REPAIRIQ safety
  routing, not Apple text; confirm or reword at human verification.

### `p-airpods2-charge` — AirPods Pro (2nd generation)
- Sources:
  - Apple Support — "If your AirPods won't charge", https://support.apple.com/en-us/102593 (retrieved 2026-12-25).
  - Apple Support — "How to reset your AirPods and AirPods Pro", https://support.apple.com/en-us/118531 (retrieved 2026-12-25).
  - Apple Support — "How to clean your AirPods Pro", https://support.apple.com/en-us/120409 (retrieved 2026-12-25).
- Trace: place AirPods in charging case, close lid, connect matching Lightning/USB-C cable,
  charge at least 15 minutes; firm cable/adapter/outlet connections; wireless charging case
  status light facing up (on several seconds, then off while charging); reposition or use
  cable if no light; clean case with soft dry lint-free cloth, optional slightly damp
  isopropyl alcohol cloth and allow to dry, no liquid in ports, dry soft-bristled brush for
  port debris, no abrasives, nothing in charging ports/metal contacts; check charge status
  on iPhone/iPad/Mac or case; reset steps for AirPods Pro 2 (case closed 30 seconds, forget
  in Bluetooth, open lid, hold setup button about 15 seconds until amber then white,
  reconnect). REPAIRIQ adds stop-on-heat/swelling and no self-repair notes.
- **2026-12-26 notes:** Step 3 includes Apple's optional slightly damp isopropyl-alcohol
  cloth for the case exterior only (allow to dry; never liquid in ports) — a
  source-backed exception to the no-liquid-in-port rule, disclosed in the coverage
  report. Step 3 alt was corrected to match the drawing (text "No liquid in ports";
  there is no liquid-drop icon).

### Researched but not included in this build (byte gate)
These pages were retrieved 2026-12-25 and are recorded for the backlog; no guide for them
is shipped and no status is claimed beyond NOT included:
- AirPods Pro ear tips: https://support.apple.com/en-us/guide/airpods/dev7ed6f2ebc/web and https://support.apple.com/en-us/120409 (`p-airpods2-pads`).
- Sony WH-1000XM5 charging and reset: https://helpguide.sony.net/mdr/wh1000xm5/v1/en/contents/TP1000534504.html and https://helpguide.sony.net/mdr/wh1000xm5/v1/en/contents/TP1000541012.html (`p-xm5-charge`).
- Bose QC45 charging: https://support.bose.com/article/qc45-headphonearn-charging-your-headphones---ka08c000001bujtaaa (`p-qc45-charge`).
- iPhone battery drain: https://support.apple.com/en-us/120745 and https://support.apple.com/en-us/101575 (`p-iphone13-battery`).
- Dell XPS 13 9310 Service Manual SSD removal/installation pages, e.g. https://www.dell.com/support/manuals/en-us/xps-13-9310-laptop/xps-13-9310-service-manual/removing-the-m2-2230-solid-state-drive?guid=guid-2431c5a5-82bf-487a-b03b-2c5eb40a1539&lang=en-us (`p-xps13-ssd`).
