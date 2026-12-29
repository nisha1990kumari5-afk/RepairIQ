# REPAIRIQ Product Phase 04 — Photo Assistance: Preflight & Go/No-Go Report

Date: 2026-12-23
Scope: pre-implementation feasibility assessment only. **No Photo Assistance feature was implemented.**
Project: `C:\Users\Nagendra\Desktop\RepairIQ`

**Preflight recommendation: NO-GO for implementation under the current frozen constraints.**

> **Closeout (2026-12-24):** product owner recorded **Option A — DEFER PHASE 04**
> (`docs/phase-04/closeout-report.md`). Preflight COMPLETE; implementation NOT STARTED;
> Photo Assistance DEFERRED. Findings and §17 options below are unchanged.
Independent Council review (8 dimensions) agrees: **NO-GO**. The local-only concept is technically
feasible and a slim prototype passed 24/24 strengthened functional/privacy smoke checks, but it costs
4,791 bytes; the only tested safe recovery leaves **242 bytes** under the 153,600-byte hard gate after
deleting unrelated unreachable dialog code and its tests, and the preferred 150,000-byte target is not
reached. Council also found a product-value blocker: the four observation choices largely duplicate the
existing diagnostic flow and the photo contributes no detected information, so the broader observation
workflow is not justified. The recommended next step is **defer (Option C)** unless the owner authorizes a
new, narrower preflight for the roadmap-faithful plain local photo reference plus a funded byte-recovery
spike. This is a defensible preflight decision, not an implementation disguised as a feasibility report.

Supporting records:
- [`byte-budget-analysis.md`](byte-budget-analysis.md)
- [`privacy-and-safety-design.md`](privacy-and-safety-design.md)
- [`acceptance-criteria.md`](acceptance-criteria.md)
- [`docs/council/phase-04-preflight-verdict.md`](../council/phase-04-preflight-verdict.md)
- Baseline logs and isolated experiment logs: `docs/phase-04/logs/`
- Reproducible audit/smoke tools: `docs/phase-04/tools/`

---

## 1. Current project baseline (independently rebuilt this session)

All commands were run from the project root on Windows; baseline logs are in `docs/phase-04/logs/`.

| Check | Command | Exit | Confirmed result |
|---|---|---|---|
| Production build | `npm run build` | 0 | **153,255 B** single `dist/index.html`; `dist/` contains only `index.html`; gate 153,600 B PASS (345 B headroom); preferred 150,000 B exceeded by 3,255 B |
| Phase 02 unit | `node scripts/phase02-unit-test.mjs` | 0 | **12/12 PASS** |
| Phase 03 unit | `node scripts/phase03-unit-test.mjs` | 0 | **24/24 PASS** |
| Phase 03 journey | `python -I -u scripts/phase03-journey-test.py` | 0 | **87 PASS / 0 FAIL**, console/network PASS `[]` |
| Phase 02 journey | `python -I -u scripts/phase02-journey-test.py` | 0 | **90 PASS / 0 FAIL**, console/network PASS `[]` |
| Legacy harness | `python -I scripts/cdp-journey-test.py` | 0 | **86 PASS / 0 FAIL**, `phase9-failures: 0 []` |
| Evidence check | `python -I scripts/cdp-evidence-check.py` | 0 | **12 PASS / 0 FAIL**, `evidence-failures: 0 []` (headless software GL) |
| GL readback | `python -I scripts/gl-readback-check.py` | 0 | **4 PASS / 0 FAIL**, `orientation: UNPROVEN` (SwiftShader) |
| Dependencies | `npm ls --depth=0` | 0 | `repairiq@0.1.0` → `vite@7.3.8` only |
| Version control | `git status` | 128 | not a git repository; no commit/deploy |

Architecture and content confirmed from source:
- Static-first Vite + vanilla JS/HTML/CSS, single self-contained HTML output; hash routing; no backend,
  accounts, analytics, external fonts/CDNs or remote assets. No image assets exist in `src/` or `dist/`.
- 3 categories, 9 devices, 33 listed problems. One guide (`p-iphone13-port`, `PENDING_VERIFICATION`);
  one diagnostic flow (`diag-iphone13-charging`, 6 questions, 8 outcomes, 22 paths, `PENDING_VERIFICATION`);
  32 problems have no guide or flow. Source and verification registers are unchanged.
