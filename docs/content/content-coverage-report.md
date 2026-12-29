# REPAIRIQ — Content Coverage Report

Date: 2026-12-28 (updated after v5 multi-asset build)
5 BACKLOG-R guide addition). Scope: Repair Guidance Library expansion.
Hard gate unchanged: **153,600 bytes**. Every guide and diagnostic here is
**PENDING_VERIFICATION**; no human reviewer has signed off any guide or diagnostic.

## Summary

| Metric | Count |
|---|---|
| Devices in catalogue | **9 devices** |
| Categories | 3 (Phones, Laptops, Headphones) |
| Listed problems | **33** |
| Guides completed (source-backed, pending human verification) | **10** |
| — existing before this increment | 1 (`p-iphone13-port`) |
| — added in content-library increment (2026-12-25/26) | 4 (`p-galaxys23-port`, `p-pixel7-port`, `p-mba-m1-battery`, `p-airpods2-charge`) |
| — added in byte-budget increment (2026-12-27) | 5 (`p-airpods2-pads`, `p-xm5-charge`, `p-qc45-charge`, `p-iphone13-battery`, `p-xps13-ssd`) |
| Guides awaiting human verification | **10 of 10** (`PENDING_VERIFICATION`) |
| Verified guides | **0** (human sign-off is still required; none fabricated) |
| Diagnostic flows completed (pending verification) | **2** (`p-iphone13-port`, `p-galaxys23-port`) |
| Remaining unguided problems | **23** of 33 |
| Problems researched but excluded from this build by the byte gate | 0 (all 5 BACKLOG-R guides now included) |
| Problems without a completed source-reviewed guide | 23 (listed below) |

## Guides included in this increment

| Problem | Guide ID | Status | Source(s) |
|---|---|---|---|
| `p-iphone13-port` | `guide-iphone13-wont-charge` | PENDING_VERIFICATION | Apple Support 108805 (retrieved 2026-12-20) + Apple 118259 Restart your iPhone (retrieved 2026-12-26); **7 steps**, order deviation flagged for human verifier (`docs/content/repair-source-record.md`) |
| `p-galaxys23-port` | `guide-galaxys23-not-charging` | PENDING_VERIFICATION | Samsung UK Support not-charging article (updated 2026-05-28) |
| `p-pixel7-port` | `guide-pixel7-not-charging` | PENDING_VERIFICATION | Google Pixel Help 7167687 |
| `p-mba-m1-battery` | `guide-mba-m1-battery` | PENDING_VERIFICATION | Apple mh27540, mh20865, 108376 |
| `p-airpods2-charge` | `guide-airpods-pro-2-charging` | PENDING_VERIFICATION | Apple 102593, 118531, 120409 |
| `p-airpods2-pads` | `guide-airpods-pro-2-ear-tips` | PENDING_VERIFICATION | Apple ear-tip guide + 120409 cleaning (XS/S/M/L, pull/click, water only) |
| `p-xm5-charge` | `guide-sony-xm5-charging` | PENDING_VERIFICATION | Sony Help Guide charging + reset pages |
| `p-qc45-charge` | `guide-bose-qc45-charging` | PENDING_VERIFICATION | Bose QC45 charging-support article |
| `p-iphone13-battery` | `guide-iphone-13-battery-checks` | PENDING_VERIFICATION | Apple 120745 battery-drain checks + 101575 battery health |
| `p-xps13-ssd` | `guide-dell-xps-13-ssd` | PENDING_VERIFICATION | Dell XPS 13 9310 Service Manual M.2 2230 SSD removal/installation |

No guide contains disassembly, battery handling or mains work. Every added guide is
cable/adapter/port/settings/service-routing guidance with visible safety warnings,
stop conditions and service escalation. `p-xps13-ssd` is technician-scope: it
deliberately contains no user disassembly steps and refers to Dell or an authorised
service provider. The only liquid mentioned is Apple's source-backed optional
slightly damp isopropyl-alcohol cloth for the AirPods case exterior (allow to dry;
never liquid in the ports).

## Audit of all 9 devices and 33 listed problems

Status meanings: **GUIDE** = source-backed guide in build (pending verification);
**BACKLOG-R** = researched, not included (byte gate); **BACKLOG-S** = source search
started or source exists in official support/manual but not yet reviewed for this build;
**NOT-RESEARCHED** = no authoritative source review completed yet.

