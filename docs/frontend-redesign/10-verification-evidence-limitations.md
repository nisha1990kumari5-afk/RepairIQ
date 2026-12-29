# 10 — Verification Evidence & Limitations

**Build:** v5.0 — `dist/index.html` SHA-256 `4d7e0a31…6de2b4`

## 1. What Was Verified

| Area | Method | Result |
|---|---|---|
| Responsive matrix | `ui-responsiveness-test.py` | 2,376 / 2,376 PASS (18 viewports × 21 routes) |
| Interaction inventory | `ui-interaction-test.py` | 137 / 137 PASS |
| Playwright (4 projects × 2 specs) | `npx playwright test` | 81 passed, 11 skipped, 0 failed |
| WebGL readback | `gl-readback-check.py` | 6 / 6 PASS |
| CDP evidence (reduced motion, context loss, dispose) | `cdp-evidence-check.py` | 12 PASS |
| Content library journey | `content-library-journey-test.py` | 59 PASS |
| Phase 02 journey | `phase02-journey-test.py` | 89 PASS |
| Phase 03 journey | `phase03-journey-test.py` | 87 PASS |
| Phase 05 journey | `phase05-journey-test.py` | 44 PASS |
| CDP journey | `cdp-journey-test.py` | 88 PASS |
| axe-core (3 suites) | 3 scripts | 0 violations across 32 routes |
| Contrast (dark + light) | `v5-contrast-check.py` | 0 failures, 44 elements |
| Build byte gates | `inline-build.mjs` + unit test | All gates PASS |

## 2. Testing Method Limitations

| Limitation | Detail |
|---|---|
| Headless emulation | All browser tests run headless Chrome via CDP/Playwright — not physical devices |
| No screen readers | VoiceOver, TalkBack, NVDA not tested |
| No real zoom | 200%/400% browser zoom not tested; only emulated media queries |
| No real High Contrast | Windows High Contrast not tested; forced-colors emulated only |
| No physical GPU | GPU orientation / FPS not tested on physical hardware |
| Lighthouse not met | Mobile 64–70, desktop 61–86 — owner accepted exception |
| Agent-only content verification | 10 guides + 2 flows agent-verified, not human sign-off |

## 3. Emulation Caveats

- `Emulation.setEmulatedMedia` requires `Page.captureScreenshot` after toggle for CSS transitions to advance (fixed in `v5-contrast-check.py` and `cdp-evidence-check.py`)
- Headless software rendering (SwiftShader) used for WebGL — physical GPU behavior may differ

## 4. Deferred / Not Started

| Item | Status | Reason |
|---|---|---|
| Physical device / AT testing | EXTERNAL_VERIFICATION_REQUIRED | Not in constraints |
| Lighthouse ≥90 | NOT MET | Owner accepted exception |
| Phase 07 deployment | NOT STARTED | Separate authorization required |
| Phase 04 photo assistance | DEFERRED | Option A |