- Existing test runs regenerate Phase 02/03 evidence PNGs by design; application source was not changed by
  the baseline reruns.

## 2. Approved Phase 04 scope and document conflict

**Conflict identified.** `Phases.md` currently says only "Future scope: optional local-only photo reference
input alongside steps; no AI analysis, never uploaded; accessibility/privacy tests." `Architecture.md` §1/§5
similarly describes an optional file input "displayed alongside steps"; `index.html` marketing says a local
photo will be attachable as a visual reference. The current Phase 04 preflight brief is broader: local
preview plus human-selected observations that connect to existing diagnostic/guide paths and explicit
unavailable/safety/escalation outcomes.

**Recommended resolution (requires product-owner approval; not silently changed here):**
1. Keep the existing roadmap promise: optional local-only photo reference with no AI/upload, ideally shown
   alongside the existing guidance it is meant to support.
2. Do **not** approve the broader observation-triage workflow from the preflight brief now. Council found
   that its four choices largely restate the existing charging diagnostic (heat/swelling → `stop`, damaged
   cable/adapter → `damaged`, port → `port`, none/not sure → same diagnostic entry) and the unanalysed photo
   adds no decision information. It is a scope expansion requiring user evidence and more bytes than exist.
3. If the owner still wants Photo Assistance, authorize a **new narrower preflight** for a roadmap-faithful
   plain local reference preview embedded in the existing problem/guide guidance (no separate `/photo`
   triage workspace, no observation mapping), coupled with a funded byte-recovery spike. Do not assume the
   current route/module prototype is that design.
4. Leave Phase 04 `NOT STARTED` in `Phases.md`; record the preflight NO-GO and this planning position.
   Both 150,000 B and 153,600 B thresholds remain unchanged.

**Tested observation-workflow scope (evaluated, NOT recommended for implementation):**
- Optional "Photo check (optional)" entry on the supported problem page only (`p-iphone13-port`).
- Native file picker → local preview → Remove → four user-selected observation choices. This duplicates
  the existing diagnostic questions and is not justified by user evidence.
- Hazards/visible damage map to existing stop/service outcomes (no guide link); uncertain/none maps only to
  the existing diagnostic entry; no automatic guide links or answer injection. Prototype defects found by
  Council (safety guidance gated behind successful decode, cleanup/heading contract, capability gating,
  accessible error/focus semantics) must not be promoted unchanged.

**Explicitly out of scope:** AI/ML/image analysis/OCR/object detection, remote processing/upload, zoom/pan/
crop/rotate/annotate/editor/canvas, saving/sharing/exporting photos, new dependencies, accounts, analytics,
guide-content expansion, deployment, and changing either size threshold.

## 3. Feature options considered

| Capability | Evaluation | Recommendation |
|---|---|---|
| Local image selection | Native `<input type="file" accept="image/jpeg,image/png,image/webp">`; no `capture`, no camera permission; validate MIME and 8 MiB; reject SVG/GIF/HEIC; browser decode is the real parser | **Include** |
| Preview | Blob URL on one `<img>` (`decoding="async"`, generic alt, max-width 100%, max-height 60vh); no FileReader/canvas | **Include** |
| Remove / replace | Native button; revoke previous object URL; clear DOM and file input; refocus picker | **Include** |
| Human observations | Evaluated as four self-reported choices reusing existing outcomes; Council found they duplicate the diagnostic flow, add no photo-derived information and require more bytes than fit | **Do not include** in a first narrower scope; revisit only with user evidence and approved bytes |
| Zoom / pan / crop / rotate | Custom controls would add JS/CSS/DOM, keyboard/touch conflicts, new state and byte cost; native browser pinch/page zoom remains available | **Do not include in Phase 04**; re-evaluate only with user evidence |
| Annotate / draw / SVG overlay | Requires pointer/touch state, clearing, accessibility alternatives and persistent export; adds scope and privacy questions without evidence it helps this journey | **Do not include** |
| Canvas processing | Decodes a full pixel buffer (another copy), complicates memory, EXIF, taint and accessibility; no need for a preview | **Reject** |
| Observation auto-links to guides | Would bypass diagnostic safety/verification rules and risk arbitrary mappings | **Reject** |
| Separate device-page entry | Device page already leads to the problem page; extra entry would duplicate paths and add bytes | **Reject** |

Technical option comparison (with existing architecture and constraints):

