# 05 — Responsive Matrix (320px – 2560px)

**Tool:** `scripts/ui-responsiveness-test.py`  
**Evidence:** `docs/ui-overhaul/evidence/ui-responsiveness-test-v5-final.log`  
**Result:** 2,376 passed, 0 failed

## 1. Viewports Tested

| # | Viewport | Mobile? | Orientation |
|---|---|---|---|
| 1 | 320×568 | Yes | Portrait |
| 2 | 360×640 | Yes | Portrait |
| 3 | 390×844 | Yes | Portrait (iPhone 13 / Pixel 7) |
| 4 | 430×932 | Yes | Portrait |
| 5 | 480×854 | Yes | Portrait |
| 6 | 768×1024 | No | Portrait (iPad) |
| 7 | 820×1180 | No | Portrait |
| 8 | 1024×768 | No | Landscape |
| 9 | 1366×768 | No | Landscape |
| 10 | 1440×900 | No | Landscape |
| 11 | 1920×1080 | No | Landscape |
| 12 | 568×320 | Yes | Landscape |
| 13 | 640×360 | Yes | Landscape |
| 14 | 844×390 | Yes | Landscape |
| 15 | 932×430 | Yes | Landscape |
| 16 | 1180×820 | No | Landscape |
| 17 | 1024×600 | No | Short window |
| 18 | 2560×1440 | No | Landscape (added v5) |

## 2. Routes Tested (21)

Home; Devices (iPhone 13, Galaxy S23, Dell XPS 13); Problems (guided, unguided, screen, port); Guides (step 1, step 7); 404; Browse; Categories; Search.

## 3. Checks per Route × Viewport (6)

1. No horizontal overflow (`docOverflow ≤ 1`)
2. No element outside viewport (`wide`)
3. No clipped text (`clipped`)
4. Touch targets ≥44×44 (`small`) — inline prose links excepted
5. Header intact: brand in-view, actions in-view, height ≤76px
6. Exactly one visible `h1`

## 4. Additional Checks

| Category | Count | What |
|---|---|---|
| Route × viewport audits | 2,268 | 21 routes × 18 viewports × 6 checks |
| Search panel fit / hit-test | 72 | Open panel at each viewport; 3 point hit-tests; non-overlap with field |
| Mobile drawer geometry/focus | 28 | Phone-class viewports: drawer fit, scroll, focus |
| Long-label reachable | 1 | 320 px: long device names reachable |
| Rotation checks | 4 | Guide step reflows portrait→landscape→portrait; user state kept |
| Live-resize search | 3 | Search panel stays open/fit across resize: 844×390↔390×844, 768 stays open |

## 5. Specific Behaviours Verified

| Behaviour | Viewports | Evidence |
|---|---|---|
| Hero stage hidden on short landscape | 844×390, 568×320, 640×360 | hide-stage checks pass |
| Search panel fits + stays open | 320→844×390↔390×844↔768 | `resize-search-*` PASS |
| Touch targets ≥44×44 | All 18 | `touch-targets` check; footer `min-width/min-height: 44px` |
| Header height ≤76px | All 18 | `header-intact` |
| One visible h1 | All 18 | `h1-present` |
| No horizontal overflow | All 18 | `docOverflow ≤ 1` |

## 6. Not Covered (External Verification Required)

- Physical device testing (actual iOS/Android devices)
- Real screen readers (VoiceOver, TalkBack, NVDA)
- Real 200%/400% browser zoom (emulated media only)
- Physical GPU orientation / FPS