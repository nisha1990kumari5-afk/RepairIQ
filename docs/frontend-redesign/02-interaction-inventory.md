# 02 — Interaction Inventory

**Build verified:** `dist/index.html` 152,679 B, SHA-256 `4d7e0a3111d517b8fb53f7d45908faa144cd6956ae34490d1b4e4bc5796de2b4`
(plus lazy `assets/three-BYaWtiWN.js` and `assets/world3d-FHnrgpee.js`). Compiled from source
read of `index.html`, `src/lib/{ui,search-ui,router,guide,diagnostic,micro,motion,world3d}.js`
and the automated suites listed in §3. Emulation only — not physical-device or AT proof.

## 1. Coverage summary

| Surface | Interactive controls / behaviours inventoried | Automated coverage |
|---|---|---|
| Shell (skip link, brand, primary nav, theme, mobile drawer, footer, scroll progress) | 13 | `ui-interaction-test.py`, `ui-responsiveness-test.py`, Playwright ×4 projects |
| Search combobox + browse recovery (input, listbox, clear, submit, empty state, status) | 12 | `ui-interaction-test.py` (typing, arrows, Enter, Escape, click/tap, outside click, submit, clear variants, 320 px panel fit, whitespace, no-match) |
| Hero / motion surfaces (hero links, CSS-3D orbit, lazy Three.js world, reveals, scroll) | 9 | `gl-readback-check.py`, `cdp-evidence-check.py`, Playwright `world3d.spec.js`, `ui-interaction-test.py` |
| Category tabs & device cards | 14 (4 tabs + 9 cards + All tab) | `ui-interaction-test.py`, Playwright |
| Device view | 12 (back + 9 problem links + 2 Open guide buttons + 3 inline states) | `ui-interaction-test.py` (`device-page-links-valid`), journeys |
| Problem view (guided, unguided, actions, other guides) | 9 | `ui-interaction-test.py`, `phase02-journey-test.py` |
| Diagnostic view (answers, Continue, validation, Back, Restart, Change, outcome actions, invalid trail, live region) | 10 | `phase03-journey-test.py`, `content-library-journey-test.py`, Playwright (iPhone 13 flow, back), `phase03-unit-test.mjs` |
| Guide view (10 guides, 47 steps total: prev/next/finish/index, disclosures, sources, safety) | 10 guide routes + shared controls | `ui-interaction-test.py` (walks every step of all 10 guides), `content-library-journey-test.py`, Playwright, `content-library-unit-test.mjs` |
| 404 view | 1 | `ui-interaction-test.py`, Playwright |
| Live preference / viewport changes (reduced motion, forced colors, theme, resize/orientation) | 5 | `cdp-evidence-check.py`, `ui-responsiveness-test.py` (live resize + rotation states), `gl-readback-check.py` |

All controls and states below are keyboard reachable with native semantics unless marked
non-interactive. No `<dialog>`, no form inputs other than search and diagnostic radios, no
upload/photo controls.

## 2. Inventory

Legend — **P** pointer/mouse, **T** touch, **K** keyboard, **AT** ARIA/name/state verified in
DOM tests. "VR" = `ui-responsiveness-test.py`; "UI" = `ui-interaction-test.py`; "PW" =
Playwright (`tests/mobile-emulation.spec.js`, `tests/world3d.spec.js`).

### 2.1 Global shell

