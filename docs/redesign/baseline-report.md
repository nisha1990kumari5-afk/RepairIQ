# RepairIQ presentation-redesign baseline

Date: 2026-12-21
Scope: baseline evidence only. No application source, configuration, dependencies, or pre-existing documentation were manually edited. Validation generated or overwrote `dist/index.html` and the screenshot artifacts listed below. The only manual file edit was this new report, `docs/redesign/baseline-report.md`.

## Verified build result

Command run from `C:/Users/Nagendra/Desktop/RepairIQ`:

```text
npm run build
```

Exit status: **0 (PASS)**.

Observed output:

```text
npm notice run repairiq@0.1.0 build
npm notice run vite build && node scripts/inline-build.mjs

vite v7.3.8 building client environment for production...
transforming...
✓ 25 modules transformed.
rendering chunks...
computing gzip size...
dist/index.html                 21.69 kB │ gzip:  5.64 kB
dist/assets/style-CLh1teRc.css  45.66 kB │ gzip:  8.97 kB
dist/assets/index-cRh4tTd6.js   62.39 kB │ gzip: 21.62 kB
✓ built in 6.10s
inline-build: dist/index.html = 129636 bytes (126.60 KB) after inlining
inline-build: PASS — single-file output within 150KB, dist/assets removed.
```

Final artifact inspection:

| Measurement | Result |
|---|---:|
| `dist/index.html` exact byte size | **129,636 bytes** |
| Preservation limit | 153,600 bytes |
| Remaining headroom | 23,964 bytes |
| Final `dist` entries | `index.html` only |

### Validation-generated files, not manual edits

`npm run build` generated the Vite output and `scripts/inline-build.mjs` produced the final single-file artifact. The build removed `dist/assets` as designed.

| Generated/overwritten artifact | Produced by |
|---|---|
| `dist/index.html` | `npm run build`, including Vite and the inline-build post-step |
| `docs/milestone-3/home-mobile-390.png` | `python scripts/cdp-journey-test.py` |
| `docs/milestone-3/browse-mobile-390.png` | `python scripts/cdp-journey-test.py` |
| `docs/milestone-3/step-1-mobile-390.png` through `step-6-mobile-390.png` | `python scripts/cdp-journey-test.py` |
| `docs/maestro/evidence/guide-mobile-320.png` | `python scripts/cdp-journey-test.py` |
| `docs/maestro/evidence/guide-mobile-390.png` | `python scripts/cdp-journey-test.py` |
| `docs/maestro/evidence/guide-tablet-768.png` | `python scripts/cdp-journey-test.py` |
| `docs/maestro/evidence/guide-1024.png` | `python scripts/cdp-journey-test.py` |
| `docs/maestro/evidence/guide-desktop-1440.png` | `python scripts/cdp-journey-test.py` |

No generated build or test artifact was manually edited.

The inline build enforces `150 * 1024 = 153,600` bytes in `scripts/inline-build.mjs:9` and `:83-85`.

## Verified CDP journey result

Command run from `C:/Users/Nagendra/Desktop/RepairIQ`:

```text
python scripts/cdp-journey-test.py
```

Exit status: **0 (PASS)**. This run started a local HTTP server on port 4173 and headless Chrome CDP on port 9261. It used browser emulation, not a physical Android device.

Observed output (ANSI color sequences from the build omitted):

