# REPAIRIQ Content Library — Test & Evidence Report

Date: 2026-12-26 (after the 7-step iPhone 13 guide update and the content-library
Council remediation). Working directory: `C:\Users\Nagendra\Desktop\RepairIQ`. All
commands below were run against the final build. Every log in
`docs/content/evidence/` starts with a `sha256sum` line for `dist/index.html`; logs
and screenshots are in `docs/content/evidence/`. Headless software-rendering checks
are **not** physical-device, screen-reader or human-verification proof; they show
what renders and behaves, not that repair advice is correct or safe.

## Final build

| Item | Value |
|---|---|
| Command | `npm run build` |
| Result | exit 0; inline-build PASS |
| Artifact | `dist/index.html` only (single file) |
| Size | **153,288 bytes** |
| Hard gate | 153,600 bytes unchanged — **312 B headroom** |
| Preferred single-call threshold | 150,000 bytes — **3,288 B over** (multi-part upload path required; `docs/phase-03/byte-scope-decision.md`) |
| SHA-256 | `006c222184d41a0c2f0a230a8c4b04bd2e1aa455923331b9eb14ddfe57c6416b` |
| Dependencies | `vite@7.3.8` only (unchanged) |

The build moved from 153,140 B to 153,288 B (+148 B net) after Council remediation:
content-data edits shrank the gzip blob (removed unrecorded clauses, added
diagnostic branches and "normally" wording), while `index.html` now carries the
current catalogue notice before hydration and `vite.config.js` wraps the content
decode in a visible failure message (`+` both). Content data stays readable in
`src/data/*-data.js` and is gzip-embedded as one blob by `vite.config.js`; the
browser decodes it with native `DecompressionStream` + top-level await
(`build.target: esnext`). No eval, no innerHTML, no new dependency, no external
service.

**Decode-failure check (ad hoc):** a temporary copy of `dist/index.html` with a
corrupted blob was loaded in headless Chrome (`--dump-dom`); the static
`#catalog-notice` changed to "Repair data could not load in this browser. Update
your browser or try another." instead of silently failing. Real Safari/Firefox were
**not** tested.

## Commands and results (final build, hash-bound logs)

| Check | Command | Result | Log |
|---|---|---|---|
| Build | `npm run build` | exit 0, 153,288 B | build output summarised above |
| Phase 02 unit | `node scripts/phase02-unit-test.mjs` | **12 passed** | `evidence/phase02-unit.log` |
| Phase 03 unit | `node scripts/phase03-unit-test.mjs` | **28 passed** (Galaxy flow; iPhone 26 paths, slow-branch routes, Q `f` "force restart"/"normally" pins) | `evidence/phase03-unit.log` |
| Content library unit | `node scripts/content-library-unit-test.mjs` | **8 passed** | `evidence/content-library-unit.log` |
| Content-library journey | `python -I -u scripts/content-library-journey-test.py` | exit 0, **59 PASS / 0 FAIL** | `evidence/content-library-journey.log` |
| Phase 03 journey | `python -I -u scripts/phase03-journey-test.py` | exit 0, **87 PASS / 0 FAIL** | `evidence/phase03-journey.log` |
| Phase 02 journey | `python -I -u scripts/phase02-journey-test.py` | exit 0, **89 PASS / 0 FAIL** | `evidence/phase02-journey.log` |
| Phase 05 journey | `python -I -u scripts/phase05-journey-test.py` | exit 0, **44 PASS / 0 FAIL** | `evidence/phase05-journey.log` |
| Legacy CDP journey | `python -I scripts/cdp-journey-test.py` | exit 0, **88 PASS / 0 FAIL** (TOTAL=7) | `evidence/cdp-journey.log`, `evidence/legacy-cdp-journey.log` |
| CDP evidence | `python -I scripts/cdp-evidence-check.py` | exit 0, **12 PASS / 0 FAIL** | `evidence/cdp-evidence-check.log`, `evidence/cdp-evidence.log` |
| GL readback | `python -I scripts/gl-readback-check.py` | exit 0, **4 PASS / 0 FAIL**, `orientation: UNPROVEN` | `evidence/gl-readback-check.log`, `evidence/gl-readback.log` |
| axe-core (Phase 06 script) | `python -I scripts/phase06-axe-check.py` | exit 0, **0 violations**, 11 route/theme states, 104 rules; `color-contrast` incomplete 32 nodes (home dark 11, home light 11, guide step 1 5, guide step 7 5) | `evidence/phase06-axe-check.log`, `evidence/axe-check.log`, `docs/phase-06/evidence/axe/axe-report.json` |
| axe-core (content routes) | `python -I scripts/content-library-axe-check.py` | exit 0, **0 violations**, **16** route/theme states (incl. 2 light-theme guide states), 104 rules; **13 guide states** report `color-contrast` incomplete on illustration SVG `<text>` (64 nodes total, 2–7 per state; diagnostics 0 incomplete) | `evidence/content-library-axe.log`, `evidence/axe-content-check.log`, `evidence/axe-content-report.json` |

