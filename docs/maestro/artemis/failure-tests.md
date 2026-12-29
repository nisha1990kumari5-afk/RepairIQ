# Failure & Recovery Tests — ARTEMIS Pilot (2026-12-20)

All rows: **NOT RUN / BLOCKED** (no physical device). No application
defect can be claimed or excluded from device evidence.

| Test | Status | Note |
|---|---|---|
| Invalid hash route on device | NOT RUN | CDP-emulation PASS recorded in M2 test report only |
| Unknown repair guide | NOT RUN | — |
| Refresh on nested route | NOT RUN | — |
| Browser back/forward | NOT RUN | — |
| Missing page data | NOT RUN | — |
| Search no results | NOT RUN | — |
| Safety visibility, narrow screen | NOT RUN | — |
| Bottom-viewport controls / touch targets | NOT RUN | CSS token audit only (M2 report) |
| Orientation change | NOT RUN | — |

## Automation-side failures observed (not app defects)
1. `mobile_get_device_state` → device-controller init fails (adb
   endpoint refused / no device). Tool/server healthy; device absent.
2. `artemis doctor` → API key missing (by ₹0 design) + no device.
3. Operator grounding requires Gemini ER (cloud) — unavailable at ₹0;
   local Ollama present models are text-class, not grounding-capable.
