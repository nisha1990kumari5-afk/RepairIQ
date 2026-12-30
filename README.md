# RepairIQ

Searchable, step-by-step device repair guidance. Find device repair help in 3 steps:
search for your device, browse issues, get guided help. No accounts, no tracking,
nothing uploaded — everything runs in your browser.

## Current scope (content-library expansion — first increment + 7-step iPhone guide)

The source-backed repair-guidance library now ships **10 guides** and **2 interactive
diagnostic flows** for a catalogue of **9 devices / 33 listed problems** (3 categories:
Phones, Laptops, Headphones). Every guide and flow is **PENDING_VERIFICATION** — no
human reviewer has approved any of them; no guide or diagnostic is presented as
verified. **23 problems remain unguided** and show honest "No guide available yet"
states; 31 problems have no diagnostic flow. Audit:
`docs/content/content-coverage-report.md`.
Independent content-library Council verdict: **PASS WITH CONDITIONS**
(`docs/council/content-library-verdict.md`); tests:
`docs/content/test-report.md`.

**Product Phase 06 — Release Readiness & Competition Preparation** remains
**COMPLETE WITH CONDITIONS** (`docs/council/phase-06-release-readiness-verdict.md`);
its reports and local release candidate under `docs/phase-06/` are a historical
snapshot (149,230 B build) superseded by the current content build. Preparation and
validation only: **nothing was deployed, uploaded, published or submitted**.
**Phase 07 owns all actual deployment and competition submission** and requires its
own explicit authorization. **Phase 04 Photo Assistance remains DEFERRED / NOT
STARTED** (Option A, `docs/phase-04/closeout-report.md`); no photo feature exists.

The Studio review branch includes the following features.

- Responsive sticky header with theme toggle and mobile drawer
- Hero with search combobox (keyboard-navigable suggestions, aliases, cross-category
  results with an All categories tab during multi-category searches)
- One Three.js phone shared by the hero and the anatomy section. The hero cycles
  through assembly and separation. Pause or restart with the round control beside
  the four chapter links. Scroll to bring the model into the anatomy section.
  Continue down to lift the screen, cameras, board and battery in order,
  then scroll up to seat them back in the frame. Drag to rotate, adjust layer spacing or use Assemble and Explode.
  Blocked WebGL uses the same sequence in an interactive five-layer SVG diagram.
  Reduced motion or heights of 650 CSS pixels and below use manual controls
  and a static hero fallback where space allows.
  The generated product illustrations and generic 3D phone are for orientation only.
- Ctrl+K or Command+K opens quick search from any page. Escape returns to the current page.
- Category tabs (Phones / Laptops / Headphones), device grid (9 devices / 33 listed
  problems), and device pages with real listed-issue counts
- Problem pages for every listed issue: the 10 guide-bearing problems open a guide
  (and 2 also offer a diagnostic); the other 23 show an honest "No guide available
  yet" state with recovery links instead of dead ends
- **10 illustrated guides:** iPhone 13 charging/port (7 steps incl. Restart),
  Galaxy S23 charging/port (5), Pixel 7 charging/turn-on (4), MacBook Air M1
  battery/settings (4), AirPods Pro 2 charging/cleaning/reset (6), plus 5 further
  guides from the content-library expansion — each with inline SVG diagrams,
  captions/alts, risk labels, visible safety warnings, stop conditions,
  completion/escalation, visible sources and Finish Guide return
- **2 branching diagnostic flows:** iPhone 13 charging (6 questions, 8 outcomes,
  26 terminal paths) and Galaxy S23 charging (4 questions, 6 outcomes, 13 terminal
  paths), one question at a time, Back/Change/Restart, safe stop/escalation outcomes,
  guide links only where relevant, URL-hash state (no persistence), and a persistent
  screen-reader live region. Diagnostic records:
  `docs/content/diagnostic-source-record.md`, `docs/content/diagnostic-verification-register.md`.
- Catalogue notice (pre-hydration and runtime): "Catalogue preview: 9 devices and 33
  listed problems. Guides are pending human verification; problems without a guide
  show honest unavailable states."
- How-it-works, features, safety/privacy, footer disclaimer; no repair instructions
  invented by the platform

## Commands

```bash
npm ci             # install locked dependencies
npm run dev        # dev server with HMR
npm run build      # build and validate the full dist directory
npm run preview    # serves dist/ locally
npm run test:mobile # run Playwright after the build with Chromium installed
node scripts/phase02-unit-test.mjs           # search + content integrity tests
node scripts/phase03-unit-test.mjs           # diagnostic engine/graph/content tests
node scripts/content-library-unit-test.mjs   # content-library sources/status/illustration/coverage checks
python -I -u scripts/phase02-journey-test.py # Phase 02 CDP journey/responsive/a11y + screenshots
python -I -u scripts/phase03-journey-test.py # Phase 03 diagnostic CDP journey/a11y/screenshots
python -I -u scripts/phase05-journey-test.py # Phase 05 heading/width/safety/honesty checks
python -I -u scripts/content-library-journey-test.py # content guides/diagnostic states journey (59 checks)
python -I scripts/cdp-journey-test.py        # legacy full journey harness
python -I scripts/cdp-evidence-check.py      # context-loss/reduced-motion/forced-colors
python -I scripts/gl-readback-check.py       # software-GL readback (orientation UNPROVEN)
python -I scripts/phase06-axe-check.py       # axe-core 4.10.2, 11 route/theme states
python -I scripts/content-library-axe-check.py # axe-core 4.10.2, 16 content states
python -I scripts/phase06-lighthouse.py final # Phase 06 Lighthouse route set (npx lighthouse 13.9.1)
python -I scripts/phase06-capture-evidence.py # fresh Phase 06 screenshots
python -I scripts/phase06-validate-rc.py     # local Phase 06 release-candidate validation/checksums
```