| ID | Control / interaction | Where | Behaviour, states, feedback | Input | Automated evidence |
|---|---|---|---|---|---|
| G-01 | Skip link "Skip to main content" | First focusable | `preventDefault`; instant-scroll + focus the active view heading (`hero-title`, `device-heading`, `problem-heading`, `guide-heading`, `notfound-heading`); no hash change | K, P, T | UI `skip-link-focuses-active-view-heading`; PW `skip link is present and clickable` |
| G-02 | Brand link | Header | Navigates `#/`; returning from a view focuses `#hero-title` | P, T, K | UI `brand-link-returns-home-and-focuses-title` |
| G-03 | Primary nav links ×4: Inside a phone, Categories, How it works, Safety | Header nav | Hash section jump; instant scroll; section receives `tabindex="-1"` + focus; nav underline indicator follows hover/focus | P, T, K | UI `nav-desktop-anchor-links-scroll-to-sections`; PW drawer link close+navigate |
| G-04 | Theme toggle | Header | Toggles `data-theme` dark/light; `aria-pressed`; static name "Dark theme"; updates `meta[theme-color]`; persists `repairiq-theme` in `localStorage` (fail-safe if storage blocked); dispatches `repairiq:theme-change` | P, T, K | UI `theme-toggle-changes-theme-and-meta`, `theme-persists-after-reload`, `theme-toggle-round-trip`; PW theme toggle ×4 projects |
| G-05 | Menu toggle (≤767 px only) | Header | Opens fixed drawer under header; `aria-expanded`/`aria-controls`; label Open/Close menu; focus moves to first link on open; closes on Escape (focus → toggle), outside click, link click, same-hash link (focus → toggle); viewport crossing 768 px syncs closed/hidden | P, T, K | UI `menu-mobile-starts-hidden`, `menu-toggle-opens-fixed-drawer-below-header`, `menu-escape-closes-and-returns-focus`, `menu-outside-click-closes`, `menu-link-closes-drawer-and-navigates`, `menu-resize-to-desktop-restores-nav`, `menu-resize-back-to-phone-hides-nav`; PW drawer test (phone projects) |
| G-06 | Scroll progress bar | Header bottom | Non-interactive, `aria-hidden`; scaleX tracks scroll progress | — | VR (header intact), `cdp-evidence-check.py` |
| G-07 | Header `is-scrolled` state | Header | Adds solid/elevation style after 8 px scroll | scroll | VR, PW |
| G-08 | Reduced-motion live toggle | Global | Disconnect reveal observer + show all `[data-reveal]`; hero words/enter final visible state with no animation; route/suggestion animations off; CSS-3D explode pinned to 1; magnetic pull and orbit cleared; lazy world unloaded | OS/emulated media change | `cdp-evidence-check.py` (live toggle), `gl-readback-check.py` (reduced-motion gate) |
| G-09 | System theme change (not pinned) | Global | Live-follows `prefers-color-scheme` until user clicks toggle; `aria-pressed` kept in sync | OS/emulated media change | `ui.js` source; axe runs in both themes |
| G-10 | Viewport resize / rotation | Global | Re-evaluates menu mode, tab indicator, search listbox fit, world buffer size, scroll-driven values; VR exercises live resize 844×390→390×844→1024×768 and search panel fit at 390/844×390 | resize / orientation | VR `resize-*` checks; GL live resize check |
| G-11 | Footer section links ×4 | Footer | Same hash destinations as primary nav; 44×44 min target, left-aligned text | P, T, K | UI `footer-link-returns-home-and-scrolls`; VR `footer-touch-targets` |
| G-12 | Footer disclaimer/copyright | Footer | Non-interactive text | — | axe |
| G-13 | Focus-visible ring | All controls | 2 px `--color-focus` outline, 3 px offset; forced-colors falls back to system colors | K | axe, `cdp-evidence-check.py` (forced colors) |

### 2.2 Home: hero, search, CSS-3D stage, lazy world