| Option | Fit / bytes / maintenance | Accessibility / mobile / privacy / security | Verdict |
|---|---|---|---|
| Native file input + File/blob APIs | No dependency; smallest complete option; prototype total +4,791 B | Native picker/keyboard/AT; works on modern mobile/desktop; local only; browser decoder handles malformed files; MIME checks are not proof of safety | Chosen |
| Local object URL preview | Tiny API surface; one URL/one image; explicit revocation | No upload; releases on Remove/route leave; browser memory still used; revoke is mandatory | Chosen |
| Canvas viewer/processor | Adds decode/memory copies and code; risks taint/EXIF loss and mobile memory | Needs accessible fallback for every visual operation; not justified | Rejected |
| CSS zoom/pan | Adds pointer/keyboard/touch state and CSS; moderate bytes and test burden | Double-tap/pinch conflicts; keyboard arrows needed; not needed for reference viewing | Deferred |
| SVG overlay annotations | Adds state, clearing, screen-reader equivalent and export risk | Hard to make non-visual; not needed | Rejected |
| Browser-native image zoom/display | Zero custom image code; relies on browser pinch/page zoom | Consistent with platform expectations; not an in-app inspection tool | Chosen as substitute |
| Large image library (e.g. viewer/editor) | New dependency violates Vite-only policy and byte gate; unnecessary | Adds supply-chain/maintenance risk | Rejected |

## 4. Recommended user experience

**Recommended product UX (future, separate preflight):** keep the roadmap promise only — an optional,
local-only photo reference shown with the existing guidance it supports, with native picker/preview/remove
and an always-visible route back to the existing safety-first diagnostic entry. Do not create a second
triage questionnaire or a standalone image-viewer destination. No evidence currently shows this is worth
its bytes before the open content/quality gates, so the default is defer.

**Tested observation-workflow prototype (evaluated, rejected for now; do not ship unchanged):**
1. Problem-page action `Photo check (optional)` beside guide/troubleshooting; separate `/photo` route in
   the problem shell with draft banner, privacy/safety paragraph, "Choose a photo" control and Remove.
2. Preview bounded by `max-width:100%`, `max-height:60vh`, generic alt, no filename/path; four observation
   buttons (Swelling/heat/burning; Damaged cable/adapter; Bent/wet/blocked port; None visible / not sure)
   mapped to existing `stop`/`damaged`/`port` outcomes or the bare diagnostic entry; no guide links on stops.
3. Errors for unsupported type, over 8 MB, over 16 MP and unreadable image; Remove clears preview and
   revokes the URL; unsupported-problem `/photo` canonicalizes to the problem page with one limitation line.
4. Preserve Industrial Editorial tokens/components, 44px targets, focus-visible, reduced-motion and
   forced-colors conventions; no new motion.

**Council defects in that prototype (must be fixed in any future implementation):**
- Safety choices and guided-questions fallback are hidden until a valid photo decodes; a user with a
  swelling/heat hazard and a rejected file sees no stop advice on the photo page. Hazard guidance and the
  bare guided-questions entry must be visible regardless of photo state (problem page remains an alternate
  route, so no complete dead end).
- Error text uses polite `role="status"` and is not linked to the refocused input; no `aria-describedby`
  error association; repeated errors may not re-announce. Result heading lacks body association/live text.
- Route-leave cleanup revokes the URL but does not clear `<img src>`/hidden DOM; skip-link/problem-shell
  `aria-labelledby` targets `problem-heading`, not the photo heading; photo support is inferred from
  “has a flow” instead of an explicit capability flag.
- Label "Swelling/heat/burning" omits smoke/sparks/burning smell; one uncertain-outcome sentence is new,
  not reused; short landscape hides choices under the 60vh preview; no selected/group state; forced-colors
  picker boundary missing; no prototype screenshots exist. These are evidence that the 242 B margin is
  not a production-ready design.

## 5. Recommended technical architecture

The architecture below describes the tested observation prototype and the corrections any future
implementation must carry; it is **not** an implementation recommendation under current constraints. If
Photo Assistance is re-scoped to a plain inline reference preview, a new preflight should measure that
simpler design instead (it can avoid a new route, observation data and most module bytes).