```text
device: false|iPhone 13
EVAL-ERR {"id": 6, "result": {"result": {"type": "undefined"}}}
guide1: #/devices/phones/apple-iphone-13/problems/p-iphone13-port/guide|Step 1 of 6
EVAL-ERR {"id": 8, "result": {"result": {"type": "undefined"}}}
step2: #/devices/phones/apple-iphone-13/problems/p-iphone13-port/guide/steps/2|2. Check connections and try a wall outlet|focus=guide-step-title
EVAL-ERR {"id": 10, "result": {"result": {"type": "undefined"}}}
back: #/devices/phones/apple-iphone-13/problems/p-iphone13-port/guide
EVAL-ERR {"id": 12, "result": {"result": {"type": "undefined"}}}
fwd: #/devices/phones/apple-iphone-13/problems/p-iphone13-port/guide/steps/2
final: Step 6 of 6 completion=true
notfound hidden= False
malformed hidden= False
m3-step1: PASS true|162|109|visible|1 | text-out=0 text-overlap=0 n=5
m3-step2: PASS true|176|139|visible|1 | text-out=0 text-overlap=0 n=5
m3-step3: PASS true|215|210|visible|1 | text-out=0 text-overlap=0 n=7
m3-step4: PASS true|116|108|visible|1 | text-out=0 text-overlap=0 n=3
m3-step5: PASS true|154|142|visible|1 | text-out=0 text-overlap=0 n=5
m3-step6: PASS true|179|157|visible|1 | text-out=0 text-overlap=0 n=5
m3-mobile-order(step6): PASS 105|622|738|1796|2998|3498
m3-prep-details-closed-on-mobile(390): PASS
m3-fails: 0
EVAL-ERR {"id": 56, "result": {"result": {"type": "undefined"}}}
m3b-suggestions-fit(390x844): PASS 5|674|844|true|5
EVAL-ERR {"id": 61, "result": {"result": {"type": "undefined"}}}
m3b-suggestions-fit(320x640): PASS 5|628|640|true|5
EVAL-ERR {"id": 66, "result": {"result": {"type": "undefined"}}}
m3b-suggestions-fit(844x390): PASS 5|377|390|true|5
m3b-categories-before-exploded-visual+dom(390): PASS true|true
EVAL-ERR {"id": 73, "result": {"result": {"type": "undefined"}}}
m3b-next-step-lands-on-step-heading(390): PASS titleTop=80
m3b-home-view-not-displayed-on-guide-route(390): PASS none|true
a11y-home-route-focus: PASS hero-title
a11y-guide-open-focus: PASS guide-heading
EVAL-ERR {"id": 80, "result": {"result": {"type": "undefined"}}}
m3b-brand-link-goes-home: PASS #/|false|true
m3b-landscape-phone-secondary-collapsed(844x390): PASS false|1171|block
EVAL-ERR {"id": 85, "result": {"result": {"type": "undefined"}}}
m3b-landscape-next-step-visible(844x390): PASS 80|217|390
m3b-320-nav-buttons-single-line: PASS maxHeight=48
m3b-fails: 0
  shot guide-desktop-1440.png ... guideHidden= False
  guide-desktop-1440.png scrollWidth= 1430 innerWidth= 1440
  shot guide-mobile-390.png ... guideHidden= False
  guide-mobile-390.png scrollWidth= 390 innerWidth= 390
  shot guide-mobile-320.png ... guideHidden= False
  guide-mobile-320.png scrollWidth= 320 innerWidth= 320
  shot guide-tablet-768.png ... guideHidden= False
  guide-tablet-768.png scrollWidth= 758 innerWidth= 768
  shot guide-1024.png ... guideHidden= False
  guide-1024.png scrollWidth= 1014 innerWidth= 1024
```

The `EVAL-ERR` lines are emitted by the harness after `Runtime.evaluate` calls whose successful result is `undefined`; they occur after clicks, history operations, scrolling, and input dispatch. They are not counted as assertion failures by the harness. The run nevertheless exited 0 with `m3-fails: 0` and `m3b-fails: 0`. The harness does not assert a browser console-error count or WebGL context count.

The initial route/device/guide/history/final-step/not-found/malformed-route outputs were printed but are not independently converted into `PASS` counters by the harness. The explicit assertion counters are `m3-fails` and `m3b-fails`, both zero in this run.

## Current working features observed

The successful CDP run exercised:

- Direct device-route rendering for iPhone 13.
- Device-to-guide navigation and step 1 rendering.
- Next-step navigation to step 2 with focus on `guide-step-title`.
- Browser back and forward hash restoration.
- Direct final-step rendering with `Step 6 of 6` and completion content.
- Unknown and malformed routes displaying the not-found view (`hidden=False`).
- Six guide illustrations with SVG, labels, captions, visible safety content, and no measured text overflow or overlap.
- Mobile reading order, collapsed preparation disclosure, search-suggestion fit and hit testing, category ordering, step-heading focus/scroll placement, route focus, brand-home navigation, landscape behavior, and 320px navigation-button height.
- Guide screenshots at 320, 390, 768, 1024, and 1440 widths with no horizontal page overflow in those emulated viewports.

Source contracts confirmed during inspection:

- Vite with vanilla JavaScript ES modules and no added runtime framework: `package.json` declares only `vite` as a development dependency.
- Hash routing and browser history remain in `src/lib/router.js`.
- Client-side catalogue/search modules remain in use.
- The guide renderer keeps safety warnings and stop conditions outside collapsible secondary content: `src/lib/guide.js:111-123`.
- Guide source traceability and verification-status rendering remain in `src/lib/guide.js:207-220`.
- The only guide remains `PENDING_VERIFICATION`: `src/data/guides.js:61` and `docs/content/verification-register.md:13-16`.
- System font stacks remain in `src/styles/tokens.css:61-64`.

## Current defects and redesign constraints

These are source-confirmed findings, not newly reproduced runtime failures:

