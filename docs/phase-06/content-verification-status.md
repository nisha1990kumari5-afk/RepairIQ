# REPAIRIQ Phase 06 — Content Verification Status and Coverage Plan

Date: 2026-12-24/25. Scope: existing guide + diagnostic flow only. **No new guide or flow
was authored in Phase 06. No human review was performed or invented.**

## 1. Current verified-content status (unchanged)

| Item | ID | Source file (SHA-256) | Status |
|---|---|---|---|
| Guide | `guide-iphone13-wont-charge` (problem `p-iphone13-port`, device `apple-iphone-13`) | `src/data/guides.js` `60f91c94c77595d5cb3954bc52baa6b8eda9fe5c32177ad18e0d344a100ad177` | **PENDING_VERIFICATION** |
| Diagnostic flow | `diag-iphone13-charging` (same problem/device; 6 questions, 8 outcomes, 22 terminal paths, max depth 6, no cycles) | `src/data/diagnostics.js` `c7c7a7b6f435a960b47dd96ab9cab9acc5663b1d7bc65e30f3c8396d0677206b` | **PENDING_VERIFICATION** |

- 3 categories, 9 devices, 33 listed problems. **1** problem has both a guide and a
  diagnostic flow; **32** problems have neither and honestly display unavailable states.
- Verification owner in both registers: **NAME CONFIRMATION REQUIRED**. No reviewer name,
  date, approval or rejection exists in any register; nothing was promoted to `VERIFIED`.
- Source record: `docs/content/repair-source-record.md`; diagnostic trace:
  `docs/content/diagnostic-source-record.md`; registers:
  `docs/content/verification-register.md`, `docs/content/diagnostic-verification-register.md`.
- Source: Apple Support 108805, https://support.apple.com/en-us/108805 (retrieved
  2026-12-20); REPAIRIQ-added safety/rationale wording is listed for the verifier.

## 2. Human verification packet readiness check

`docs/phase-05/verification-packet.md` was reviewed against the Phase 06 brief. It
already contains:

- exact content IDs (`guide-iphone13-wont-charge`, `diag-iphone13-charging`) and graph
  shape; source URL + retrieval date;
- per-claim guide checklist **G1–G14** (including all S-2 REPAIRIQ rationale claims,
  P5-02 80% wording, safety additions, illustrations, service escalation, Step-4
  rationale, force-restart placement G14) and per-claim flow checklist **D1–D10**
  (including safety screen, stop outcomes, unsure routes, “Not supported” gap D4,
  service guide link D7, Q `w` stop-note rationale D10);
- reviewer identity/qualification/date fields, live Apple re-check date, overall
  decision options (approve both / guide / flow / reject), per-claim verdict options
  and notes column;
- explicit post-review procedure (record name/date/decisions in both registers; only
  then change status in a separate reviewed change and rerun suites; reject/revise keeps
  `PENDING_VERIFICATION`).

Phase 06 additions recorded here (packet left untouched as historical Phase 05 record):
- content version fingerprints above (SHA-256 of `guides.js`, `diagnostics.js`) so a
  reviewer can attest to the exact content reviewed;
- explicit safety-critical statements the reviewer must confirm: hazard stop screen
  (heat/swelling/smoke/sparks/burning smell/liquid → stop), no tools/liquid in port,
  no disassembly, damaged-accessory stop, port damaged/wet/stuck → service, uncertain
  answers never claim safety/diagnosis, `ok` is not a confirmed diagnosis, 80% note is
  conditional (“may resume when temperature drops”), service escalation.
- ambiguous/outdated wording already flagged: G2/G4/G6/G8/G13 rationale wording, G9 80%
  wording, G14 force-restart placement, D4 “Not supported” pathway gap, D10 Q `w`
  missing stop note rationale.

### Exact next action for the human reviewer (gate remains OPEN)

1. Confirm and record the verification owner's real name/role and review date in
   `docs/content/verification-register.md` and
   `docs/content/diagnostic-verification-register.md`.
2. Re-open https://support.apple.com/en-us/108805 live and complete every row of
   `docs/phase-05/verification-packet.md` §B–§D (G1–G14, D1–D10), recording any required
   wording changes.