| ID | Control / interaction | Where | Behaviour, states, feedback | Input | Automated evidence |
|---|---|---|---|---|---|
| H-01 | Hero links "Browse devices" (magnetic CTA), "How it works" | Hero actions | Hash links to `#browse` / `#how-it-works`; magnetic pull only on fine pointer and not reduced motion; ripple on press | P, T, K | UI hero/nav checks; VR touch targets |
| H-02 | Search input `#search-input` (combobox) | Hero form | Live suggestions on every `input` (≤5, device + listed issue); `aria-expanded`, `aria-autocomplete="list"`, `aria-controls`; clear button shown when non-empty; short placeholder ≤339 px; `maxlength=80`; no-match/whitespace shows no panel | P, T, K | UI `search-typing-opens-matching-suggestions`, `search-rapid-typing-shows-latest-query-only`, `search-whitespace-only-shows-no-panel`, `search-no-match-shows-no-panel`, `search-320-long-names-panel-fits`; PW searches ×4 projects |
| H-03 | Suggestions listbox `#search-suggestions` (options `suggestion-0..4`) | Under field, `role=listbox` | Rendered above stage (`z-index: 5`); `fitListbox()` caps height to visual viewport (≤360 px), scrolls form into view (with `scroll-margin-top` clearing sticky header) only when room is short; pointerdown/mousedown keep focus; mousemove sets active; click/tap selects; active option scrolled inside listbox only | P, T, K | UI `search-suggestions-topmost-hit-test`, `search-touch-tap-opens-guide`, `search-320-long-name-select-navigates`; VR `search-panel-stays-open-fit` / resize fit |
| H-04 | Combobox keys ArrowDown / ArrowUp | Input | Move active suggestion (wrap), `aria-selected`, `aria-activedescendant`; reopening computes suggestions if list was closed | K | UI `search-arrow-down-activates-first`, `search-arrow-down-moves-to-second`, `search-arrow-up-reopens-to-last` |
| H-05 | Combobox key Enter | Input | Active option → navigate to device page, or guide/problem page for a listed issue; clears listbox | K | UI `search-enter-on-active-navigates-problem`, `search-enter-resets-listbox` |
| H-06 | Combobox key Escape | Input | Closes listbox, keeps query, clears `aria-activedescendant` | K | UI `search-escape-closes-panel` |
| H-07 | Outside click / focusout / hashchange | Document | Closes suggestions; navigation hides stale panel; returning home clears search state | P, T, K | UI `search-outside-click-closes`, `return-home-clears-search-state` |
| H-08 | Clear button `#search-clear` | In field | Clears query + listbox, restores previous category tab, returns focus to input | P, T, K | UI `search-clear-click-empties-and-closes`; PW clear ×4 projects |
| H-09 | Search submit `.search-submit` | In field | Applies query to catalogue grid, closes panel, instant-scrolls to `#browse`, focuses `#browse-title` | P, T, K | UI `search-form-submit-applies-query-and-scrolls` |
| H-10 | CSS-3D hero stage (`.hero-stage`, `aria-hidden`) | Hero right column | Non-interactive visual; pointer orbit ±12°/±8° on fine pointer only, reset on leave/cancel/pointerup/hashchange/live reduced motion; `--display-open` opens 0.45→1 with scroll; hidden ≤639 px and short landscape; replaced by canvas when world ready; aria-hidden throughout | P (fine) | `micro.js` source; `cdp-evidence-check.py`; GL fallback checks |
| H-11 | Lazy Three.js world (`#world-layer` / `#world-canvas`, `aria-hidden`) | Fixed viewport layer | Loaded only when home route AND width ≥768 AND `hardwareConcurrency ≥4` AND fine pointer AND no reduced motion AND WebGL2. Created by IO (hero ≥5% visible); camera path over 5 keyframes driven by `--page-scroll`; pointer yaw/pitch clamped near hero; pauses offscreen/hidden; unloads + disposes on leaving home, pagehide, context loss, live reduced motion; reloads on return home if hero in view | P (fine), scroll, hash | `gl-readback-check.py` 7/7 PASS (SwiftShader); `cdp-evidence-check.py`; PW `world3d.spec.js` (desktop load, narrow no-chunk, reduced-motion no-chunk, non-home no canvas, orbit clamp) |
| H-12 | Scroll-driven exploded stage (`#exploded`, static CSS-3D) | Section | Non-interactive; `--explode` from 1→0 scroll mapping (armed on first intent; pinned 1 under reduced motion); reveal labels on scroll | scroll | `cdp-evidence-check.py` (`--explode` numeric compare), journeys |
| H-13 | Reveal-on-scroll elements `[data-reveal]` | Home + guide | Shared IntersectionObserver adds `.is-visible` once; stagger CSS var; reduced-motion / no-IO shows immediately; new route nodes re-observed via `refreshReveals` | scroll, route | `cdp-evidence-check.py` (reduced motion reveal states) |

### 2.3 Browse / catalogue

