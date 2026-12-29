# REPAIRIQ Phase 04 Preflight — Proposed Acceptance Criteria

Date: 2026-12-23
Status: proposed for the eventual Phase 04 implementation; NOT yet met and not a claim of implementation.
These criteria become binding only after the product owner authorizes the scope and byte-recovery path.

## A. Scope, entry and honest states

| ID | Measurable criterion | Objective verification |
|---|---|---|
| AC-01 | Photo Assistance is optional and reachable from the supported problem page (`p-iphone13-port`) via a labelled "Photo check (optional)" control; no device page, guide step, or unsupported problem shows a fake entry. | CDP/DOM assertion on problem, guide, device and unsupported-problem routes; screenshot review. |
| AC-02 | No AI, image analysis, cloud call, account, API key or new runtime dependency is added. | `package.json`/lockfile diff shows Vite only; source grep for AI/network/fetch/XHR/WebSocket/beacon/analytics/worker; import graph review. |
| AC-03 | Every observation is presented as the user's own observation, not a detected fact or confirmed diagnosis. | Copy/DOM assertions: visible "Your observation — not a diagnosis" label; no "detected", "confirmed diagnosis", "AI", or "safe device" claims. |
| AC-04 | Hazards (swelling, unusual heat, smoke, sparks, burning smell) and damaged cable/port choices show immediate stop/service guidance with **no guide link**. | Browser test clicks each observation; asserts outcome kind/title/body text, absence of guide anchor; stop text is not inside `<details>`/hidden container. |
| AC-05 | "None visible / not sure" never claims safety or a diagnosis; its primary next step is the existing diagnostic **entry** (bare `/diagnose`), not an injected answer trail or direct guide link. | DOM/route assertion: href ends exactly with `/diagnose`; no `/diagnose/<answer>` or `/guide`; diagnostic first question is the safety screen. |
| AC-06 | Photo page never injects answer IDs, bypasses the diagnostic engine, or creates arbitrary guide mappings. | Router/DOM tests across all observation choices; grep for `/diagnose/` construction in photo module; engine trail tests remain unchanged. |
| AC-07 | Unsupported problems (`/photo` on any of the 32 flowless problems) show an honest limitation and useful recovery navigation; no fake observations or dead ends. | Direct-route CDP test: canonicalizes to problem route, shows "No photo-based checks for this problem yet", has working Back/Browse links; invalid extra segments go not-found. |
| AC-08 | Existing guide and diagnostic flow remain `PENDING_VERIFICATION`; photo observations and copy carry their own pending/draft status. | Unit/source assertions on `status` fields/registers; UI shows pending/draft label; no fabricated reviewer name/date; content register exists. |

## B. Local-only image handling and privacy

| ID | Measurable criterion | Objective verification |
|---|---|---|
| AC-09 | No image is uploaded, transmitted, stored or analysed remotely. | CDP Network capture during selection/preview/remove/leave: no request to any external origin and no image request; no fetch/XHR/beacon source; browser request log contains only initial page and any explicit source link clicks. |
| AC-10 | Images are not written to localStorage, sessionStorage, IndexedDB, Cache Storage, cookies, URL hash/query or application state. | Browser assertions before/after selection: only `repairiq-theme` may exist in localStorage; sessionStorage/IndexedDB/cache empty; `location.hash` contains only route; source review of storage APIs. |
| AC-11 | Supported formats are explicitly limited to JPEG, PNG and WebP; SVG/GIF/HEIC/unknown MIME are rejected with a clear message. | DOM tests with fixtures for each MIME; file input `accept` includes only JPEG/PNG/WebP; no `capture` attribute. |
| AC-12 | Files over 8 MiB are rejected before an object URL is created; images over 16,000,000 pixels are rejected after decode and the URL is revoked. | Instrument `URL.createObjectURL`/`revokeObjectURL`; oversized fixture (9 MiB) asserts zero created URLs; >16 MP valid-dimension fixture asserts reject/revoke; boundary values 8 MiB and 16 MP tested. |
| AC-13 | Corrupted/undecodable images show a readable error, hide the preview and revoke any URL. | Fixture with valid PNG MIME/signature + corrupt payload; promise/status assertion and revoke counter. |
| AC-14 | Only one object URL is active; it is revoked on replace, Remove, and leaving the `/photo` route (including Back/Forward and canonicalization). | Wrap URL APIs; assert created/revoked counts and no active URL after each action/route change. |
| AC-15 | Local file name/path is never rendered, announced, stored in DOM text, or placed in URL/state; alt text is generic. | Fixture with distinctive filename; search `document.body.innerText`, attributes, location, storage; inspect alt. |
| AC-16 | No canvas/FileReader/re-encoding or image metadata parsing is added; EXIF/GPS is not displayed or uploaded; orientation behaviour is evaluated and documented honestly. | Source grep for canvas/FileReader/createImageBitmap; EXIF fixture with orientation/GPS; screenshot on device/browser matrix and limitation note. |
| AC-17 | Error/status states are visible and not colour-only; limits and privacy note are explained to the user. | DOM text assertions; contrast/token audit; screenshot inspection; no collapsed disclosure for privacy/safety copy. |