- **Route (prototype):** exact `#/devices/<cat>/<device-id>/problems/<pid>/photo` rendered into
  `#problem-view/#problem-root`. Unknown IDs/extra segments 404; unsupported canonicalizes via
  `history.replaceState` to the problem route with `missingPhoto` and one honest note. **Correction:** use
  the existing `problem-heading` id or update the view's `aria-labelledby`/skip-link contract so `/photo`
  does not leave `#problem-view` labeled by a non-existent heading or an inert skip link.
- **Capability gate (correction):** never infer photo support from `getDiagnostic()` alone. Add an explicit
  supported-problem/capability identifier so a future Phase 05 flow cannot silently inherit iPhone-charging
  observation labels/outcomes. Unsupported problems must not show the action.
- **Module (prototype):** one renderer module (`src/lib/photo.js`, ~6 KB source / +4,791 B production delta
  including router/action/CSS) with pure DOM via `createElement`/`textContent`, no `innerHTML`, no new
  dependency. Future inline preview should be measured separately; it may not need a module or route.
- **Entry:** one optional link in the supported problem's `.problem-actions` row (prototype). No direct guide
  entry; guides stay reachable only through existing diagnostic outcomes/problem page. No separate device-page
  entry.
- **Data:** stop outcomes reuse `DIAGNOSTICS['p-iphone13-port'].outcomes` (`stop`, `damaged`, `port`); all
  new observation/privacy/limitation copy requires its own source and pending-verification records. No
  guide/diagnostic status changes.
- **Cleanup (correction):** a single dispose function must revoke the active object URL **and** clear
  `<img src>`, preview/result DOM, handlers and any active File/state on replace, Remove and leaving the
  route; call it from the shared router cleanup. Prototype only revoked the URL, leaving revoked `src` and
  hidden result DOM in `#problem-view`; it also lacked a `pagehide` listener. Smoke tests must assert cleared
  DOM as well as revoked URLs, and the final implementation should decide `pagehide` explicitly.
- **Testing hooks:** wrap `URL.createObjectURL`/`revokeObjectURL`, Network events and storage checks in
  CDP; use request allowlists/hooks rather than excluding same-origin requests. No test-only production code.
  The prototype smoke script under `docs/phase-04/tools/` is a template, not a substitute for final
  integrated a11y/fixture tests.

## 6. Browser compatibility and limits

- Uses only baseline web platform features already appropriate to the project's ES2020/latest-two-browsers
  target: native file input, File/Blob, `URL.createObjectURL/revokeObjectURL`, `<img>` load/error,
  `naturalWidth/Height`, CSS grid/flex and existing tokens. No `DecompressionStream` in the recommended path.
- Target matrix: Chrome, Firefox, Safari, Edge latest two; iOS Safari and Chrome Android. These are **NOT
  RUN** on real devices in preflight; only headless Chrome CDP was used. No compatibility guarantee is claimed.
- Supported formats: JPEG, PNG, WebP. SVG is excluded as active/scriptable and unnecessary; GIF excluded for
  animation/memory; HEIC is not universally browser-decodable and must be tested (iOS picker may transcode
  to JPEG, but do not claim it). Unsupported/corrupt types show an honest error.
- Limits: 8 MiB compressed file before URL creation; 16,000,000 decoded pixels after load. Basis: 16 MP ×
  4 bytes RGBA ≈ 64 MB raw decoded surface, a practical mid-range mobile decode bound; typical 12 MP phone
  photos fit (~48 MB RGBA). This is a heuristic, not a safety guarantee; pixel rejection occurs after the
  browser's decode attempt. Real 12–16 MP and >16 MP fixtures/device tests remain required.
- The packed-JS experiment (gzip + `DecompressionStream`) would add browser/CSP/runtime-injection risk and
  failed its test run; it is not part of the recommended compatibility envelope.

## 7. Privacy and image-lifecycle design

Full detail and threat table: [`privacy-and-safety-design.md`](privacy-and-safety-design.md). Key points:
- File selection is browser-local, never a remote upload. No fetch/XHR/WebSocket/beacon/analytics/CDN.
- One blob URL on one `<img>`; no FileReader/canvas/re-encode; no filename/path in DOM; no EXIF parse or
  claim of metadata removal; no storage/URL/state persistence.
- Revoke URL on replace, Remove and route leave; clear `src` and DOM; one image at a time; no retained File
  in app state. Page teardown releases remaining memory.