| ID | Control / interaction | Where | Behaviour, states, feedback | Input | Automated evidence |
|---|---|---|---|---|---|
| B-01 | Category tabs: Phones (default), Laptops, Headphones | `#category-tabs`, `role=tablist` | Click selects (`aria-selected`, roving `tabindex`, `.is-active`, moving ink bar, panel `aria-labelledby`), filters grid + status line; 3 devices each | P, T, K | UI `category-tabs-click-switch-and-render`; PW switching ×4 projects |
| B-02 | Tabs keyboard: ArrowLeft/Right (wrap), Home, End | Tabs | Moves selection + focus among visible tabs | K | UI `category-tabs-keyboard-arrows`, `-end`, `-home` |
| B-03 | Search-only "All categories" tab | Tablist | Hidden by default; shown only when a query matches across ≥2 categories; selected automatically; hidden when a category is chosen, query cleared, or query narrows to one category | P, T, K | `ui.js` source; `phase02-unit-test.mjs`; journeys |
| B-04 | Device cards ×9 `.device-card` (button) | `#device-grid` | Show brand/category, name, "N listed issues · M guides", first 3 issue chips, "View issues"; click/Enter/Space navigates to device view; staggered entrance | P, T, K | UI `device-card-mouse-click-opens-device`; PW device cards/counts ×4 projects; VR touch targets |
| B-05 | Browse status line `#browse-status` | Above grid, `role=status aria-live=polite` | Announces counts / query scope / empty text | AT | UI status checks; journeys |
| B-06 | `#browse-clear` chip button | Status row (when query non-empty) | Clear-all: resets query, restores category, focuses input | P, T, K | UI `browse-clear-resets-search` |
| B-07 | Empty state + `#empty-clear` | When 0 matches | Shows scope-specific "No devices match …"; Clear search button restores catalogue | P, T, K | UI `search-no-match-empty-state`, `empty-state-clear-restores-catalogue` |
| B-08 | Catalogue notice `#catalog-notice` | Above grid | Static pre-hydration text replaced by `CATALOG_NOTICE` (9 devices, 33 listed problems, pending guides, honest unavailable states) | — | `phase02-unit-test.mjs`; journeys |

### 2.4 Device view (`#/devices/<cat>/<device>`)

| ID | Control / interaction | Where | Behaviour, states, feedback | Automated evidence |
|---|---|---|---|---|
| D-01 | "← All devices" | Top back link | Navigates `#/`, focuses hero title on return | UI `device-back-link-returns-home` |
| D-02 | Problem title links ×33 | List rows | Navigate to `#/…/problems/<pid>`; severity chip Low/Medium/High is text | UI `problem-link-keyboard-opens-problem`; `device-page-links-valid` |
| D-03 | "Open guide" buttons ×10 | Rows for guide-bearing problems | Navigate to guide step 1 | UI `device-open-guide-opens-step-1` |
| D-04 | "No guide available yet" chip ×23 | Unguided rows | Non-interactive honest status text | UI `device-page-links-valid`; journeys |
| D-05 | Guide summary notice | Under title | "Guide available for N of M listed problems (Pending human verification)" or honest no-guide sentence | journeys |

### 2.5 Problem view (`#/…/problems/<pid>`)

| ID | Control / interaction | Where | Behaviour, states, feedback | Automated evidence |
|---|---|---|---|---|
| P-01 | "← Back to <device>" | Top back link | Returns to device view | UI `problem-back-link-returns-to-device` |
| P-02 | "Open step-by-step guide" primary | Guided problems | Guide step 1 | UI `problem-guided-shows-status-and-actions`, `problem-open-guide-button-works` |
| P-03 | "Start troubleshooting" secondary | iPhone 13 port, Galaxy S23 port | Diagnostic entry route | UI `problem-start-troubleshooting-opens-diagnostic` |
| P-04 | Status / safety chips | Guided problems | "Guide status: Pending human verification …", "Guided questions: Pending human verification", "Safety warnings and stop conditions are shown before step 1." | UI `problem-guided-shows-status-and-actions` |
| P-05 | "Back to <device> issues", "Browse all devices" | Unguided problems | Recovery links to device view / `#/` | UI `problem-unguided-honest-state`, `problem-unguided-back-to-device`, `problem-unguided-browse-all-devices` |
| P-06 | "Guides available on <device>" / "Other guides on <device>" links | Below guidance card | Navigate to each guide on that device (iPhone 13: 2 battery/port guides) | UI `device-page-links-valid`; `phase02-journey-test.py` |
| P-07 | "No guided diagnostic questions yet." | Problems without a flow (31) | Non-interactive honest sentence | UI `problem-unguided-honest-state` |
| P-08 | Severity chip | Under h1 | Text `Severity: low/medium/high` | axe |
| P-09 | Guide/diagnostic status line | Panel | `PENDING VERIFICATION` wording via `status.js` | UI, journeys |

