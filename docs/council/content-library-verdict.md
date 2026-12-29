# REPAIRIQ Content Library — First Increment + 7-Step iPhone Guide: Independent Council Verdict

Date: 2026-12-26. Scope: independent review of the content-library expansion
increment (5 source-backed guides, 2 diagnostic flows, 7-step iPhone 13 guide),
coverage audit, tests/evidence, documentation and the byte-budget blocker.
Preparation/validation only: **no deployment, upload, publish or submission
occurred**; Phase 07 not started. Review snapshot was the 153,140 B build
(`f1964dfb…`); findings were remediated to the final **153,288 B** build
(`006c2221…`, 312 B under the unchanged 153,600 B hard gate).

## Final verdict

**PASS WITH CONDITIONS.**

No unresolved Critical or Major finding remains. All feasible Critical/Major/Minor
findings from the three reviewers were remediated and the affected checks/evidence
were regenerated (matrix below). This is **not** an unconditional PASS: human
verification V-1/S-2 + diagnostic sign-off is absent for all 5 guides and 2 flows;
28 of 33 problems are unguided (5 researched but blocked by the 153,600 B hard
gate); only 312 B headroom remains; Lighthouse performance ≥90 is unmet and was not
re-run; physical devices, real screen readers, real zoom, real High Contrast,
physical GPU and real Safari/Firefox checks were NOT RUN; axe `color-contrast`
still has incomplete nodes for manual review; a product-owner byte-budget decision
is required before any backlog guide can ship.

## Method — independent read-only reviewers

Fresh-context read-only subagent reviewers were mapped to three dimensions; they
inspected actual files, logs, JSON and screenshots and made no edits (no builds or
browser suites by reviewers). The parent implementer remediated findings and re-ran
the affected checks/evidence. Earlier dispatch attempts hit provider-limit and
transport errors and returned no report; only the three completed sessions below
informed this verdict.

| # | Dimension | Independent reviewer | Verdict |
|---|---|---|---|
| 1 | Content accuracy, safety, source traceability | Content/safety reviewer (`ses_d4e4cc642ffey1s61XYk0Mjk0x`) | PASS WITH CONDITIONS |
| 2 | Code correctness, tests, evidence, accessibility/responsive | Code/tests reviewer (`ses_d4e54a154ffemBbvSPhcA2xTV5`) | PASS WITH CONDITIONS |
| 3 | Byte budget, coverage honesty, roadmap/scope conformance | Budget/coverage reviewer (`ses_d4e580a14ffeHJJWqUj2TJz5IW`) | PASS WITH CONDITIONS |

## Findings and dispositions

### Content, safety and source traceability

- **CS-1 (Medium) Slow-charging branch falsely resolved as normal** — Q `o`/Q `f`
  "ok" answers only said "charges or turns on" and could lead to outcome `ok`
  ("Charging normally again") for a phone that still charged slowly or reported Not
  Supported. **Resolved:** Q `o` and Q `f` `ok` answers now require "charges
  normally", both questions added "Still charges slowly / not supported" → `limited`
  (terminal paths 22 → 26), and iPhone Step 7 instruction/stopIf/outcome,
  `expectedResult` and Step 7 caption/alt now require "charging normally".
  `phase03-unit-test.mjs` pins the new answers, routes and Q `f` wording;
  diagnostic source/verification docs and coverage report synced.
- **CS-2 (Medium) Stale static guide count** — `index.html:174` said "1 guide is
  pending human verification; no other problem has a guide yet" before hydration.
  **Resolved:** static `#catalog-notice` now carries the current `CATALOG_NOTICE`
  wording (5 guides pending; problems without a guide show honest unavailable
  states).
- **CS-3 (Medium) Claim trace not exhaustive** — Galaxy "also shown in the
  notification panel" and "high-performance apps" clause; Pixel "phone was off and
  charging and can be restarted" and "Google lists … because" rationale; MacBook
  Step 3 `stopIf` low-power wording lacked trace entries. **Resolved:** unrecorded
  Galaxy and Pixel clauses were removed from guide data; MacBook Step 3 `stopIf` is
  now explicitly flagged as REPAIRIQ safety routing (not Apple text) in
  `repair-source-record.md` and `verification-register.md`; trace notes added.