3. Only if the reviewer approves: in a separate reviewed change set guide/flow status to
   `VERIFIED`, add reviewer name/date/notes to both registers (and revise flagged
   wording first), rerun `npm run build` + all unit/journey/evidence suites, and update
   the byte-budget record.
4. If rejected or revisions are required: record them in the packet/registers, keep
   status `PENDING_VERIFICATION`, revise, and repeat review. An AI agent must never fill
   in a reviewer name, date or approval.

This Phase 06 completion does **not** satisfy V-1/S-2 or diagnostic sign-off; no
verification depends on the agent's own Council review.

## 3. Coverage plan for the 32 problems without guide/flow

No content was added. Prioritisation for future authorisation (subject to a new written
byte/scope decision; the build has only **770 B** headroom under 150,000 B and 4,370 B
under the hard gate):

### Tier 1 — highest value, feasible manufacturer evidence, low physical risk (research first)

| Candidate | Why | Evidence route | Safety stance |
|---|---|---|---|
| Samsung Galaxy S23 charging issue (`p-galaxys23-port`) | Same non-invasive checks as existing iPhone guide (cable/adapter, outlet, port debris, restart, service escalation); high everyday value | Samsung official support guidance for Galaxy charging/USB-C; requires fresh retrieval + human verification | Non-invasive checks only; stop on heat/swelling/liquid/damaged port; no tools/liquid in port |
| Google Pixel 7 charging issue (`p-pixel7-port`) | Same rationale; extends the honest verified-slice pattern to a second brand | Google Pixel Help official charging troubleshooting; fresh retrieval + human verification | Same conservative stop/escalation pattern |
| Headphone charging issue (`p-xm5-charge`, `p-qc45-charge`, `p-airpods2-charge` — 3 problems) | Simple safe checks (cable/port, charging case/contacts, reset per manufacturer, service escalation); no disassembly | Sony/Bose/Apple official support articles; fresh retrieval + human verification | No battery handling/disassembly; escalate battery swelling/service |

### Tier 2 — high user value but safety/evidence heavy (do not author without specialist review)

- Phone screen/battery replacement (`p-iphone13-screen`, `p-iphone13-battery`,
  `p-galaxys23-screen`, `p-galaxys23-battery`, `p-pixel7-screen`, `p-pixel7-battery`):
  adhesive/sealant, glass/battery hazards; suitable only as a safety/escalation decision
  guide or technician referral with manufacturer/authorised-service sources.
- Laptop display/keyboard/battery replacement (`p-mba-m1-*`, `p-xps13-*`, `p-t14-*`):
  ESD, adhesive batteries, ribbon cables; high risk; manufacturer service docs needed.
- Headphone battery service (`p-airpods2-battery`, `p-xm5-battery`, `p-qc45-battery`):
  sealed lithium cells; professional service escalation only.

### Tier 3 — low urgency / low risk but limited value

- Laptop fan cleaning (`p-mba-m1-fan`, `p-xps13-fan`, `p-t14-fan`) and SSD upgrade
  (`p-mba-m1-ssd`, `p-xps13-ssd`, `p-t14-ssd`): source feasibility varies by model;
  opening/disassembly and storage/data-loss risks (SSD) require careful stop rules and
  model-specific official service manuals.
- Ear pad/cushion replacement (`p-airpods2-pads`, `p-xm5-pads`, `p-qc45-pads`):
  feasible but lower impact; note AirPods have ear tips not “pads” in the catalogue
  preview title (catalogue copy issue, not repair instruction).

### Recommended sequencing / gates

1. First obtain a written byte/scope decision and human verification owner; only then
   research Tier 1 candidates one at a time from live manufacturer documentation.
2. Add a guide/flow only after evidence trace, safety review, byte-budget check and the
   same human sign-off gate used for the iPhone 13 content. Do not create content just
   to raise the supported-problem count.
3. Until then, keep the 32 honest unavailable states unchanged and avoid any marketing
   claim of a “complete repair library” or verified diagnosis.
