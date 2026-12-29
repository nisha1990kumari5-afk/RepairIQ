# Content Verification Register

| Field | Value |
|---|---|
| Repair content ID | guide-iphone13-wont-charge |
| Device manufacturer | Apple |
| Exact device model | iPhone 13 (6.1-inch, Lightning charging port) |
| Reported problem | Won't charge / charges slowly / accessory not supported (catalog problem `p-iphone13-port`) |
| Source document | Apple Support — "If your iPhone or iPod touch won't charge" (108805) and "Restart your iPhone" (118259) |
| Source URLs | https://support.apple.com/en-us/108805 (retrieved 2026-12-20; re-checked live 2026-12-26, 2026-11-11 version) and https://support.apple.com/en-us/118259 (retrieved and live-checked 2026-12-26, 2026-11-11 version) |
| Safety classification | Routine checks + 1 caution step (charging-port debris, now Step 4). No disassembly, no mains work, no battery handling. |
| Verification status | **PENDING_VERIFICATION** |
| Verification owner | Human Project Owner / Content Verification Lead — **NAME CONFIRMATION REQUIRED** |
| Verification date | — (pending) |
| Review notes | Guide has **7 steps** and remains a draft. Step 3 "Restart the iPhone" was added 2026-12-26 from Apple 118259 (hold either volume button + Side button for the power-off slider, drag, wait 30 s, hold Side until Apple logo). The guide places Apple's checks in this order: cable/adapter, connections/outlet, restart, port debris, 30-minute charge, conditional force restart, second 30-minute charge and decide. **Apple 108805's order differs** (power source, restart, cable/adapter, connections/outlet, debris, 30 min, conditional force restart, another 30 min, service): only the simple restart is moved after cable/connections; the two 30-minute charges separated by the conditional force restart match Apple's order. Per the US site's 2026-11-11 pages this deviation must be explicitly confirmed or reordered by the human verifier. 2026-12-26 Council remediation: Step 7 instruction/stopIf/outcome, expectedResult and Step 7 illustration caption/alt now require charging "normally" so still-slow/unsupported charging is not treated as resolved. The source `supports` string no longer claims Apple's order is followed. Step 5/7 explanations and Step 3 `stopIf` were reworded 2026-12-26 (see `docs/content/repair-source-record.md` live-check section for the full S-2 list, including Step 5 "deeply discharged battery" rationale and Step 6 stop condition). All wording traces to `docs/content/repair-source-record.md`; REPAIRIQ safety notes are labelled as added, not Apple text. No human has approved this guide; an AI agent must never impersonate the verifier. |

## Status lifecycle
DRAFT → PENDING_VERIFICATION → VERIFIED (human sign-off recorded here with
name + date) | REJECTED | NEEDS_REVIEW. Only VERIFIED content may be
described as verified to users. The app currently displays
PENDING_VERIFICATION prominently on the guide.

## Pending human actions
1. Confirm the verification owner's name and record it above.
2. Re-check every step (7 steps) against the live Apple 108805/118259 pages, including the step-order deviation and S-2 wording items, and approve or reject.
3. Record date + reviewer notes; only then flip `status` in
   `src/data/guides-data.js` (re-exported by `src/data/guides.js`) to VERIFIED.


---

## Added guides — 2026-12-25 increment (all PENDING_VERIFICATION)

The table below records the four guides added in the content-library increment. Every
one is **PENDING_VERIFICATION**; no human has reviewed or approved them. Guideline
records now live in `src/data/guides-data.js` (re-exported by `src/data/guides.js`), so
any later status flip after human sign-off must be made there.

