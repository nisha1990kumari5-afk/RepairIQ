# Milestone 2 Test Report (2026-12-20)

Environment: headless Chrome via CDP device emulation + python3 server
on `dist/`. Emulation is NOT real-device proof (recorded honestly).

## Routing tests — ALL PASS (see routing-spike-report.md for detail)
Direct hash load, search→device, search→guide (problem suggestion),
device→guide click, next/prev, back, forward, refresh at steps/3,
unknown route, malformed hash, keyboard Enter on Next. JS errors: none.

## Repair engine tests — PASS
| Case | Evidence |
|---|---|
| Step order | Steps 1→6 render source order; index list matches |
| Prev/Next | Hash links; step 2 screenshot probe + CDP hash asserts |
| Progress | "Step N of 6" text + progressbar aria values update |
| Completion | Final step shows Expected result + unresolved/service panel |
| Missing guide | Problem without guide → device view "Guide in preparation" |
| Invalid guide/step | steps/999 clamped to final; bad ids → not-found/device fallback |
| Safety visibility | Safety section + stop conditions render expanded above steps (7 warning items probed in DOM) |
| Stop condition | Per-step "Stop this step if:" block renders (step 3 caution) |
| Source/status | Sources list + PENDING_VERIFICATION banner on every guide view |

## Viewport tests (CDP emulation, guide view — harness `scripts/cdp-journey-test.py`, re-run 2026-12-20 post-fix)
| Width | scrollWidth (<= innerWidth = no overflow) | Screenshot |
|---|---|---|
| 320 | 320 | guide-mobile-320.png |
| 390 | 390 | guide-mobile-390.png |
| 768 | 758 | guide-tablet-768.png |
| 1024 | 1014 | guide-1024.png |
| 1440 | 1430, meta grid 3-col | guide-desktop-1440.png |

## Real-device / assistive-tech tests
- Low-end Android hardware: **NOT RUN / BLOCKED** — no physical device
  available in this session. CDP emulation does not substitute.
- TalkBack / NVDA task completion: **NOT RUN / BLOCKED** — no screen
  reader in session. Keyboard-only path WAS exercised via CDP
  (focus visible, Enter activates, focus moves to guide heading).
- Touch: not tested on hardware; all targets >=44px by CSS token audit.

## Lighthouse / axe-core
Not run — not installed in project (Vite-only policy). Recorded as
outstanding Phase 01 exit-gate item, NOT claimed as passed.

## Build
`npm run build` PASS — dist/index.html 93,682 bytes (91.49KB raw,
gate 153,600) after council fixes. Reproducible harness:
`python3 scripts/cdp-journey-test.py` (build first). All source
files <500 lines. No innerHTML. Only external URL in dist: SVG namespace.
