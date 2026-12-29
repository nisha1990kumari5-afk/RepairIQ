# Diagnostic Content Verification Register

| Field | Value |
|---|---|
| Diagnostic content ID | `diag-iphone13-charging` |
| Device manufacturer | Apple |
| Exact device model | iPhone 13 (6.1-inch, Lightning charging port) |
| Reported problem | Charging port issue (catalog problem `p-iphone13-port`) |
| Source document | Apple Support — "If your iPhone or iPod touch won't charge" (108805) plus "Restart your iPhone" (118259) and REPAIRIQ safety notes |
| Source URLs | https://support.apple.com/en-us/108805 (retrieved 2026-12-20), https://support.apple.com/en-us/118259 (retrieved 2026-12-26) |
| Source retrieved | 2026-12-20; re-checked live and extended 2026-12-26 |
| Safety classification | Stop/escalation branches for heat, swelling, smoke, sparks, burning smell, liquid, damaged accessories, deep debris/bent/wet port, and damaged/stuck buttons. No disassembly, no mains work, no battery handling, no tool insertion into the port. |
| Verification status | **PENDING_VERIFICATION** |
| Verification owner | Human Project Owner / Content Verification Lead — **NAME CONFIRMATION REQUIRED** |
| Verification date | — (pending) |
| Review notes | Flow has 6 questions, 8 outcomes, 26 terminal paths (22 before the 2026-12-26 slow/unsupported branches), no cycles; stop conditions are visible on questions `d`, `o`, `p`, `f` (reused from the 7-step guide `stopIf` strings, remapped 2026-12-26 after Step 3 Restart was added: `d`→Step 1, `o`→Step 2, `p`→Step 4, `f`→Step 5) and the safety screen is question 1. Q `f` help now concatenates guide Steps 5–7 instructions. All branches traced in `docs/content/diagnostic-source-record.md`; shared help/stop/note wording reuses the existing pending guide, while short outcome summaries and limitation/next-step wording are REPAIRIQ-authored and need human confirmation. 2026-12-26 Council remediation: Q `f` now says "a force restart if needed" (matching Steps 5–7), Q `o`/Q `f` `ok` answers require "charges normally", and both questions added a "Still charges slowly / not supported" answer routed to `limited` (slow/unsupported charging can no longer resolve as normal); verifier to confirm these labels and routing. The existing guide remains `PENDING_VERIFICATION`; this flow is also `PENDING_VERIFICATION` and must not be presented as verified or as a confirmed diagnosis. Pending verifier flags include the 80% note wording (Phase 05 P5-02 revised it to cooler-location/conditional-resumption — still needs verifier confirmation), the "Not supported" direct-connect/latest-iOS pathway gap, the Q `w` stop-note rationale (P5-14), the new short outcome/stop wording, and the remapped Q `f` help against the guide's flagged step-order deviation. No human has approved this flow; an AI agent must never impersonate the verifier. |

## Status lifecycle
DRAFT → PENDING_VERIFICATION → VERIFIED (human sign-off recorded here with
name + date) | REJECTED | NEEDS_REVIEW. Only VERIFIED content may be
described as verified to users. The app displays the diagnostic status
prominently on the problem page and on every diagnostic screen.

## Pending human actions
1. Confirm the verification owner's name and record it above.
2. Re-check every question, answer label and outcome against the live Apple
   page and the existing guide (`docs/content/diagnostic-source-record.md`).
3. Record date + reviewer notes; only then flip the flow `status` in
   `src/data/diagnostics-data.js` (re-exported by `src/data/diagnostics.js`) to `VERIFIED`.


---

## Added flow — 2026-12-25 increment

| Field | Value |
|---|---|
| Diagnostic content ID | `diag-galaxys23-charging` |
| Device manufacturer | Samsung |
| Exact device model | Galaxy S23 |
| Reported problem | Charging port issue (catalog problem `p-galaxys23-port`) |
| Source document | Samsung UK Support — "What to do if your Samsung Phone is not charging" (updated 28 May 2026) plus REPAIRIQ safety notes |
| Source URL | https://www.samsung.com/uk/support/mobile-devices/what-to-do-if-your-phone-is-not-charging/ |
| Source retrieved | 2026-12-25 |
| Safety classification | Stop/escalation branches for heat, swelling, smoke, sparks, burning smell, liquid, damaged/corroded/wet cable/adapter/port, stuck debris and uncertain answers. No disassembly, no mains work, no battery handling, no tool insertion into the port. |
| Verification status | **PENDING_VERIFICATION** |
| Verification owner | Human Project Owner / Content Verification Lead — **NAME CONFIRMATION REQUIRED** |
| Verification date | — (pending) |
| Review notes | 4 questions, 6 outcomes, 13 terminal paths, no cycles; every question has an unsure/safe route; visible stop notes on `c`, `w`, `d`; stop outcomes do not push the guide. Claims traced in `docs/content/diagnostic-source-record.md`. No human has approved this flow; an AI agent must never impersonate the verifier. |

Existing flow `diag-iphone13-charging` remains **PENDING_VERIFICATION**; its status was
not changed by this increment.