- **CS-4 (Low) Inaccurate MacBook Air M1 catalogue titles** — "Fan / cooling check"
  and "SSD upgrade" on a fanless, non-upgradeable model. **Resolved:** renamed
  "Cooling / thermal check" and "SSD service" (IDs/aliases unchanged); both remain
  NOT-RESEARCHED; coverage report notes updated.
- **CS-5 (Low) Illustration alt/caption described an absent liquid-drop mark** —
  Galaxy Step 3 and AirPods Step 3 alt/caption claimed a crossed-out liquid drop,
  while the drawings show crossed-out metal tool plus text "No liquid"/"No liquid in
  ports". **Resolved:** caption/alt corrected to match the drawn SVG; no unsafe
  imagery.
- **CS-6 (Low) Doc/wording inconsistencies** — split 30-minute charges wrongly
  listed as part of the iPhone order deviation; Q `f` said "a restart" while help
  reused Steps 5–7; superseded 80% wording still read as current; AirPods optional
  isopropyl-alcohol cloth undisclosed. **Resolved:** docs now say only the simple
  restart moves (two 30-min charges with conditional force restart match Apple's
  order); Q `f` says "a force restart if needed"; the old 80% note is marked
  superseded history; the source-backed isopropyl-alcohol cloth (case exterior only,
  never in ports) is disclosed in the coverage report and source/verification
  records.

### Code correctness, tests, evidence and accessibility