- Client-side MIME allowlist is UX only, not proof of file safety; corrupted files are handled by the
  browser decoder error path; SVG excluded. 8 MiB/16 MP are memory heuristics; decoder attacks and peak
  decode memory are residual risks. Do not claim “safe images” or “sanitised metadata”.
- Strengthened headless prototype smoke verified local selection, unsupported/oversize/corrupt rejection,
  1×1 PNG preview, no filename/path in DOM/source, observation outcomes, Remove revocation, route-leave
  revocation, no photo storage (local/session/IndexedDB/Cache/cookies/history while loaded and after remove),
  request allowlist (only initial document + local blob GETs), zero fetch/XHR/beacon/WebSocket/EventSource
  hooks and no runtime exception (**24 PASS / 0 FAIL**). It still does not prove accessibility, JPEG/WebP,
  >16 MP/boundary fixtures, MIME spoofing, EXIF, DOM clearing on route leave, or real-device picker safety;
  those remain required tests and known prototype gaps. The earlier same-origin-allowing network check was
  corrected during Council remediation; do not cite the earlier 22-check run as proof of no same-origin leak.

## 8. Safety and escalation design

Full detail: [`privacy-and-safety-design.md`](privacy-and-safety-design.md) §5. Key mapping for the one
supported problem:

| User observation | Outcome shown | Guide link | Source |
|---|---|---|---|
| Swelling/heat/burning | Existing `stop` outcome ("Stop - do not continue"; unplug only if safe; qualified service) | No | Pending `diagnostics.js` derived from pending guide safety notes |
| Damaged cable/adapter | Existing `damaged` stop outcome (do not use damaged accessories; known-good or service) | No | Pending `diagnostics.js` |
| Bent/wet/blocked port or corrosion-like marks | Existing `port` stop outcome (may need service; never insert tools/liquid) | No | Pending `diagnostics.js` + guide stop notes |
| None visible / not sure | "Not enough information"; link to bare `/diagnose` entry (safety question first) | Via diagnostic flow only | Existing Phase 03 flow, unchanged |

- **Always-available safety fallback (Council condition):** hazard stop guidance and the bare guided-questions
  entry must be visible on any Photo-Assistance page regardless of whether a photo loads. A rejected,
  oversized or corrupted image must never hide safety escalation behind a successful decode. The prototype
  hid its observation choices and diagnostic link until `onload`; that is a design defect to fix if this
  workflow is ever revisited.
- No answer IDs are injected; photo assistance never bypasses the diagnostic engine, safety screen or
  verification rules. No direct guide links from photo choices; stop/escalation copy stays visible, not
  collapsed; no colour-only meaning.
- Visible instruction: "Do not open, press or manipulate the device for a better photo." Copy never says
  a photo confirms safety or a fault; make it explicit that a photo cannot establish that a device is safe.
  Every result carries "Your observation — not a diagnosis." Hazard labels must name heat/swelling, smoke,
  sparks and burning smell; the prototype label "Swelling/heat/burning" was too narrow.
- Existing guide/flow stay `PENDING_VERIFICATION`; all new photo copy (observation labels, privacy, draft,
  errors, "not enough information" sentence, limitation text) requires its own source record and pending
  verification register. No reviewer/date/status is invented.
- 32 problems remain honestly unsupported; direct `/photo` canonicalizes to the problem page with one
  limitation sentence and recovery links. Do not promise "yet" for unsupported coverage without a content
  source/plan; "not available" is more honest.

## 9. Byte-budget audit and actual experiment results

Full audit and module ranking: [`byte-budget-analysis.md`](byte-budget-analysis.md). Baseline: 153,255 B
(50,086 CSS + 86,556 JS + 16,613 markup). Largest modules include `scene.js` 14,294 B, `ui.js` 9,498 B,
`guides.js` 9,401 B, `router.js` ~9.3 KB, `catalog.js` 6,787 B, `guide.js` 6,187 B, `gl-core.js` 5,903 B;
no new dependency or large image asset is involved. Validator is already tree-shaken; no accidental
network/storage/image code; CSS is largely live code.

Isolated temp-folder experiments (real app untouched):