### 2.6 Diagnostic view (`#/…/problems/<pid>/diagnose[/<answers…>]`)

| ID | Control / interaction | Where | Behaviour, states, feedback | Automated evidence |
|---|---|---|---|---|
| X-01 | Answer radios `.diag-opt` | Question form fieldset | Native radio per answer; every question has an unsure/safe route; selecting hides error + `aria-describedby` | `phase03-journey-test.py`, `content-library-journey-test.py`, PW `diagnostic asks questions and reaches an outcome` |
| X-02 | "Continue" submit | Under options | No selection → `#diag-error` (`role=alert`) revealed, fieldset `aria-describedby=diag-error`, focus first radio; selection → appends answer to URL hash | `phase03-journey-test.py` (empty-submit validation), `phase03-unit-test.mjs` |
| X-03 | "Back" link (trail non-empty) | Action row | Removes last answer from trail | PW `diagnostic back button returns to previous question`; `phase03-journey-test.py` |
| X-04 | "Restart" link (trail non-empty) | Action row | Clears trail to entry question | `phase03-journey-test.py` |
| X-05 | Outcome actions | Outcome state | "Open step-by-step guide" only for limited/check/service outcomes with a guide; "Restart questions"; "Back to problem page" | `phase03-journey-test.py`, `content-library-journey-test.py` |
| X-06 | "Change" links | Review list | Reopens an earlier question with that prefix of the trail; `aria-label="Change answer N: <question>"` | `phase03-journey-test.py`; `phase03-unit-test.mjs` |
| X-07 | Invalid trail state | Any bad/extra/loop answer segment | Fail-closed: "This diagnostic link is not valid", no result, Restart + Back to problem page; no persistence | `phase03-unit-test.mjs`, `phase03-journey-test.py` |
| X-08 | Live region `#diag-live` | Persistent in problem view | `role=status aria-live=polite aria-atomic=true`; announces question progress / outcome / invalid; cleared on leaving diagnostic routes | `phase03-journey-test.py`, `content-library-journey-test.py` |
| X-09 | Route without flow | `/diagnose` on flowless problem | Canonicalises to problem page (`history.replaceState`) | `phase03-unit-test.mjs`, `phase03-journey-test.py` |
| X-10 | AI / photo | — | Does not exist (Phase 04 deferred); no upload or network control anywhere | static scan, `cdp-evidence-check.py` |

### 2.7 Guide view (`#/…/problems/<pid>/guide[/steps/<n>]`)

