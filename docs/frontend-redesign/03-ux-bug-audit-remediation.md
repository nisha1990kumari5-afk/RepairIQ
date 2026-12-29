# 03 — UX Bug Audit and Remediation

**Scope:** v5.0 frontend overhaul audit of search, layout/reflow, navigation, theme/menu,
guides, diagnostics, motion, and the lazy Three.js world. Every fix below was checked against
the final build (`dist/index.html` SHA-256 `4d7e0a31…6de2b4`) with a headless CDP / Playwright
suite, or is a documentation/test-harness correction listed in §3. Headless emulation is not
physical-device or screen-reader proof.

## 1. Defects found and fixed

| ID | Area | Finding | Fix (file) | Verification after fix |
|---|---|---|---|---|
| UX-01 | Search overlay | Suggestion panel could be painted beneath the decorative hero stage / scroll cue | `.hero-search { z-index: 5 }` inside the hero stacking context (`src/styles/components.css`) | `ui-interaction-test.py` `search-suggestions-topmost-hit-test`; `ui-responsiveness-test.py` hit-test on 3 points of the open panel at every one of 18 viewports (72 search checks) |
| UX-02 | Search panel / sticky header | On short viewports and when the on-screen keyboard shrinks the visual viewport, `fitListbox()` scrolled `.hero-search` to the top of the layout viewport, underneath the sticky 68 px header; panel could exceed visible height | `.hero-search { scroll-margin-top: calc(var(--header-h) + 0.75rem) }` (`components.css`) + existing `fitListbox()` cap `max-height` between 48 px and 360 px, listening to `visualViewport` resize (`src/lib/search-ui.js`) | `ui-responsiveness-test.py`: panel open, inside viewport, non-overlapping field, hit-testable at 18 viewports (incl. 320×568, 568×320, 640×360, 844×390); 3 live-resize search checks (`resize-search-*`); `search-320-long-labels-all-reachable` |
| UX-03 | Search at 320 px | Long placeholder clipped inside the field on ≤339 px screens | `matchMedia('(max-width: 339px)')` swaps to `Search devices…` (`search-ui.js`) | 320×568 and 360×640 route audits report no clipped text; Playwright iPhone 13 / Pixel 7 searches pass |
| UX-04 | Footer touch targets | Footer links measured 37×44 CSS px — width below the 44×44 minimum | `.footer-links a { justify-content: flex-start; min-width: 44px; min-height: 44px }` (`src/styles/layout.css`) | `ui-responsiveness-test.py` `footer-touch-targets`/route touch-target audit passes on all 18 viewports; `ui-interaction-test.py` `footer-link-returns-home-and-scrolls` |
| UX-05 | Live reduced motion | Toggling reduced motion on after load left magnetic pull (`--mx/--my`) and CSS-3D orbit offsets (`--orbit-x/--orbit-y`) applied and could leave the orbit rAF pending | `REDUCE.addEventListener('change', …)` clears magnetic vars (`apply()` also bails out under reduce) and cancels orbit rAF + clears stage vars (`src/lib/micro.js`) | `cdp-evidence-check.py` live reduced-motion toggle PASS; `gl-readback-check.py` reduced-motion gate PASS |
| UX-06 | Reduced motion initial state | Hero word/enter animations and route/suggestion animations were not fully neutralised; reduced-motion users could see blank/pending hero content or motion | `@media (prefers-reduced-motion: reduce)` block forces final visible state (`animation: none; opacity: 1; transform: none`) for `.hero-title .word > span` / `.hero-enter`, hides ripples, disables `.route-enter`/`.suggestions` animations and magnetic/card transforms (`src/styles/interactions.css`) | `cdp-evidence-check.py` running animations = 0; Playwright `reduced motion never loads the world and runs no animation` (4 projects); axe runs pass |
| UX-07 | Illustration labels | SVG text labels overflowed their 320×200 diagram box on the narrowest layouts: ear-tip sizes label and the headphone-charge bottom line | Shortened `Use only Apple ear tips: XS, S, M, L.` and split the headphone-charge footer into `Charge fully.` / `Light shows status.` (`src/lib/illustrations.js`) | `ui-responsiveness-test.py` no-outside-elements / no-clipped-text on guide routes for `p-airpods2-pads`, `p-xm5-charge`, `p-qc45-charge` at 18 viewports; `ui-interaction-test.py` walks every step of all 10 guides |
| UX-08 | 3D viewport maths | On desktop with a classic scrollbar, the fixed world layer excludes the scrollbar while the renderer, camera aspect and pointer maths used `innerWidth/innerHeight` — a ~10 px stretch/distortion | `viewW()/viewH()` from `layerEl.clientWidth/clientHeight` (fallback `window.innerWidth/innerHeight`) used for renderer size, camera aspect, pointer yaw/pitch and resize (`src/lib/world3d.js`) | `gl-readback-check.py` 7/7 PASS: canvas buffer/CSS size equals layer client size and layout viewport; aspect undistorted at 1440×1000, 1024×900 and live resize 1200×800 (SwiftShader) |
| UX-09 | 3D resize | `resize()` did not refresh device pixel ratio and did not request a frame if rendering was idle, so a resize could leave a stale buffer until the next scroll/pointer event | `resize()` re-applies capped DPR, `setSize`, camera aspect + projection, then `kick()` (`world3d.js`) | `gl-readback-check.py` live-resize check PASS |
| UX-10 | 3D route return | Returning to the home route with the hero visible did not reload the lazy world (the hero IntersectionObserver does not re-fire for an already-intersecting target) | `initWorldGate()` `onHash`: leave home → `unload()`; return home with `hero.top < innerHeight` → `load()` (`src/lib/motion.js`) | Playwright `non-home routes carry no world canvas`, desktop world load; `cdp-evidence-check.py` route disposal/re-entry; `gl-readback-check.py` |
| UX-11 | 3D teardown / leaks | `dispose()` left the `pointermove` kick and `visibilitychange` listeners attached, did not dispose `RoomEnvironment` geometries/materials, did not handle grid material arrays or call `forceContextLoss()`, and left `.world-live` on the hero | Named `onKickMove`/`onVisibility` removed in `dispose()`; traverse-dispose of `envScene`; dispose of grid geometry + material(s); `renderer.dispose()` + `forceContextLoss?.()`; remove `world-live` and `data-world`; remove `#world-layer` (`world3d.js`) | `gl-readback-check.py` checks desktop load, mobile gate, reduced-motion gate, live resize, console/network clean; `cdp-evidence-check.py` context-loss/dispose checks |
| UX-12 | Context loss | A lost WebGL context must hand back to the CSS-3D hero instead of leaving a frozen canvas over a hidden device layer | `webglcontextlost` → `preventDefault()` + `dispose()` so `data-world` and the canvas are removed and the CSS-3D hero returns (`world3d.js`); init failure removes `#world-layer` silently (no fallback UI, no error) | `cdp-evidence-check.py` context-loss fallback; `gl-readback-check.py` |
| UX-13 | Cleanup helper | `dispose()` used an arrow helper before definition ordering hazard was noted; `envTexture` and PMREM were disposed but not the scene objects; fixed as UX-11 | `world3d.js` | same as UX-11 |
| UX-14 | Orbit clamp | CSS-3D hero pointer orbit must be fine-pointer only, clamped ±12°/±8°, reset on leave/cancel/pointerup/hashchange and cleared on reduced motion | `initOrbit()` in `micro.js` | Playwright `hero orbit clamps and resets on desktop` (Desktop Chrome); `cdp-evidence-check.py` |
| UX-15 | Responsive coverage gap | The 320–2560 matrix lacked the 2560×1440 desktop size and 5 of the 10 guide routes (added with the content increment) | Added `desktop-2560x1440` viewport and 5 guide routes to the 21-route matrix (18 viewports total) (`scripts/ui-responsiveness-test.py`) | 2376 passed, 0 failed on the final build |
| UX-16 | Guide/disclosure state | Prep and "All steps" disclosures default open only on roomy viewports (≥768×501); user toggles survive resize/rotation while untouched disclosures follow viewport | `disclosure()` + `ROOMY` listener with `data-touched` (`src/lib/guide.js`) | `ui-interaction-test.py` prep open/close/keyboard/resize/rotate checks |