- **CT-1 (Medium) Decode failure left an inert page with stale copy** — the
  top-level-await `DecompressionStream` import had no failure handling.
  **Resolved:** `vite.config.js` wraps decoding in `try/catch` and writes a plain
  recovery message into `#catalog-notice` before rethrowing; static notice also
  updated. An ad-hoc corrupted-blob check in headless Chrome confirmed the message
  ("Repair data could not load in this browser. Update your browser or try
  another."). Real Safari/Firefox remain NOT RUN and are disclosed.
- **CT-2 (Medium) Logs not bound to the current artifact** — logs predated the
  rebuild and recorded size only. **Resolved:** final build rebuilt
  deterministically (153,288 B, `006c2221…`); every suite was re-run sequentially
  and every log now begins with the artifact's `sha256sum` line; report and
  evidence index record final size/SHA and the extra harness wait fixes.
- **CT-3 (Medium) Axe harness could scan before route render** — both axe scripts
  waited only for `readyState` + 0.8 s. **Resolved:** `content-library-axe-check.py`
  and `phase06-axe-check.py` now wait for route-specific rendered markers (guide
  step + SVG, device/problem heading, diagnostic radios/outcome, home cards,
  not-found heading) and record a critical failure if a route never renders. Fresh
  runs: 16 states / 0 violations and 11 states / 0 violations.
- **CT-4 (Low) Overstated Galaxy coverage; vacuous PASS lines** — `#diag-live` was
  captured but never asserted, intermediate steps were skipped, and an unconditional
  `check(..., True)` inflated the count. **Resolved:** content-library journey now
  asserts the live-region text on entry and every outcome (`Question 1 of up to 4`,
  `Outcome: <kind>`) and per-intermediate-step progress/illustration/caption/pending
  status; the unconditional check was removed. Count: 43 → **59 PASS / 0 FAIL**.
- **CT-5 (Low) SVG contrast `incomplete` undisclosed; no light-theme guide states**
  — **Resolved:** disclosed in `test-report.md`, `README.md` and the evidence index
  (16 states: 0 violations; 13 guide states / 64 illustration `<text>` nodes report
  `color-contrast` incomplete; diagnostics 0); manual token-ratio estimates recorded
  as manual only (dark text 13.71:1, dark marker 7.50:1, light text 14.69:1, light
  marker 7.31:1); two light-theme guide states were added to the content axe run and
  show the same result.
- **CT-6 (Low) Stale docs** — evidence index named the 149,820 B build and old
  counts; Council verdict was cited but absent; Phase 06 accessibility doc listed
  the 6-step guide/11 states. **Resolved:** evidence index rewritten for the final
  build; this verdict written; the Phase 06 accessibility doc is marked a historical
  snapshot with the current content axe evidence and step-7 route noted.

### Byte budget, coverage honesty and scope conformance

- **BS-1 (Critical) Phantom Council verdict** — `AGENTS.md`, `Memory.md`,
  `Phases.md` cited `docs/council/content-library-verdict.md` before it existed.
  **Resolved:** this verdict file exists and the handoff docs now cite its actual
  verdict and conditions.
- **BS-2 (Major) README described the pre-increment app** — one guide / 32 unguided
  / 149,230 B / one-call deploy / stale structure and axe notes. **Resolved:**
  `README.md` rewritten for the current scope (5 guides, 2 flows, 28 unguided),
  final build facts, commands, structure, axe states and multi-part transport.
- **BS-3 (Major) Phase 07 runbook and `Rules.md` stale route decision** — 149,230 B
  facts and one-call `deploy_app` as primary. **Resolved:**
  `docs/phase-06/deployment-runbook.md` §2 updated to the current 153,288 B build
  (312 B headroom, 3,288 B over 150,000), §4 multi-part upload is the primary route
  for the current build, §3 marked superseded above 150,000 B, §5/§6 commands and
  verification updated to current `dist/index.html` and 5 guides/2 flows; `Rules.md`
  §1 updated. The Phase 06 `release-candidate/` files are left untouched as a
  historical snapshot (checksums intact) and are explicitly marked not for deploy in
  the runbook.
- **BS-4 (Minor) Stale static fallback notice** — resolved with CS-2.
- **BS-5 (Minor) Byte-budget figures stale / over-stated as a floor** — **Resolved:**
  refreshed measurements in `content-coverage-report.md`: blob base64 18,088 chars /
  13,565 gzip bytes / 54,633 raw JSON chars; marginal guide costs iPhone 4,016 B,
  Galaxy 2,380 B, Pixel 2,328 B, MacBook 2,424 B, AirPods 3,216 B (≈2.3–4.0 kB);
  synthetic truncated probes ≈0.3–0.4 kB (invalid stubs; only a sub-312 B stub could
  fit and it fails the source/safety bar); illustrations are fixed per-kind SVG with
  no per-guide blob cost.
- **BS-6 (Minor) Owner decision options thin** — **Resolved:** coverage report now
  lists concrete options/tradeoffs: keep the 5-guide library as-is; or an
  owner-approved scope change (drop/replace WebGL scenes `scene.js` 21,437 B +
  `gl-core.js` 10,167 B ≈ 31.6 kB source, the only sizable removable mass; or raise
  the self-imposed 153,600 B gate — a project rule, not an Embarko platform cap —
  with a new recorded gate and transport plan). Five backlog guides are estimated at
  ≈ +12–18 kB total (XPS opening guide likely largest and needs safety review).
- **BS-7 (Minor) Historical "32/33" limitation line stale** — **Resolved:**
  `AGENTS.md` historical section annotated "(historical; current 28 unguided, 31
  flowless)".
- **BS-8 (Minor) Evidence provenance by size only; inline-build wrote dist before
  the limit check** — **Resolved:** hash-bound logs (CT-2);
  `scripts/inline-build.mjs` now checks the limit before writing `dist/index.html`
  and removes dist output when the hard gate fails, so an over-gate build is never
  left behind as deployable.

## Challenged and held (no defect)

- Final build **153,288 B**, SHA-256
  `006c222184d41a0c2f0a230a8c4b04bd2e1aa455923331b9eb14ddfe57c6416b`; single
  `dist/index.html`; 312 B under the unchanged 153,600 B hard gate; 3,288 B over the
  150,000 B preferred threshold → multi-part upload path required; `vite@7.3.8`
  only; no external fonts, runtime service, AI, eval or innerHTML.
