# REPAIRIQ - System Architecture

## 10. Milestone 4 Addendum — WebGL 3D (2026-12-20)
- Micro WebGL engine: `src/lib/gl-core.js` (mat4, procedural geometry, shaders),
  `src/lib/scene.js` (hero + exploded scenes, one canvas pattern, IO-gated rAF,
  DPR cap 2, context-loss handling, dispose).
- No new dependencies. Build: 129,636 bytes single-file (gate 153,600).
- Motion: `src/lib/interactions.js` (magnetic buttons, card tilt+sheen),
  `src/styles/scene.css` + `src/styles/interactions.css`.
- Theme changes re-read CSS custom properties via `repairiq:theme-change` event.
- Reduces to static SVG/CSS-3D fallbacks when WebGL or reduced-motion is active.

---

## 1. Technology Stack
- **Frontend**: Static HTML/CSS/JS (Vite or plain) — zero backend, zero API keys
- **Hosting**: Embarko (free, compatible deployment) — `name.embarko.app` address
- **Search**: Client-side filtering of predefined repair dataset
- **Photo assistance**: Optional file input (local only, no AI analysis)

## 2. Data Model
- Devices: { id, name, category (phones/laptops/headphones), brand, model }
- Problems: { id, deviceId, title, description, category, severity }
- Steps: { id, problemId, stepNumber, instruction, imageUrl?, safetyWarning? }
- Search index: device name tokens + problem keywords

## 3. Search Engine
- Client-side substring matching against device names and problem titles
- No external services, no API calls
- Fuzzy-tolerant: matches "iPhone" → "iPhone 13", "Samsung" → "Galaxy S23"

## 4. Troubleshooting Engine
- Structured decision tree per problem
- Each step includes: instruction text, optional safety warning, optional image reference
- Linear progression: step 1 → step 2 → ... → resolution
- Keyboard-navigable, screen-reader friendly

## 5. Optional Photo Assistance
- File upload input for user-captured photos
- Display captured image alongside steps
- No AI processing — purely visual reference for user
- Helpful for: "what does [broken part] look like?", "connectors alignment?"

## 6. Security & Privacy
- Input validation at all boundaries (form inputs, file uploads)
- No collection of unnecessary personal data
- No external API calls, no third-party tracking
- All data client-side or in Embarko account only

## 7. Deployment Architecture
- Single HTML page deployment via Embarko `deploy_app`
- App name: lowercase, 3-63 chars, letters/digits/dashes
- Live link: `your-app-name.embarko.app`
- Must stay live until winners announced (Jan 9, 2027)
- Claim link opens after 24h to keep app past initial period

## 7b. Visual Redesign Addendum (2026-12-20, approved technical notes)
- No new dependencies. 3D is CSS-3D (preserve-3d DOM layers); scroll scrub
  via rAF-throttled `--explode` custom property, IntersectionObserver-gated.
- Canvas swarm is original 2D code in `src/lib/motion.js`; one-shot, stops
  when offscreen/settled. No assets, fonts, or network calls added.
- Output remains a single self-contained file: 71,600 bytes (gate 153,600).
- Future Milestone 2 options (not yet adopted): View Transitions API for
  hash-route changes; CSS scroll-driven animations when Baseline-universal.

## 7c. Milestone 2 Addendum — Hash Routing & Guide Engine (2026-12-20)
- Routes: `#/`, `#/<section>`, `#/devices/<cat>/<device-id>`,
  `#/.../problems/<problem-id>/guide[/steps/<n>]`, not-found fallback.
  Single source of truth is the hash; step nav is real hash links.
- Data split: `src/data/catalog.js` (devices/problems),
  `src/data/guides.js` (guides keyed by problemId, sources, status).
  `src/lib/router.js` (parse/render device view), `src/lib/guide.js`
  (step engine). Adding a guide = data entry + register row only.
- Output: 92,400 bytes single-file (gate 153,600). No new deps.

## 8. Zero-Budget Constraints
- No paid APIs, subscriptions, or credits
- All dependencies from free CDNs or vanilla JS
- Embarko free tier deployment
- No server infrastructure costs

## 9. Milestone 3 Addendum (2026-12-20)
- Illustrations: `src/lib/illustrations.js` — `buildIllustration(step)`
  renders `<figure>` from `step.illustration {kind, caption, alt}` in
  `src/data/guides.js`. Six kinds for the one verified-slice guide;
  adding a guide step = data entry + kind (or fallback). Inline SVG,
  `createElementNS`, zero assets/deps.
- Animation lifecycle: `src/lib/motion.js` holds ONE shared
  IntersectionObserver (`refreshReveals`, idempotent via
  `dataset.revealObserved`); `src/lib/router.js` calls it in
  `showView()` after every render and restarts `.route-enter`.
  `initAmbientMotion` toggles `.ambient-paused` (off-screen/hidden).
  Search suggestions fit the viewport via `fitListbox()` in
  `src/lib/search-ui.js`; `<section id="browse">` sits before `#exploded`
  in the DOM (no CSS `order`); `.brand` links to `#/`.
  Output: 106,328 bytes single-file at handoff (gate 153,600). No new deps.