## C. Safety, content and verification

| ID | Measurable criterion | Objective verification |
|---|---|---|
| AC-18 | No instruction asks the user to open, press, bend, puncture, scrape or manipulate a potentially hazardous device/component to obtain a better photo. | Copy review and grep; visible "Do not open, press or manipulate..." sentence; Council safety review. |
| AC-19 | Reused stop/escalation wording is traceable to the existing pending guide/diagnostic source; new observation/privacy/limitation copy is recorded in `docs/content/photo-source-record.md` and `photo-verification-register.md` as `PENDING_VERIFICATION`. | Human-readable trace matrix; unit/content guard; no VERIFIED claim without name/date. |
| AC-20 | Photo Assistance cannot make a photograph establish that a device is safe; uncertainty routes to the existing safety-first diagnostic flow. | Copy assertion + click-path test; no "safe" outcome; photo cannot link directly to a guide. |
| AC-21 | Only source-backed problem(s) have observation guidance; no fabricated flow is added for the 32 unsupported problems. | Unit test counts supported problems/flows; unsupported route tests; source record scope. |

## D. Accessibility, responsiveness and interaction

| ID | Measurable criterion | Objective verification |
|---|---|---|
| AC-22 | All controls are keyboard operable with visible focus; route/heading focus and result-heading focus follow the existing contract, including the skip link and `#problem-view` accessible name on any photo route. | Keyboard-only CDP test: Tab/Shift+Tab to file picker, Space/Enter opens picker (or synthetic file event), Tab to observations, Enter activates, Remove reachable, skip link moves to the active photo/problem heading, focus lands on h1/result heading; computed outline assertions. |
| AC-23 | Semantics are correct: labelled file input, visible privacy description via `aria-describedby`, heading hierarchy (no skipped level for result), native buttons/controls, generic alt, no `innerHTML`; errors use `role="alert"` and are associated with the control via `aria-describedby`; result heading is described by outcome/context and persistent live text announces state, including repeated identical errors. | DOM/a11y assertion script; static `innerHTML` grep; first + repeated error announcement tests; screen-reader DOM checks; real TalkBack/NVDA/VoiceOver remains NOT RUN and listed as a condition. |
| AC-24 | Touch targets are at least 44 px; layout has no horizontal overflow and no clipped/hidden controls at 320×700, 390×844, 844×390, 768×1024, 1024×900, 1440×1000, light and dark; short landscape still reaches/scrolls to safety and choices with visible focus. | Overflow sweep asserting `scrollWidth <= innerWidth` and bounding boxes; short-landscape scroll/focus assertion; fresh screenshots inspected. |
| AC-25 | Error, removing, replacing and unsupported states keep focus stable and never trap keyboard users; chosen observation has an accessible selected/group state if buttons are used; hazard guidance and guided-questions fallback stay visible regardless of photo load/rejection state. | Browser journey with keyboard/edge states; focus assertions after each transition; rejected-file-with-no-photo test shows hazard fallback and `/diagnose` link; no modal/focus trap introduced. |
| AC-26 | Reduced-motion adds no new animation; forced-colors keeps controls/outcome boundaries and the file-picker boundary/focus visible; non-colour labels exist. | CDP `prefers-reduced-motion`/forced-colors emulation; CSS review; computed style/screenshot checks. |
| AC-27 | Existing home/device/problem/guide/diagnostic routes, focus, search, theme, menu and skip-link behaviour remain functional. | Full Phase 02 and Phase 03 regression suites pass (with any explicitly approved dead-dialog test change recorded) plus legacy, evidence and GL checks. |

## E. Build, size, deployment and evidence gates