| Device (category) | Problem ID | Status | Notes / next safe step |
|---|---|---|---|
| iPhone 13 (phones) | `p-iphone13-port` | GUIDE | Existing Apple 108805 guide (7 steps incl. restart from 118259) + diagnostic flow. Apple's exact step order is not followed; flagged for verifier. |
| iPhone 13 | `p-iphone13-battery` | GUIDE | Apple 120745 battery-drain checks + 101575 battery health. 5 steps, settings/Battery Health checks only, no disassembly. |
| iPhone 13 | `p-iphone13-screen` | NOT-RESEARCHED | Screen replacement is likely service-only; research official Apple service scope before any guide. |
| Galaxy S23 (phones) | `p-galaxys23-port` | GUIDE | Samsung UK not-charging guide + diagnostic flow. |
| Galaxy S23 | `p-galaxys23-screen` | NOT-RESEARCHED | Likely service-only; no DIY steps invented. |
| Galaxy S23 | `p-galaxys23-battery` | NOT-RESEARCHED | Do not open sealed phone; research Samsung battery service route first. |
| Pixel 7 (phones) | `p-pixel7-port` | GUIDE | Google Pixel Help 7167687 charging/turn-on checks. |
| Pixel 7 | `p-pixel7-screen` | NOT-RESEARCHED | Google points blank screens to authorised repair; research service scope first. |
| Pixel 7 | `p-pixel7-battery` | NOT-RESEARCHED | No DIY battery steps invented. |
| MacBook Air M1 (laptops) | `p-mba-m1-battery` | GUIDE | Apple battery-condition and energy-saving checks + Apple service routing. |
| MacBook Air M1 | `p-mba-m1-fan` | NOT-RESEARCHED | Catalogue title renamed to "Cooling / thermal check" (was "Fan / cooling check", 2026-12-26 Council). MacBook Air M1 is fanless; verify Apple thermal/service guidance before any guide. |
| MacBook Air M1 | `p-mba-m1-ssd` | NOT-RESEARCHED | Catalogue title renamed to "SSD service" (was "SSD upgrade", 2026-12-26 Council). Storage is not user-replaceable; needs Apple service scope source. |
| MacBook Air M1 | `p-mba-m1-keyboard` | NOT-RESEARCHED | Keyboard service is Apple/technician scope; research before writing. |
| MacBook Air M1 | `p-mba-m1-display` | NOT-RESEARCHED | Display service is technician scope; research official diagnostics/support options. |
| Dell XPS 13 9310 (laptops) | `p-xps13-ssd` | GUIDE | Dell XPS 13 9310 Service Manual M.2 2230 SSD removal/installation. Technician-scope guide — no user disassembly steps, refers to Dell/authorised service provider. |
| Dell XPS 13 9310 | `p-xps13-battery` | BACKLOG-S | Dell Service Manual has battery procedures; technician scope + byte gate; not included. |
| Dell XPS 13 9310 | `p-xps13-keyboard` | BACKLOG-S | Dell manual exists; opening/technician scope; not included. |
| Dell XPS 13 9310 | `p-xps13-display` | NOT-RESEARCHED | Display assembly is technician scope. |
| Dell XPS 13 9310 | `p-xps13-fan` | NOT-RESEARCHED | Fan cleaning not a validated DIY instruction yet. |
| ThinkPad T14 Gen 3 (laptops) | `p-t14-battery` | BACKLOG-S | Lenovo HMM/user guide exist; built-in battery disable and opening are technician/caution scope; not included. |
| ThinkPad T14 Gen 3 | `p-t14-ssd` | BACKLOG-S | Lenovo user guide CRU procedure found; lower-safety opening guide not included in this byte-limited increment. |
| ThinkPad T14 Gen 3 | `p-t14-keyboard` | NOT-RESEARCHED | Technician/FRU scope; not researched yet. |
| ThinkPad T14 Gen 3 | `p-t14-display` | NOT-RESEARCHED | Technician/FRU scope; not researched yet. |
| ThinkPad T14 Gen 3 | `p-t14-fan` | NOT-RESEARCHED | Not researched yet. |
| AirPods Pro 2 (headphones) | `p-airpods2-charge` | GUIDE | Apple 102593 + reset 118531 + cleaning 120409. |
| AirPods Pro 2 | `p-airpods2-pads` | GUIDE | Apple ear-tip guide + cleaning 120409 (XS/S/M/L, pull/click, water only). 5 steps. |
| AirPods Pro 2 | `p-airpods2-battery` | NOT-RESEARCHED | Battery is not user-replaceable; needs Apple service route source/review. |
| Sony WH-1000XM5 (headphones) | `p-xm5-charge` | GUIDE | Sony Help Guide charging + reset pages. 5 steps, USB-C charging only, no disassembly. |
| Sony WH-1000XM5 | `p-xm5-pads` | NOT-RESEARCHED | Check Sony service/replacement guidance before any pad guide. |
| Sony WH-1000XM5 | `p-xm5-battery` | NOT-RESEARCHED | Built-in battery is not user-serviceable; needs Sony service route review. |
| Bose QuietComfort 45 (headphones) | `p-qc45-charge` | GUIDE | Bose charging-support article. 4 steps, USB-C charging only, no disassembly. |
| Bose QuietComfort 45 | `p-qc45-pads` | NOT-RESEARCHED | Research Bose replacement cushions guidance before any guide. |
| Bose QuietComfort 45 | `p-qc45-battery` | NOT-RESEARCHED | Built-in battery is not user-serviceable; needs Bose service route review. |