## 2. Checks that passed without code change (audited, no defect)

- Every search path: live typing, 5-suggestion limit, rapid typing (latest query only),
  ArrowDown/ArrowUp wrap, Enter navigation, Escape close, outside click, focusout, hashchange
  close, clear (search, browse, empty), submit-to-browse focus, whitespace/no-match handling,
  touch tap on a suggestion.
- Header/menu/theme: desktop anchors scroll+focus, mobile drawer geometry/focus/Escape/outside
  click/resize sync, theme toggle + meta theme-color + persistence + round trip, brand/home
  focus, skip-link focus, footer links.
- Tabs/cards: click + Arrow/Home/End roving tabs, 9 cards (mouse + keyboard), device/problem
  recovery links, guided vs unguided problem states, 404 recovery.
- Guides: all 10 guides, all 47 steps walked; progress text, heading focus under sticky
  header, prev/next/finish, step index, safety always visible, sources `noopener noreferrer`,
  inline SVG per step with no fallback, status `PENDING_VERIFICATION`.
- Diagnostics: both flows (iPhone 13 charging 6 q / 8 outcomes / 26 paths; Galaxy S23
  charging 4 q / 6 outcomes / 13 paths), empty-submit error, Back/Restart/Change, invalid
  trail fail-closed, outcome actions (guide link only for limited/check/service), live region
  text, canonicalisation of missing-flow routes, unit graph validation.