Run browser suites sequentially (parallel headless Chrome timed out in this
environment).

## Project structure

```
index.html            Semantic page shell + theme bootstrap + static catalogue notice
vite.config.js        base ./, esnext, multi-chunk; gzip-embeds content blob; decode-failure notice
scripts/
  inline-build.mjs    Post-build: enforces multi-asset byte gates (entry and files ≤5 MB each, total ≤15 MB; removes over-gate dist)
  phase02-unit-test.mjs / phase03-unit-test.mjs / content-library-unit-test.mjs   Node assert unit suites
  phase02-journey-test.py / phase03-journey-test.py / phase05-journey-test.py / content-library-journey-test.py
  cdp-journey-test.py / cdp-evidence-check.py / gl-readback-check.py
  phase06-axe-check.py / content-library-axe-check.py / phase06-capture-evidence.py / phase06-lighthouse*.py
src/
  main.js             Entry point — styles, then isolated motion + UI init
  styles/             Studio tokens, layout, component and scene CSS
  data/catalog-data.js    Catalogue: 3 categories, 9 devices / 33 problems + search aliases (compressed in build)
  data/guides-data.js     10 source-backed guides, all PENDING_VERIFICATION (compressed in build)
  data/diagnostics-data.js 2 diagnostic flows, all PENDING_VERIFICATION (compressed in build)
  data/catalog.js, guides.js, diagnostics.js  Readable re-export wrappers used by app/tests
  lib/routes.js       Shared section ids + home-route classifier
  lib/search.js       Pure search/suggest functions (aliases, compact, category terms)
  lib/status.js       Shared guide/diagnostic status wording (VERIFIED vs not approved)
  lib/diagnostic-engine.js  Pure diagnostic trail replay, depth + graph validation
  lib/diagnostic.js   Diagnostic view renderer (reuses problem/guide shell)
  lib/router.js, guide.js, illustrations.js  Hash routing, problem/diagnostic/guide views
  lib/ui.js, search-ui.js  Tabs, cross-category search, combobox, drawer, theme, cards
  lib/studio.js       Quick search, category shortcuts and example searches
  lib/exploded-view-trigger.js, phone-graphics.js   Shared hero and anatomy model with scroll controls
  lib/motion.js, world3d.js   Progress and reveal effects. The old fixed world stays disabled.
public/assets/        Local illustrations, responsive hero and macro image
docs/content/         Coverage report, source/verification registers, test report, evidence logs/screenshots
docs/council/         Independent Council verdicts (milestone 2/3, Phase 02–06, content-library)
docs/phase-02/ ... docs/phase-06/  Phase reports, logs, screenshots, local release candidate
```

## Production output

Run `npm run build` and serve the entire `dist/` directory. The HTML references
four local WebP files and two JavaScript modules for the optional 3D section.
The review build measured 177,005 bytes for the entry and 1,248,340 bytes in total.
The build checks the entry and each asset against a 5,000,000-byte limit and the
whole output against 15,000,000 bytes. Keep the directory structure intact.

Phase 07 deployment uses `docs/phase-06/deployment-runbook.md` (current Embarko docs: because the current build is over 150,000 B, the **multi-part upload path** `start_upload`/`add_upload_files`/`deploy_upload` is the primary route; one-call `deploy_app` applies only if a future build is ≤150,000 B; HTTP/upload-page fallbacks). Do not deploy, upload, publish or submit without separate Phase 07 authorization; never claim verified repair content while all 10 guides and 2 diagnostic flows remain `PENDING_VERIFICATION` and 23 problems have no guide. For the review branch’s local test results and outstanding device checks, see the latest handoff in `AGENTS.md`.

## Accessibility & motion

- Contrast tokens measured AA in both themes; standalone axe-core reports 0 violations
  but flags `color-contrast` incomplete for manual review: Phase 06 run (11 states)
  32 nodes; content run (16 states) 64 illustration SVG `<text>` nodes; v5 contrast
  checker 44 elements × 2 themes → 0 below-AA failures. Manual token estimates for
  the main illustration pairings pass AA (13.71:1 dark text, 7.50:1 dark marker,
  14.69:1 light text, 7.31:1 light marker); this is not an automated axe pass.
- Keyboard: combobox suggestions/clear, tabs (roving tabindex; hidden All tab skipped),
  skip link, guide next/previous/finish, device-card Enter/Space navigation
- Reduced motion: manual diagram controls, no scene animation, reveals visible; forced-colors:
  ButtonText borders on cards, device rows, guide status, buttons, search controls
- Lighthouse (Phase 06, Lighthouse 13.9.1; not re-run after the content changes):
  accessibility/best-practices/SEO 100 on tested routes; performance **mobile 64–70,
  desktop 87** — below the ≥90 requirement, see
  `docs/phase-06/performance-remediation.md`; never claim ≥90.
- Not run (no claims): physical Android/iOS, TalkBack, NVDA, VoiceOver, real
  200%/400% browser zoom, real Windows High Contrast, physical GPU
  pixels/orientation, real Safari/Firefox (including the decode-failure message).
  (360/430/640/320 widths covered by headless emulation.)
