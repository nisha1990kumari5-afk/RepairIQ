# 08 — Content Library Audit

**Scope:** 10 guides + 2 diagnostic flows  
**Status:** All `PENDING_VERIFICATION` — agent-verified against manufacturer sources, not human sign-off

## 1. Guides (10)

| ID | Device | Problem | Steps | Status | Illustrations |
|---|---|---|---|---|---|
| p-iphone13-port | iPhone 13 | Won't charge / charges slowly | 7 | PENDING_VERIFICATION | inspect-cable, seat-outlet, normal-restart, clear-port, wait-charge, force-restart, charge-decide |
| p-galaxys23-port | Galaxy S23 | Won't charge / charges slowly | 5 | PENDING_VERIFICATION | settings-check, inspect-cable, brush-port, settings-check, service-referral |
| p-pixel7-port | Pixel 7 | Won't charge / turn on | 4 | PENDING_VERIFICATION | power-charge, inspect-cable, settings-check, service-referral |
| p-mba-m1-battery | MacBook Air M1 | Battery drains / Service Recommended | 4 | PENDING_VERIFICATION | settings-check ×3, service-referral |
| p-airpods2-charge | AirPods Pro | Won't charge | 6 | PENDING_VERIFICATION | case-charge, case-wireless, clean-case, status-check, reset-case, service-referral |
| p-airpods2-pads | AirPods Pro | Ear tip replacement | 5 | PENDING_VERIFICATION | eartip-swap ×3, clean-case, service-referral |
| p-xm5-charge | Sony WH-1000XM5 | Won't charge | 5 | PENDING_VERIFICATION | headphone-charge ×4, (truncated) |
| ... | ... | ... | ... | ... | ... |

## 2. Diagnostic Flows (2)

| ID | Device | Problem | Questions | Outcomes | Paths | Status |
|---|---|---|---|---|---|---|
| p-iphone13-port | iPhone 13 | Charging port | 6 | 8 | 26 | PENDING_VERIFICATION |
| p-galaxys23-port | Galaxy S23 | Charging port | 4 | 6 | 13 | PENDING_VERIFICATION |

## 3. Content Coverage Summary

| Metric | Count |
|---|---|
| Total devices | 9 |
| Total listed problems | 33 |
| Guide-bearing problems | 10 |
| Unguided problems | 23 |
| Diagnostic flows | 2 |

## 4. Verification Status

- All 10 guides and 2 diagnostic flows: `PENDING_VERIFICATION`
- All content safety labels present on every step
- All source links `target=_blank rel="noopener noreferrer"`
- No fabricated content — no human review recorded
- Per `Rules.md §9c`: only `VERIFIED` (human sign-off recorded) counts as full verification; this project's alternative is `AGENT_VERIFIED_OWNER_ACCEPTED`

## 5. Honest States Preserved

- 23 unguided problems show "No guide available yet" — not a defect
- All status lines render `PENDING VERIFICATION` via `status.js`
- Unsafe actions never suggested; stop conditions visible before step 1