| ID | Control / interaction | Where | Behaviour, states, feedback | Automated evidence |
|---|---|---|---|---|
| U-01 | "← Back to <device>" | Guide header | Returns to device view | UI guide loop, journeys |
| U-02 | Step progress text + `role=progressbar` | Step engine | "Step N of M"; `aria-valuenow/min/max`, label "Repair progress, step N of M" | UI guide loop (all 10 guides, every step); `content-library-journey-test.py` |
| U-03 | "Previous step" / "Next step" hash links | `.guide-nav` | Navigate steps; on change scroll `.guide-step-title` under sticky header and focus it; final step swaps Next for Finish | UI guide loop; PW guide nav step 2 of 7; journeys |
| U-04 | "Finish Guide" (`a.guide-finish`) | Final step only, after completion/escalation copy | Returns to device view | UI guide loop; PW step 7 → Finish → device `iPhone 13`; `pass05` journeys |
| U-05 | "All steps" disclosure + index links | Step engine | Native `<details>`; current step `aria-current="step"`; links jump to any step | UI `guide-all-steps-index-link-jumps-to-step` |
| U-06 | "Before you start — tools and materials" disclosure | Prep section | Open on roomy viewports (≥768×501), collapsed on phones/landscape; user toggle remembered across resize/rotation (`data-touched`) | UI `guide-prep-summary-opens-on-click`, `guide-prep-summary-closes-with-keyboard`, `guide-resize-desktop-opens-untouched-disclosures`, `guide-desktop-user-can-close-prep`, `guide-rotate-back-keeps-user-closed-prep` |
| U-07 | Safety warnings + REPAIRIQ notes + stop conditions | `guide-safety` | Always visible, never inside `<details>`; full lists rendered before step 1 | UI guide loop (`safetyVisible`), `content-library-journey-test.py` |
| U-08 | Step "Stop this step if" box | Per-step optional | Visible `.guide-step-stop` with heading; present where data defines `stopIf` | `content-library-journey-test.py` |
| U-09 | "Sources" disclosure + external links | Guide footer | Each source link `target=_blank rel="noopener noreferrer"`; status line shows raw `PENDING_VERIFICATION` + risk disclaimer | UI `guide-<tag>-sources-traceable-and-safe` (all 10) |
| U-10 | Guide notes disclosures | Conditional | Native `<details>` per optional note | UI guide loop |
| U-11 | Illustrations | Each step | Inline SVG `role=img` + `<title>` + `aria-label`; figcaption; registered kind per step; fallback text if kind unknown | UI guide loop (svg present, fallback false); `content-library-unit-test.mjs` |
| U-12 | Out-of-range / non-numeric step hash | Router | Clamped to 1..N and canonicalised via `history.replaceState` | `phase02-unit-test.mjs` / router source |

### 2.8 404 view

| ID | Control / interaction | Where | Behaviour, states, feedback | Automated evidence |
|---|---|---|---|---|
| N-01 | "Back to RepairIQ home" button link | `#notfound-view` | Navigates `#/`; invalid routes, unknown device/problem, missing guide/diagnostic all land here | UI `notfound-view-and-recovery`, `notfound-back-home-link-works`; PW `invalid route shows not found page`, `guide without steps canonicalizes to problem page` |

## 3. Suites that exercise the inventory (all on the final build unless noted)

| Suite | Result | Log |
|---|---|---|
| `scripts/ui-interaction-test.py` | 137 passed, 0 failed | `docs/ui-overhaul/evidence/ui-interaction-test-v5-final.log` |
| `scripts/ui-responsiveness-test.py` | 2376 passed, 0 failed (18 viewports × 21 routes × 6 route checks = 2268; 72 search-panel fit/hit checks; 28 mobile-drawer geometry/focus checks across 7 phone-class viewports; 1 long-label check; 4 rotation checks; 3 live-resize search checks) | `docs/ui-overhaul/evidence/ui-responsiveness-test-v5-final.log` |
| `npx playwright test` (4 projects, 2 specs) | 81 passed, 11 skipped (expected project skips), 0 failed | `docs/frontend-redesign/evidence/playwright.log` |
| `scripts/content-library-journey-test.py`, `phase02-journey-test.py`, `phase03-journey-test.py`, `phase05-journey-test.py`, `cdp-journey-test.py` | see `10-verification-evidence-limitations.md` | `docs/frontend-redesign/evidence/*.log` |
| `scripts/cdp-evidence-check.py`, `scripts/gl-readback-check.py` | see `10-verification-evidence-limitations.md` | same |
| `scripts/phase06-axe-check.py`, `content-library-axe-check.py`, `v5-axe-check.py`, `v5-contrast-check.py` | see `06-accessibility-report.md` | `docs/ui-overhaul/evidence/`, `docs/phase-06/evidence/axe/` |

## 4. Not present (by design / constraint)

- No photo-assistance input, no file upload, no account, no analytics, no network calls, no
  AI features, no `<dialog>` and no modal; no third-party embeds. Nothing in the UI depends
  on a pointer hover to reveal required information.