Browser suites were run sequentially. `gl-readback-check.py` re-proves non-blank
software WebGL readback at unequal canvas sizes only; it does not prove upright
sub-rect copy, orientation or physical-GPU pixels.

**axe incomplete contrast note:** axe cannot automatically compute contrast for
illustration SVG text over composited/diagram backgrounds. Manual token estimates
for the main illustration pairings pass AA: dark text on surface `#F4F0E8` on
`#202521` = 13.71:1; dark marker text `#202521` on `--color-btn-primary #F0A17E`
= 7.50:1; light text `#202521` on `#FBF8F1` = 14.69:1; light marker `#FFFFFF` on
`#9A3412` = 7.31:1. This is a manual estimate,
not an axe pass; light-theme guide states for iPhone step 3 and Galaxy step 1 were
added to the content axe run and show the same 0 violations / 1 incomplete class.

## Content-library journey coverage

`scripts/content-library-journey-test.py` drives the final `dist/index.html` in
headless Chrome (mobile 390×844) and now checks, for each of the 5 guides
(7/5/4/4/6 steps):
- step 1 renders with the correct `Step 1 of N`, registered inline-SVG illustration
  (no fallback), caption, visible safety section, stop conditions, ≥1 HTTPS source
  link, and focus on `guide-heading`;
- **every intermediate step 2..N** renders with the exact `Step i of N` progress,
  real inline-SVG illustration (no fallback), non-empty caption and visible
  `PENDING VERIFICATION` status (no unconditional PASS lines remain);
- final-step completion copy (`Expected result`, `If the problem remains`) renders;
- every guide shows `PENDING VERIFICATION` and never claims `VERIFIED`;
- Galaxy S23 diagnostic entry and all 7 outcome trails (`stop`, `port`, `resolved`,
  `check`, `service`, `limited`) render with the correct heading, kind, pending
  status, guide-link count, and **screen-reader live-region text**
  (`#diag-live` = `Question 1 of up to 4` on entry, `Outcome: <kind>` on outcomes);
- Galaxy problem page exposes both guide and diagnostic actions;
- no external network requests and no runtime exceptions.

Phase 03 journey additionally exercises the iPhone 13 diagnostic flow, including the
Step 5–7 help text and Step 5 stop note; the iPhone slow/unsupported branch and
26-path graph are covered by `phase03-unit-test.mjs`.

## Screenshots and inspection

Fresh screenshots from this run are in `docs/content/evidence/` (five guide first
steps, Galaxy diagnostic question 1 / stop / service outcomes), `docs/phase-02/evidence/`
(including `guide-step3-390x844.png`, `guide-step7-completion-1024x900.png`) and
`docs/phase-05/evidence/` (`guide-step7-390.png`). Visually read in-session after
the final build:
- `docs/phase-02/evidence/guide-step3-390x844.png` — `Step 3 of 7`, Restart the
  iPhone, `normal-restart` SVG with numbered markers, no clipping at 390 px;