| Experiment | Exact change | Before → After | Saved / cost | Result |
|---|---|---:|---:|---|
| E1 | Remove unreachable device-dialog markup/JS/CSS, keeping device-card navigation | 153,255 → 149,003 | **+4,252** | Source-preserved user routes; **five** Phase 02 synthetic dialog checks (`p2-dialog-*`) cannot run; owner decision required |
| E2 | Add slim photo prototype only | 153,255 → 158,046 | **-4,791** | Exceeds hard gate by 4,446 B |
| E3 | gzip JS + `DecompressionStream`/base64 injection | 153,255 → 104,528 | **+48,727** raw | Phase 03 functional checks passed but one console/uncaught-promise check failed; follow-up run hung. On-wire gzip/brotli is worse than baseline (43,158/40,186 vs 41,628/36,268); unvalidated, not recommended |
| E4 | E1 + E2 + remove unused `--color-success`/`--color-scrim` + HTML5 optional `li`/`p` end-tag compaction outside style/script + clean dead-reference removal | 153,255 → **153,358** | **net -103** (recovered 4,688 of non-feature bytes) | Under gate by **242 B**, over 150,000 by **3,358 B**; Phase 03 unit 24/24, Phase 02 unit 12/12, Phase 03 journey 87/0 incl. console/network PASS, strengthened prototype smoke 24/0; Phase 02 journey ran **36 PASS**, then aborted at the first removed-dialog check; remaining **54 checks NOT RUN** |

- Optional-tag compaction alone measured 230 B in the near-complete build; unused tokens + leftover cleanup
  make up the rest (~206 B). No further large safe source saving was found.
- E4 is **Target B only**, with 242 B margin and required removal of unrelated tested dead code. Target A
  (`<= 150,000`) is **not achieved** by any safe source change tested. E3 is not a validated path.
- Budget arithmetic: pre-prototype E4 base is `153,358 - 4,791 = 148,567` B, leaving **5,033 B** under the
  gate before the feature. The prototype leaves 242 B.
- Measured prototype production cost **+4,791 B**; a hardened final implementation should be budgeted at
  **4.8–5.5 KB**. E4 has no room for that hardening; this is why the preflight does not call the feature
  “ready to implement with conditions” on the current gate.
- Exploratory single-build probe E5 (not browser-tested): removing observation logic from the same
  separate-route prototype produced **152,269 B** (preview-only cost ~3,702 B after E4 cleanup, 1,331 B
  headroom, still 2,269 B over Target A). It was not adopted: a standalone viewer is not the roadmap's
  "alongside steps" reference and still needs a new design/preflight.

## 10. Estimated byte cost of the proposed feature

| Element | Evidence / estimate |
|---|---|
| Slim observation prototype total | **+4,791 B** measured (E2) |
| Separate-route preview-only probe | **+3,702 B** approximate (E5 single build, 152,269 B total; not browser-tested, not roadmap-faithful) |
| Production-hardened implementation | **4,800–5,500 B** planning range; accessibility/error/honesty polish and bug fixes may add bytes; test files do not ship |
| Budget available at baseline | 345 B (nowhere near enough) |
| Budget after E1 dialog removal | 4,597 B under gate — still below observation-prototype cost |
| Budget after E4 cleanup | **5,033 B** under gate before prototype; **242 B** after prototype |
| Target A status | 3,358 B over 150,000 B even after E4; preview-only probe still 2,269 B over; not achievable with tested safe changes |
| Target B status | Achievable at 153,358 B only via E4 approvals; not enough margin for final hardening; E5 preview-only would be 152,269 B if separately justified |

## 11. Embarko deployment implications

- Phase 03 already recorded that 153,255 B requires the untested multi-part
  `start_upload` / `add_upload_files` / `deploy_upload` path in Phase 06. E4's 153,358 B still exceeds
  150,000 B, so it does **not** restore single-call `deploy_app`.
- Target B does not remove the hard gate; multi-part deployment does not relax it. The multi-part path must
  be tested in Phase 06. No deployment or Embarko call was made in preflight.
- Target A would restore single-call convenience, but was not reached; claiming otherwise would be false.

## 12. Measurable acceptance criteria