## 12. Product Phase 03 Addendum — Interactive Diagnostic Paths (2026-12-23)
- Route contract adds `#/devices/<category>/<device-id>/problems/<problem-id>/diagnose`
  and `.../diagnose/<answerId>/<answerId>...` (each segment is a chosen answer ID; the
  URL trail is the single state source — no localStorage/sessionStorage/persistence).
  A `/diagnose` URL for a problem with no flow canonicalizes via `history.replaceState`
  to the problem route; unknown device/problem IDs return not-found; an invalid answer
  trail renders a safe "diagnostic link is not valid" state with restart/back links.
- Data split: `src/data/diagnostics.js` keyed by problemId. Flow schema: `id`,
  `problemId`, `deviceId`, `status`, `title`, `source`, `entry` (bare question id),
  `questions[{ id, text, help?, stop?, answers: [[answerId, label, 'q:<id>'|'o:<id>']] }]`,
  `outcomes{ id: { kind, title, body, guide? } }`. `kind` is one of stop/service/check/
  resolved/info/limited. Shared safety/help wording is referenced from `src/data/guides.js`
  where the facts are the same; short outcome summaries, stop notes and new wording are
  traced in `docs/content/diagnostic-source-record.md`. Only `p-iphone13-port` has a
  flow (`diag-iphone13-charging`, 6 questions, 8 outcomes, 22 terminal paths, max depth
  6, no cycles); status remains `PENDING_VERIFICATION`.
- Engine: `src/lib/diagnostic-engine.js` is pure (no DOM/router). `stepDiagnostic(flow,
  trail)` replays the trail and returns question/outcome/invalid (fail-closed on unknown
  or extra answers, missing targets/outcomes, prototype-chain keys, malformed data,
  repeated question loop); `maxQuestions(flow)` computes max depth without hanging on
  cycles; `validateDiagnostics(flows, { devices, guides })` validates the full graph
  (IDs, duplicates, targets, outcomes, reachability, catalog/guide associations, cycles,
  missing answers, invalid kinds, bare entry id). The validator is tree-shaken from the
  production bundle to protect the size gate and is enforced by
  `scripts/phase03-unit-test.mjs` (24 checks).
- Rendering: `src/lib/diagnostic.js` renders the diagnostic into the shared
  `#problem-view/#problem-root` shell (no new view section), using existing
  `.guide-section`, `.guide-status`, `.guide-progress`, `.problem-actions`,
  `.guide-outcome`, `.guide-list`, `.problem-link` primitives plus small `.diag-*`
  styles. Order is back link, h1, pending status, panel, source brief, review list so
  the question fits the small landscape first viewport. One persistent `#diag-live`
  region in `index.html` is updated asynchronously; the state heading is always focused
  on diagnostic routes (scroll only on same-route transitions); outcomes link the guide
  only for limited/check/service and use text kind labels (Stop/Service/Safe check/
  Resolved/Info/Limited) with stop/service/resolved tints. Problem page keeps one
  guidance card; when a flow exists a secondary `Start troubleshooting` + pending chip
  sit beside the primary guide action; problems without a flow get one plain honest
  sentence. Missing `/guide` and `/diagnose` URLs canonicalize to the problem page.
- Build: `scripts/inline-build.mjs` compacts HTML markup only (outside style/script
  bodies): comments removed, tag/block whitespace folded, simple attribute values
  unquoted, XML slash dropped on HTML void elements; script/style bodies preserved;
  local-reference assertion re-run on the written markup (quoted or unquoted). Dead
  CSS/tokens pruned. The 153,600 B hard gate is unchanged; Vite-only deps unchanged.
  Final output: **153,255 B** single `dist/index.html` — PASS under 153,600 B (345 B
  headroom), above the 150,000 B preferred single-call Embarko deploy threshold:
  recorded decision `docs/phase-03/byte-scope-decision.md` requires the multi-part
  `start_upload`/`add_upload_files`/`deploy_upload` path in Phase 06 (not a hard app
  limit; path not yet exercised).
- Evidence: `docs/phase-03/implementation-report.md`, `test-report.md`, logs, 20 fresh
  screenshots; `scripts/phase03-unit-test.mjs`; `scripts/phase03-journey-test.py`;
  Council record `docs/council/phase-03-diagnostics-verdict.md`.

## 11. Product Phase 02 Addendum — Core Platform (2026-12-23)
- Route contract adds `#/devices/<category>/<device-id>/problems/<problem-id>`
  (`problem` view, rendered into `#problem-view`). `/guide` without a published guide
  canonicalizes via `history.replaceState` to the problem route; unknown device/problem
  ids return not-found. Existing home/section/device/guide routes unchanged.
- Search stays pure in `src/lib/search.js`; `catalog.js` carries search-only
  `aliases` on devices/problems plus `CATEGORY_ALIASES`. `ui.js` searches the whole
  catalogue first, exposes a search-only `All categories` tab for multi-category
  matches (hidden otherwise), and restores the previous category on clear.
  `search-ui.js` suggestion problem items carry `problemId` and route to the guide or
  problem page.
- Status wording is centralized in `src/lib/status.js`; only `VERIFIED` claims human
  approval. Device/problem/guide views all use it; sources brief visible in guide head.
- Evidence: `docs/phase-02/implementation-report.md`, logs, 21 fresh screenshots;
  `scripts/phase02-unit-test.mjs`, `scripts/phase02-journey-test.py`.
- Build: 148,932 B single `dist/index.html` (<150,000 transport threshold and <153,600
  gate). No new dependencies; Vite-only; no network/AI/backend/upload.