- `docs/phase-02/evidence/guide-step7-completion-1024x900.png` — Expected result
  now reads "charges normally … or charge normally", 80% note and sources visible,
  no clipping at 1024 px;
- `docs/content/evidence/guide-galaxys23-step1-390x844.png` — Galaxy guide title,
  visible pending-verification box, source line, no clipping at 390 px;
- `docs/content/evidence/diag-galaxys23-question1-390x844.png` — Question 1 of up to
  4, radio options, Continue button, draft source line, no clipping at 390 px.

Other fresh captures are present and covered by DOM/layout assertions, but not every
individual PNG was visually read. These are software-rendered screenshots, not
device QA.

## Test-harness changes (documented, not silent)

1. **7-step iPhone expectations** across `cdp-journey-test.py` (`TOTAL=7`),
   `phase02-journey-test.py`, `phase03-journey-test.py`, `phase05-journey-test.py`,
   `phase06-axe-check.py` (`guide-step7` route), `content-library-axe-check.py`
   (now 16 states incl. light-theme guide states) and `phase03-unit-test.mjs`.
2. **Content journey strengthened (Council fix):** every intermediate step now asserts
   progress, SVG illustration, caption and pending status; the previous vacuous
   `cl-*-all-steps-render: True` lines were removed; Galaxy entry/outcomes assert the
   live-region text (`#diag-live`). Count: 43 → **59 PASS**.
3. **iPhone diagnostic remediation pins:** `phase03-unit-test.mjs` now expects 26
   terminal paths, the `ok` answers requiring "normally", the new `slow` answer
   routing to `limited` at Q `o`/Q `f`, and Q `f` naming "force restart".
   `phase03-journey-test.py` expects the updated Q `o` answer label ("Yes, it now
   charges normally or turns on"); its first run failed on the stale label and
   passed after this update.
4. **Axe render-marker waits (Council fix):** both `phase06-axe-check.py` and
   `content-library-axe-check.py` now wait for each route's rendered marker
   (guide step title + SVG, device/problem heading, diagnostic radios/outcome, home
   cards / notfound heading) and record a critical failure if a route never renders,
   instead of a fixed 0.8 s sleep after `readyState`; the home-light state disables
   transitions before switching `data-theme=light` so axe samples final colours.
   No app source changed for axe.
5. **Load-readiness waits (Council fix):** `cdp-journey-test.py` `load()` waits for
   the rendered route marker; `cdp-evidence-check.py` `load()` waits for
   `#device-grid > li` (app boot) before dispatching the synthetic intent event.
   The first evidence run after the rebuild hit the top-level-await decode race
   (`webgl-baseline: captured missing` → KeyError); after the wait it passed 12/0.
   No app source changed for these waits.
6. **Build gate hardening:** `scripts/inline-build.mjs` now checks the size limit
   before writing `dist/index.html` and removes dist output if the limit is exceeded,
   so an over-gate build cannot be left behind as deployable.
7. **Hash-bound logs:** every evidence log begins with the `sha256sum` line of the
   build it ran against. Retained earlier harness fixes: Phase 02 unguided laptop
   fixture is Dell XPS 13; Phase 03 invalid-guide fixture uses `p-galaxys23-battery`;
   GL readback installs its capture hook after load.

## Environment notes and NOT RUN items

- Browser suites must be run sequentially; concurrent headless Chrome runs caused
  timeouts.
- NOT RUN: physical Android/iOS devices, real screen readers (TalkBack, NVDA,
  VoiceOver), real browser zoom 200%/400%, real Windows High Contrast, physical GPU
  pixels/orientation/FPS, Lighthouse re-measurement, real Safari/Firefox checks
  (including the new decode-failure message), deployment/upload/publish/submission.
- Previous Phase 06 Lighthouse results (desktop 87, mobile 64–70, target ≥90 unmet)
  are not claimed as re-verified after the content changes.
- No human verification occurred: all 5 guides and 2 diagnostic flows remain
  `PENDING_VERIFICATION`.