1. **Two WebGL contexts are created.** `src/lib/motion.js:48-60` calls `createScene` independently for `hero-canvas` and `explode-canvas`; each call requests a WebGL context at `src/lib/scene.js:60`. This contradicts the comments claiming one shared context. The approved redesign needs an explicit context/lifecycle decision.
2. **Context restoration does not rebuild GPU resources.** The restoration handler at `src/lib/scene.js:288` calls `buildGl()`, but `buildGl()` at `:290-292` only rereads colors. Shaders, programs, meshes, buffers, and related GL state are not recreated after context loss.
3. **Scene teardown is not wired into routing.** `createScene` returns `dispose()` at `src/lib/scene.js:309-326`, but `initScenes()` stores scenes in a local array and returns no cleanup function at `src/lib/motion.js:44-109`. `src/main.js:41-44` calls initialization without retaining disposal, and `src/lib/router.js` hides views without disposing scenes. Event listeners, observers, animation frames, GL resources, and contexts can therefore remain alive when their views are hidden.
4. **Additional listeners and observers lack teardown.** `src/lib/motion.js:64-108` adds scroll and media-query listeners and an IntersectionObserver without a returned cleanup. `initScrollProgress`, `initReveal`, and `initAmbientMotion` also register persistent listeners/observers without disposal (`:10-36`, `:119-184`). `src/lib/scene.js:269` adds an anonymous `visibilitychange` listener that `dispose()` does not remove.
5. **No-WebGL and partial-init fallback behavior needs verification.** `createScene` returns `null` when context/program creation fails at `src/lib/scene.js:60-65`, but it does not mark failure on the canvas. CSS fallbacks are controlled by `data-webgl="ready"` at `src/styles/scene.css:35-36` and `:209-211`, so the fallback remains visible in those failure cases. This has not been runtime-tested by forcing WebGL failure or context loss.
6. **Reduced-motion scene behavior needs explicit redesign coverage.** `initScenes()` creates scenes in both reduced and non-reduced branches at `src/lib/motion.js:48-55`, and the exploded scene is created regardless at `:57-60`. `renderStatic()` at `src/lib/scene.js:301-307` runs a frame and stops, but the harness did not assert scene pixels, animation state, or fallback behavior under reduced motion.
7. **Landscape hero-stage expectation differs from the historical report.** This run printed `m3b-landscape-phone-secondary-collapsed(844x390): PASS false|1171|block`; the final `block` is `.hero-stage` display. The harness only asserts that preparation is closed, so this is not a failed assertion. Current CSS at `src/styles/scene.css:240-248` changes hero-stage sizing but does not hide it at this breakpoint. The earlier milestone-3 report recorded `stage=none`; that difference should be treated as current-state evidence, not silently copied forward.
8. **Harness diagnostics are noisy.** Multiple `EVAL-ERR` lines appear for expected `undefined` evaluation results. They did not change exit status, but future journey output should distinguish expected undefined results from actual evaluation exceptions.

## Screenshots and artifacts

The CDP run regenerated these artifacts. Sizes below are exact bytes from final filesystem inspection.

| Artifact | Bytes |
|---|---:|
| `docs/milestone-3/step-1-mobile-390.png` | 26,445 |
| `docs/milestone-3/step-2-mobile-390.png` | 26,321 |
| `docs/milestone-3/step-3-mobile-390.png` | 32,601 |
| `docs/milestone-3/step-4-mobile-390.png` | 28,838 |
| `docs/milestone-3/step-5-mobile-390.png` | 24,927 |
| `docs/milestone-3/step-6-mobile-390.png` | 24,684 |
| `docs/milestone-3/home-mobile-390.png` | 255,539 |
| `docs/milestone-3/browse-mobile-390.png` | 33,846 |
| `docs/maestro/evidence/guide-mobile-320.png` | 13,137 |
| `docs/maestro/evidence/guide-mobile-390.png` | 17,061 |
| `docs/maestro/evidence/guide-tablet-768.png` | 26,710 |
| `docs/maestro/evidence/guide-1024.png` | 24,504 |
| `docs/maestro/evidence/guide-desktop-1440.png` | 28,155 |

Existing redesign-era screenshots also remain under `docs/maestro/evidence/redesign-*.png` and `docs/milestone-4/screens/`. They are historical evidence, not outputs of this baseline run.

## Checks not run

- Physical Android hardware testing: **NOT RUN**.
- TalkBack testing: **NOT RUN**.
- NVDA testing: **NOT RUN**.
- Lighthouse: **NOT RUN**.
- axe-core: **NOT RUN**.
- Numeric contrast recalculation: **NOT RUN** in this baseline phase; historical values were not treated as fresh verification.
- Forced WebGL context loss/restoration test: **NOT RUN**.
- Forced no-WebGL fallback test: **NOT RUN**.
- Reduced-motion WebGL visual verification: **NOT RUN** as a separate check.
- Keyboard-only physical-device and screen-reader task completion: **NOT RUN**. The CDP harness exercised selected focus behavior only.
- Visual inspection of newly generated screenshots: the read tool returned no image content in this session, so this baseline does not claim visual approval of those images.

The guide remains **PENDING_VERIFICATION**. Passing the build and emulated journey harness does not constitute human content sign-off, real-device verification, or accessibility certification.

## Baseline handoff constraints

- Preserve the verified build/harness baseline until a measured comparison is recorded.
- Keep the 153,600-byte limit and system fonts.
- Preserve hash routing, browser history, client-side search, catalogue/guide data, safety warnings, stop conditions, source traceability, and pending-verification labels.
- Treat WebGL context count, restoration, route teardown, fallback behavior, and reduced-motion behavior as implementation/validation work for later phases.
- Do not describe CDP emulation as physical-device or assistive-technology proof.