Full table (40 criteria) and objective checks: [`acceptance-criteria.md`](acceptance-criteria.md). Summary:
local-only/no outgoing image network (request allowlist + positive control); no storage/state leaks while
loaded and after remove; JPEG/PNG/WebP only; documented 8 MiB/16 MP limits with rejection paths;
corrupt/unsupported handling; preview/remove; object-URL revoke **and src/DOM clearing** on
replace/remove/route leave; filename/path not shown; EXIF limitations honest; no unsafe photo instructions;
always-visible hazard stop and guided-questions fallback regardless of photo state; observations explicitly
user-selected; hazards stop without guide link; uncertain opens safety-first diagnostic entry; no engine
bypass; explicit capability gate (not flow presence); unsupported problem honesty; statuses stay pending;
accessible error `role=alert`/`aria-describedby`, focus/heading contract and live text; 44px targets;
responsive 320–1440 and short landscape; reduced motion/forced colors; full Phase 02/03 regressions with no
silent test removal; hard gate unchanged; >150,000 requires updated transport decision; fresh evidence and
independent Council verdict; real-device/AT gaps listed NOT RUN.

## 13. Required tests and evidence (after authorization only)

- Baseline/frozen build log, exact byte size, dependency diff, `dist/` contains only `index.html`.
- Unit/static: route parser/canonicalization; explicit photo-capability/source guard; observation mapping;
  forbidden API/storage/network scan; size-budget check.
- Browser CDP: strengthened prototype smoke plus missing fixtures (valid JPEG/PNG/WebP, unsupported,
  oversized, corrupt, >16 MP and boundaries, MIME-spoofed SVG/HTML), preview, replace, Remove,
  route-leave **URL revoke and src/DOM clearing**, storage while loaded/after, request allowlist with
  positive-control canary, console, focus, keyboard, overflow, reduced motion, forced colors, light/dark;
  fresh screenshots at 320/390/844×390/768/1024/1440.
- Accessibility assertions (missing from the prototype smoke): error `role="alert"`/`aria-describedby`,
  repeated-error announcement, result heading/body association and live text, group/selected state,
  forced-colors picker boundary, 44px targets, visible focus, short-landscape visibility. Real TalkBack/
  NVDA/VoiceOver remains NOT RUN.
- Regression: full Phase 02 unit/journey (90 checks) and Phase 03 unit/journey, legacy, evidence, GL.
  Any approved removal of the five dead-dialog checks must be explicit; E4 currently aborts with 54 checks
  unrun and is not a green baseline.
- Human/hardware: real iOS Safari/Android Chrome file picker incl. HEIC conversion, real screen readers,
  200%/400% zoom, real High Contrast, Lighthouse/axe-core if approved. Headless CDP/software GL is not proof.
- Independent Council review of the frozen implementation/evidence before any completion claim.

## 14. Known blockers and risks

1. **Product value blocker:** the observation workflow duplicates existing diagnostic questions and the
   unanalysed photo adds no decision information. It spends bytes on a second route to the same safety
   outcomes and competes with open V-1/S-2 content sign-off, 32 flowless problems and Phase 06 readiness.
2. **Byte gate:** 345 B baseline headroom vs a 4,791 B prototype; E4 leaves 242 B only after deleting
   unreachable tested dialog code/APIs and micro-optimizing. A hardened feature likely exceeds it.
3. **Target A unreachable via tested safe changes:** 3,358 B gap at E4; preview-only probe still 2,269 B
   over; E3 packing failed validation and is worse on the wire.
4. **Dead-code/test removal requires owner authorization:** **five** Phase 02 checks depend on the
   synthetic `repairiq:open-dialog` path (`phase02-journey-test.py:377,381,390,398,402`). E4's Phase 02
   journey ran 36 checks then aborted; **54 checks (overflow, touch, reduced motion, forced colors,
   headings, final console/network) were NOT RUN** and the dialog tests were not rewritten.
5. **Prototype defects found by Council:** safety guidance/diagnostic fallback hidden until decode;
   incomplete route-leave cleanup; wrong shell heading/skip-link contract; photo support inferred from
   flow presence; accessible error/focus semantics missing; forced-colors picker and short-landscape
   issues; no visual evidence. These are not production-ready.
6. **Reproducibility gap:** project has no git; experiments lived in volatile temp folders. To address,
   `docs/phase-04/experiments/` records the patch/prototype evidence and exact commands, but any future
   experiment should be reproducible from the repo before it is cited as a decision input.
7. **Phase 03/01 conditions remain open:** guide V-1/S-2 and diagnostic-flow human sign-off; 32 problems
   without flows; physical GPU/Android/AT/Lighthouse/axe/zoom/High Contrast not run; multi-part upload
   untested. Phase 04 does not resolve them and must not claim verified content.