- Responsive matrix: 18 viewports (320×568 → 2560×1440, portrait + landscape + short window)
  × 21 routes: no horizontal overflow, no element outside the viewport, no clipped text, no
  visible interactive target below 44×44 (inline prose links excepted), header intact, one
  visible `h1`; mobile drawer fits/scrolls; rotation while on a guide step reflows to one
  column and keeps step 3; search panel stays open and fits across live resizes.

## 3. Test-harness and evidence integrity corrections (tests not weakened)

| ID | Harness | Was | Now |
|---|---|---|---|
| T-01 | `content-library-unit-test.mjs` | Expected `23` unguided but asserted single-file build gates | Expects `23` unguided and recursively enforces multi-asset gates (entry ≤153,600; non-index `.js` ≤800,000; total ≤2,000,000) |
| T-02 | `ui-interaction-test.py` | Walked 5 guides | Walks all 10 guides (47 steps), per-guide source counts, guide-specific selectors |
| T-03 | `ui-responsiveness-test.py` | 17 viewports × 16 routes | 18 viewports (adds 2560×1440) × 21 routes (adds 5 guide routes); 2376 checks |
| T-04 | `content-library-journey-test.py`, `phase05-journey-test.py`, `phase02-journey-test.py`, `phase03-journey-test.py` | Asserted single `dist/index.html` | Enforce the v5 multi-asset contract (exact expected `index.html` + `assets/three-*.js` + `assets/world3d-*.js`, no stray files) |
| T-05 | `cdp-journey-test.py` | Guide selector / legacy eager canvas assumptions | v5 guide selector; v5 no-WebGL fallback assertions (CSS-3D hero present, no canvas) |
| T-06 | `cdp-evidence-check.py` | Relied on elapsed sleep for media-query changes; string compare of `--explode` | Forces a rendering frame (`Page.captureScreenshot`) after `Emulation.setEmulatedMedia`; numeric `--explode` comparison |
| T-07 | `gl-readback-check.py` | Eager `#hero-canvas`/`#explode-canvas` readback | Rewritten for the lazy v5 world: hooks WebGL2 draw calls, samples the default framebuffer of `#world-canvas`, checks desktop/mobile-gate/reduced-motion/live-resize, accepts the classic-scrollbar layer width while still requiring `canvas == layer client size` and `layer == layout viewport`; `orientation: UNPROVEN` retained |
| T-08 | `tests/mobile-emulation.spec.js` | Guide test looked for any "Next step" text and clicked `.guide-finish` on step 1 (v4 DOM) | Clicks `.guide-nav a` "Next step", asserts `Step 2 of 7` and title `2.`, deep-links to step 7, asserts `a.guide-finish` visible, clicks it and expects the iPhone 13 device heading |

## 4. Accepted / deferred items (not UX defects)

- **23 unguided problems** show the honest "No guide available yet" state — content scope
  (`DEFERRED_FUTURE_CONTENT`), not a broken control.
- **`PENDING_VERIFICATION` labels** on all 10 guides and 2 flows are deliberate honesty.
- **No photo assistance**: Phase 04 remains deferred (Option A); the features card says so.
- **Lazy WebGL world is intentionally gated off** on narrow viewports, coarse pointers,
  reduced motion, <4 logical cores or missing WebGL2 — CSS-3D hero + CSS/SVG exploded stage
  remain, with no error or fallback banner.
- **Entry 152,679 B** is 2,679 B over the 150,000 B preferred single-call threshold but 921 B
  under the 153,600 B hard gate → Embarko multi-part upload path (internal, not an Embarko
  hard limit; see `09-embarko-compatibility.md`).
- **Lighthouse ≥90** is not claimed here; see `07-performance-build-integrity.md` for the
  measured medians and `11-condition-closure-matrix.md` for the disposition.