| Guide ID | Problem ID | Device | Sources (retrieved 2026-12-25) | Safety classification | Status | Verification owner | Verification date | Review notes |
|---|---|---|---|---|---|---|---|---|
| `guide-galaxys23-not-charging` | `p-galaxys23-port` | Samsung Galaxy S23 | Samsung UK Support not-charging article | Routine checks + 1 caution step (soft-brush port debris). No disassembly, no opening, no battery handling. | **PENDING_VERIFICATION** | Human Project Owner / Content Verification Lead — **NAME CONFIRMATION REQUIRED** | — (pending) | Wording original; REPAIRIQ safety notes (no metal/liquid, stop on heat/swelling, do not open) are labelled as added guidance, not Samsung text. Human must re-check against live Samsung page. 2026-12-26: removed unrecorded notification-panel and heavy-app/high-performance-app clauses; Step 3 caption/alt corrected to match illustration. |
| `guide-pixel7-not-charging` | `p-pixel7-port` | Google Pixel 7 | Google Pixel Help 7167687 | Routine checks; no disassembly, port cleaning is not prescribed, manual reset (data loss) explicitly excluded from guide. | **PENDING_VERIFICATION** | Human Project Owner / Content Verification Lead — **NAME CONFIRMATION REQUIRED** | — (pending) | Human must re-check charger ratings, 35-second reboot/ring screen check, and repair referral wording against live Google page. 2026-12-26: removed unrecorded restart inference and rationale clause. |
| `guide-mba-m1-battery` | `p-mba-m1-battery` | MacBook Air (M1, 2020) | Apple mh27540, mh20865, 108376 | Routine settings/condition checks + service referral. No opening, no battery handling, no DIY replacement. | **PENDING_VERIFICATION** | Human Project Owner / Content Verification Lead — **NAME CONFIRMATION REQUIRED** | — (pending) | Human must re-check Battery Health wording, settings list, and Apple service/untrained-repair warning against live pages. 2026-12-26: Step 3 stopIf low-power wording flagged as REPAIRIQ safety routing, not Apple text. |
| `guide-airpods-pro-2-charging` | `p-airpods2-charge` | AirPods Pro (2nd generation) | Apple 102593, 118531, 120409 | Routine charging/cleaning checks + 1 caution step (case/port cleaning) + reset. No opening, no battery handling. | **PENDING_VERIFICATION** | Human Project Owner / Content Verification Lead — **NAME CONFIRMATION REQUIRED** | — (pending) | Human must re-check 15-minute charge, cleaning materials, reset button timing/light sequence, and wireless placement wording against live pages. 2026-12-26: optional isopropyl-alcohol cloth (case exterior only per Apple; never in ports) disclosed; Step 3 alt corrected to match drawing. |
| `guide-airpods-pro-2-ear-tips` | `p-airpods2-pads` | AirPods Pro (2nd generation) | Apple ear-tip guide + 120409 | Routine ear tip swap (pull/click) + water-only cleaning. No disassembly, no battery handling. XS/S/M/L sizes. | **PENDING_VERIFICATION** | Human Project Owner / Content Verification Lead — **NAME CONFIRMATION REQUIRED** | — (pending) | Human must re-check ear tip size guidance, pull/click method, water-only cleaning, and fit/seal check against live Apple pages. No liquid in ports. |
| `guide-sony-xm5-charging` | `p-xm5-charge` | Sony WH-1000XM5 | Sony Help Guide charging + reset pages | Routine USB-C charging checks + service referral. No disassembly, built-in battery not user-replaceable. | **PENDING_VERIFICATION** | Human Project Owner / Content Verification Lead — **NAME CONFIRMATION REQUIRED** | — (pending) | Human must re-check charging indicator, 3-hour full charge time, quick charge spec, and reset procedure against live Sony Help Guide pages. |
| `guide-bose-qc45-charging` | `p-qc45-charge` | Bose QuietComfort 45 | Bose QC45 charging-support article | Routine USB-C charging checks + service referral. No disassembly, built-in battery not user-replaceable. | **PENDING_VERIFICATION** | Human Project Owner / Content Verification Lead — **NAME CONFIRMATION REQUIRED** | — (pending) | Human must re-check battery indicator, 2.5-hour full charge time, 15-minute quick charge spec against live Bose support page. |
| `guide-iphone-13-battery-checks` | `p-iphone13-battery` | iPhone 13 | Apple 120745 + 101575 | Routine settings/Battery Health checks + service referral. No opening, no battery handling. | **PENDING_VERIFICATION** | Human Project Owner / Content Verification Lead — **NAME CONFIRMATION REQUIRED** | — (pending) | Human must re-check Maximum Capacity, Peak Performance Capability, battery usage by app, and energy-saving settings against live Apple pages. |
| `guide-dell-xps-13-ssd` | `p-xps13-ssd` | Dell XPS 13 (9310) | Dell XPS 13 9310 Service Manual M.2 2230 SSD | **Technician** risk — SSD service requires disassembly, referred to Dell/authorised provider. No user disassembly steps included. | **PENDING_VERIFICATION** | Human Project Owner / Content Verification Lead — **NAME CONFIRMATION REQUIRED** | — (pending) | Human must re-check Dell Service Manual SSD procedure, warranty implications, and service routing against live Dell page. `p-xps13-ssd` is technician-scope; guide deliberately contains no user disassembly steps. |

Existing guide `guide-iphone13-wont-charge` (table above) remains **PENDING_VERIFICATION**;
its status was not changed by this increment.