8. **Image memory/security limits:** MIME/size/pixel checks are heuristics; browser decoder attack surface,
   post-load pixel-check timing, EXIF orientation and WebGL coexistence need real-device tests. The
   strengthened smoke still cannot prove real-device picker/HEIC/decoder behaviour.
9. **No deployment** and no status promotion; Phase 04 remains NOT STARTED.

## 15. Recommended next steps (no implementation under current constraints)

1. Product owner records **Option A / defer** (recommended) or authorizes **Option B** (new narrower
   preflight + funded byte-recovery spike). Do not authorize the current observation workflow as-is.
2. Close the carried Phase 03/01 conditions that protect current users: V-1/S-2 human sign-off, diagnostic
   flow sign-off, and a Phase 06 multi-part upload dry run when authorized. Keep 153,255 B build untouched.
3. If Option B is chosen, re-scope to the roadmap-faithful inline local reference (no separate `/photo`
   triage, no duplicated observations), perform a tested byte-recovery spike for real margin, and only
   then write a fresh preflight/implementation plan with the corrected accessibility/safety/cleanup
   contracts in §4–§8 and acceptance criteria.
4. If E4-style cleanup is ever proposed, update the five dialog checks with explicit owner approval, rerun
   all 90 Phase 02 checks and all other suites green before citing the build; do not rely on temp copies.
5. Independent Council re-review of any new scope/design; update AGENTS/Memory/docs; no deployment.

## 16. Final GO/NO-GO recommendation

**NO-GO for implementation under the current frozen constraints. Independent Council verdict: NO-GO
(all eight reviewers supported overall NO-GO; seven returned NO-GO; privacy/security returned GO WITH
CONDITIONS for that dimension and NO-GO overall on the byte gate).**

Reasoning: the local-only approach is technically feasible and privacy-friendly, and the strengthened
prototype smoke proves basic local lifecycle behaviour. However, (a) the broader observation workflow lacks
product justification because it duplicates the existing diagnostic flow and the photo adds no detected
information; (b) the measured 4,791 B cost cannot fit 345 B headroom; (c) the only tested fit (E4) leaves
242 B after deleting five unrelated tested dialog checks, and 54 Phase 02 checks remain unrun; (d) Target A
is not reached, Target B is razor-thin, and the packed-JS alternative failed validation and is larger on the
wire; and (e) Council found real prototype defects in safety fallback, cleanup, heading contract, capability
gating and accessibility. Approving implementation now would force scope creep, silent gate erosion,
test removal and false confidence in an unhardened prototype.

**Recommended owner action: Option A — defer Phase 04.** If photo support is still wanted before the
deadline, the smallest honest path is a new, narrower preflight for the roadmap-faithful plain local
reference + an approved byte-recovery spike (Option B), not the current observation workflow.

## 17. Exact next authorization required from the product owner

The product owner must explicitly choose and record **one** of:

- **A — Defer Phase 04 (recommended by Council):** accept NO-GO, keep Phase 04 NOT STARTED and the frozen
  153,255 B build untouched; prioritize V-1/S-2 human sign-off, diagnostic-flow sign-off, remaining content
  gaps and Phase 06 multi-part upload readiness. No byte recovery or feature work now.
- **B — Authorize a new narrower preflight + byte-recovery spike (only if Photo Assistance is still
  wanted):** approve removal of unreachable device-dialog code and its five synthetic checks, unused-token
  prune, optional-tag compaction, and a **separate tested recovery spike** for comfortable margin; then
  preflight the roadmap-faithful plain inline reference preview (no separate `/photo` triage, no duplicated
  observations) with corrected safety/a11y/cleanup contracts. Do not implement until that new preflight
  passes and the owner reauthorizes.
- **C — Explicitly authorize the broader observation workflow with full remediation:** only with written
  acceptance that it duplicates the diagnostic flow, that it requires fixing all Council defects, that
  E4+more recovery must be re-measured (242 B is not enough), that five tests change and all 90 Phase 02
  checks rerun green, and that Target A is waived only by an updated byte-scope decision. Not recommended.
- **D — Other explicit scope/threshold decision:** product owner supplies written scope reduction or
  threshold change; preflight and Council must re-evaluate before implementation.

No option above changes 150,000 B or 153,600 B silently, marks Phase 04 complete, or authorizes deployment.