- Catalogue 9 devices / 33 problems / 3 categories; 5 guides and 2 flows, all
  `PENDING_VERIFICATION`, zero `VERIFIED`; 28 unguided (5 BACKLOG-R, 4 BACKLOG-S, 19
  NOT-RESEARCHED); 31 problems flowless; coverage matrix has 33 unique rows matching
  the catalogue and guide keys.
- Flow graphs: iPhone 6 questions / 8 outcomes / 26 terminal paths; Galaxy 4 / 6 /
  13; acyclic; every question has an unsure/safe route; stop outcomes never push the
  guide; invalid trails fail closed; prototype-chain targets rejected.
- Safety: no shipped guide or flow contains disassembly, battery handling, mains
  work, or tool/liquid insertion into ports; safety warnings and stop conditions are
  visible (not in `<details>`); all 26 steps have risk labels, warnings, stop
  conditions, sources and registered illustration kind/caption/alt; illustrations
  show no unsafe actions after the alt/caption corrections.
- Final suites green on the hash-bound build: units 12 + 28 + 8; content journey
  59/0; Phase 03 journey 87/0; Phase 02 journey 89/0; Phase 05 journey 44/0; legacy
  journey 88/0; CDP evidence 12/0; GL readback 4/0 (`orientation: UNPROVEN`);
  axe 0 violations on 11 Phase 06 states and 16 content states (incomplete nodes
  disclosed); screenshots inspected where listed in the test report.
- Scope: no deployment/upload/publish/submission artifact; Phase 04 remains
  deferred; Phase 07 not started; no paid APIs or new dependencies; all files ≤500
  lines.

## Remaining conditions (carried; none waived)

1. **Human content verification NOT PERFORMED** for all 5 guides and 2 diagnostic
   flows: named owner + date, S-2 wording items, iPhone step-order deviation (only
   the simple restart moves; two 30-minute charges with conditional force restart
   match Apple's order), Council-remediated wording (iPhone normal-charging answers
   + slow→`limited` branch, Q `f` force-restart wording, Galaxy/Pixel/MacBook flags,
   AirPods isopropyl disclosure). Status stays `PENDING_VERIFICATION`.
2. **Product-owner byte-budget decision required** before any BACKLOG-R guide:
   only 312 B headroom under the unchanged 153,600 B gate; 5 backlog guides
   estimated ≈ +12–18 kB; options/tradeoffs in `docs/content/content-coverage-report.md`.
3. **28 of 33 problems unguided** (5 researched but excluded, 4 BACKLOG-S, 19
   NOT-RESEARCHED); 31 problems have no diagnostic flow.
4. **Lighthouse performance ≥90 NOT MET** — last Phase 06 measurement mobile 64–70,
   desktop 87; not re-run after the content changes; never claim ≥90.
5. **Physical/AT/GPU/browser validation NOT RUN** — physical Android/iOS, TalkBack,
   NVDA, VoiceOver, real 200%/400% zoom, real Windows High Contrast, physical GPU
   pixels/orientation, real Safari/Firefox (including the decode-failure message);
   axe `color-contrast` incomplete nodes (Phase 06: 32 nodes; content: 64 nodes
   across 13 guide states) need manual review; token-ratio estimates are manual
   only.
6. **Multi-part upload path untested; Phase 07 not started** — required above
   150,000 B; explicit Phase 07 authorization is needed before any deploy/upload/
   publish/submit; never deploy the historical Phase 06 release-candidate copy.

## Overall recommendation

The content-library first increment is **COMPLETE WITH CONDITIONS**: the shipped
library, coverage audit, byte-budget blocker and evidence are honest and verified as
far as automated/headless checks can verify, and all feasible Council findings are
fixed and re-verified. The product owner should (a) arrange human verification of
the 5 guides and 2 flows and (b) decide the byte budget (keep as-is, or approve a
scope/gate change) before requesting Phase 07. **Do not deploy, upload, publish or
submit from this increment.**