Count check: 33 rows; 10 GUIDE, 0 BACKLOG-R, 4 BACKLOG-S, 19 NOT-RESEARCHED = 33.
Only GUIDE rows have shipped content; all other rows show honest unavailable states.

## Problems without sufficient authoritative sources (for this increment)

The 19 **NOT-RESEARCHED** rows above have no completed authoritative-source review for a
user-facing guide; they must not be given generic instructions copied from another model.
Four **BACKLOG-S** rows have official manuals/support surfaces discovered but no
reviewed, safety-approved guide written. Zero **BACKLOG-R** rows remain — all 5
researched backlog guides are now included in the build. No repair instructions were
invented; nothing is marked VERIFIED.

## Diagnostic flows completed

| Flow ID | Problem | Status | Questions / outcomes / terminal paths |
|---|---|---|---|
| `diag-iphone13-charging` | `p-iphone13-port` | PENDING_VERIFICATION | 6 / 8 / 26 (22 before the 2026-12-26 slow/unsupported branches) |
| `diag-galaxys23-charging` | `p-galaxys23-port` | PENDING_VERIFICATION | 4 / 6 / 13 (added) |

31 listed problems still have no diagnostic flow. Flows use the existing pure engine
(`src/lib/diagnostic-engine.js`) and validation; stop outcomes never push the guide.

## Byte budget, measured blocker, and remaining work

- **Final measured build (2026-12-28, v5 multi-asset):** **152,679 bytes**
  (`dist/index.html` SHA-256 `4d7e0a3111d517b8fb53f7d45908faa144cd6956ae34490d1b4e4bc5796de2b4`)
  — **921 B under** the unchanged 153,600-byte hard gate and **2,679 B over** the
  150,000-byte preferred single-call Embarko threshold → **multi-part upload path
  required** (not an Embarko hard limit). Lazy assets: `assets/three-BYaWtiWN.js`
  541,242 B raw / 133,363 B gzip; `assets/world3d-FHnrgpee.js` 4,679 B raw /
  2,152 B gzip. Total 698,600 B raw / 190,757 B gzip.
- **Byte history:** WebGL scenes were previously replaced with static CSS/SVG
  fallbacks (recovering ~33.9 KB). The v5 multi-asset architecture adds lazy
  Three.js loading behind a strict gate (home + hero-in-view + ≥4 cores + WebGL2
  + fine pointer + width ≥768 + no reduced motion), keeping the entry under the
  hard gate while moving ~546 KB of three.js runtime out of index.html.
- **Remaining work, in priority order:**
  1. Human verification of all 10 guides and 2 diagnostic flows (`PENDING_VERIFICATION`),
     including S-2/verifier items and Council-remediated wording.
  2. Research the remaining 19 NOT-RESEARCHED problems; for sealed-device screen/battery
     and laptop keyboard/display jobs, prefer honest "not DIY — manufacturer service"
     short guides over risky instructions.
  3. Add diagnostics only where branching improves safe routing; keep every question with
     an unsure/safe route and visible stop notes.
  4. Keep the coverage counts and registers updated before every release; never mark
     anything VERIFIED without a named human reviewer and date.