| ID | Measurable criterion | Objective verification |
|---|---|---|
| AC-28 | Production build remains Vite + vanilla JS/HTML/CSS, single `dist/index.html`, no external assets/fonts/CDNs, hard gate `<= 153,600` B unchanged unless explicitly authorized. | `npm run build` exit 0, size check, `dist/` contains only `index.html`, dependency/source scan. |
| AC-29 | Any output above 150,000 B has an updated written `byte-scope-decision` naming the multi-part Embarko path; no single-call deploy claim is made. 150,000 B remains Embarko's preferred single-call transport threshold, not a newly binding gate unless the owner records a separate decision. | Size log + updated decision doc + `phase02-journey-test` transport check; no deployment in Phase 04. |
| AC-30 | Final implementation does not rely on unvalidated build tricks (no runtime JS decompression/packing unless separately approved, designed and fully tested). | Build script/diff review; build output inspectable; Council review. |
| AC-31 | Test/evidence artifacts are fresh and reproducible for the final frozen build: unit, journey, privacy/network, prototype-equivalent photo smoke, accessibility/responsive, build logs, screenshots. | Logs in `docs/phase-04/` with PASS/FAIL counts, final byte size and commands; fresh PNGs inspected in-session; no stale earlier-build evidence. |
| AC-32 | Physical device, real screen reader, 200%/400% zoom, real High Contrast, Lighthouse/axe-core/device/GPU gaps and multi-part deploy remain explicitly NOT RUN until separately executed. | Final report/test report has NOT RUN section; no overclaim. |
| AC-33 | An independent Council review inspects the frozen build and evidence and records GO / GO WITH CONDITIONS / NO-GO in `docs/council/phase-04-verdict.md` (or preflight verdict for this preflight). | Verdict file with method, findings, conditions, final verdict and recheck; no unresolved Critical/Major without disposition. |
| AC-34 | No Phase 04 implementation begins without product-owner authorization of scope and byte-recovery decision. | Written owner authorization / updated scope record; preflight remains a decision artifact only. |
| AC-35 | Photo support is gated by an explicit capability declaration, not merely by the existence of a diagnostic flow, so adding future flows cannot expose iPhone-charging observations for another problem. | Unit/route test with a synthetic new flow lacking photo capability: no Photo entry and `/photo` canonicalizes to the problem page. |
| AC-36 | Leaving `/photo` or removing/replacing an image revokes the object URL, clears `<img src>`, handlers and hidden/result DOM, and leaves no active photo state; a chosen `pagehide` policy is documented/tested. | Instrument URL APIs; assert revoked URLs match created URLs and `img.src`/result DOM are empty after each transition; route-leave DOM assertion. |
| AC-37 | The prototype smoke's request check cannot pass a same-origin upload/beacon: it enforces an allowlist (initial GET + local blob GETs only), hooks fetch/XHR/sendBeacon/WebSocket/EventSource, includes a positive-control canary, and checks storage while loaded and after Remove. | Updated CDP smoke log with positive control proving a deliberate request causes failure; see `docs/phase-04/tools/photo_prototype_smoke.py`. |
| AC-38 | New photo copy does not promise unsupported coverage; unsupported state says "not available" and hazard labels name heat, swelling, smoke, sparks and burning smell; copy states a photo cannot establish that a device is safe. | Copy assertions + Council safety review + source record. |
| AC-39 | No new photo route becomes an unrelated standalone viewer; if re-scoped, the photo reference is shown with the guidance it supports (roadmap-faithful) and does not duplicate the diagnostic questionnaire. | Design/user-value review before implementation; route/UX acceptance sign-off. |
| AC-40 | E4-style cleanup is not accepted as a green baseline until all five removed-dialog checks are explicitly approved/updated and all 90 Phase 02 journey checks rerun green. | Full Phase 02 journey log with 90 PASS/0 FAIL (or approved revised count) and owner approval record. |

## Required test matrix for the eventual implementation

- Unit/static: photo copy/source register guard, route parser/canonicalization, observation mapping, absence
  of forbidden APIs/storage/network, feature-budget byte check.
- Browser journey (headless CDP): all supported observations, unsupported route, error types, size/pixel
  rejection, preview, replace, remove, route leave cleanup, keyboard/focus, responsive overflow, light/dark,
  reduced motion, forced colors, storage/network/console checks.
- Regression: Phase 02 unit + journey, Phase 03 unit + journey, legacy harness, evidence check, GL readback.
- Visual evidence: 320/390/844×390/768/1024/1440 fresh screenshots for default, loaded, stop, uncertain and
  unsupported states, light/dark where relevant; inspected and linked in the test report.
- Human/hardware: physical low-end Android + TalkBack, desktop NVDA/VoiceOver, iOS Safari HEIC conversion,
  zoom/reflow, real Windows High Contrast, Lighthouse/axe-core if tooling is approved. These are Phase 05
  or explicit NOT RUN conditions, never inferred from headless results.
