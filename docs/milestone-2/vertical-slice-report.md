# Vertical Slice Report (2026-12-20)

## Journey delivered
Search (type "charging port") → device view (`#/devices/phones/apple-iphone-13`)
→ problem "Charging port issue" → Open guide
(`.../problems/p-iphone13-port/guide`) → preparation (tools/materials/
prerequisites) → safety (4 warnings + 3 stop conditions, always visible)
→ 6 steps with per-step risk, tools, stop-if, expected outcome →
completion panel (expected result + service escalation) → sources +
verification status. Direct URL, refresh, back/forward all verified.

## Files created
- `src/data/guides.js` — guide catalogue (1 guide, PENDING_VERIFICATION)
- `src/lib/router.js` — hash router + device view rendering
- `src/lib/guide.js` — guide view + step engine (data-driven)
- `src/styles/guide.css` — guide/device/not-found styles (Bench Manual tokens)
- `docs/content/{verification-register,repair-research,repair-source-record}.md`
- `docs/milestone-2/{routing-spike-report,vertical-slice-report,test-report}.md`

## Files modified
- `index.html` — `#home-view` wrapper + device/guide/not-found sections
- `src/lib/ui.js` — card click → device route; dialog event bridge
- `src/lib/search-ui.js` — suggestions navigate (problem+guide → guide)
- `src/main.js` — guide.css import + initRouter()
- `Design.md`, `Rules.md`, `Memory.md`, `Phases.md`, `Architecture.md`, `AGENTS.md`

## Architecture / content model
Catalogue (devices/problems) → guides keyed by problemId → steps array.
Adding a guide = one data entry + register row; engine unchanged.
Risk classes: routine | caution | technician (Rules.md §2).
Publication statuses: DRAFT/PENDING_VERIFICATION/VERIFIED/REJECTED/NEEDS_REVIEW.

## Critical-path task plan (Council go/no-go)
| # | Task | Owner | Evidence required | Status | Estimate basis |
|---|---|---|---|---|---|
| 1 | Name verification owner | Human Project Owner | Name recorded in register | **BLOCKED — name unconfirmed** | 1 conversation |
| 2 | Human-crystallised content check | Verification Lead | Signed register row | BLOCKED on #1 | 1-2 hrs/guide est. |
| 3 | Routing spike | Coding agent | This report + CDP log | DONE 2026-12-20 | done in-session |
| 4 | Vertical slice build | Coding agent | Build 90.2KB PASS, screenshots | DONE 2026-12-20 | done in-session |
| 5 | Real-device + SR test | Human tester w/ Android + TalkBack/NVDA | Task-completion notes | NOT RUN | half day incl. fixes |
| 6 | Lighthouse + axe | Coding agent | Reports >=90 / 0 critical | NOT RUN (tools not installed) | ~1 hr |
| 7 | Go/no-go review | Project Owner | Decision recorded | **Dec 26-27** | council directive |

## Known defects / limitations
- Guide is PENDING_VERIFICATION — cannot be called verified/safe to
  publish until human sign-off (#1/#2 above).
- No real-device or screen-reader validation yet.
- Preview dialog now reachable only from device-view "Preview issues".
- Lighthouse/axe outstanding.

## Bundle
92,400 bytes raw single-file (69.9→90.2KB). Headroom ~61KB for content.
