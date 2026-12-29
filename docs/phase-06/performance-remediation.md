# REPAIRIQ Phase 06 — Performance Investigation and Remediation

Date: 2026-12-24. Target: approved Lighthouse performance **≥90** (PRD/Rules; unchanged).
This report records what was measured, what was changed, before/after results and the
remaining gap. No score is claimed as ≥90.

## 1. Tool and configuration (unchanged from Phase 05)

- Lighthouse **13.9.1** via `npx` cache (not a project dependency);
  system Chrome **159.0.8154.113**; Windows; local `python -m http.server` serving
  `dist/` on `127.0.0.1:14180`.
- Script: `scripts/phase06-lighthouse.py <tag> [route ...] [--desktop]`; JSON evidence in
  `docs/phase-06/evidence/lighthouse/`.
- Default run = Lighthouse mobile emulation with simulated throttling; desktop run =
  `--preset=desktop`. Categories: performance, accessibility, best-practices, SEO.
- All runs are single-run per route/config except where noted. The machine showed
  **large run-to-run variance** (Windows background load); outliers are disclosed, not
  hidden or cherry-picked.

## 2. Bottleneck evidence

Baseline home (mobile) from `baseline-home-mobile.json`:

- main-thread work **9.2 s**: script evaluation **3,096 ms**, style & layout 1,759 ms,
  other 3,763 ms; bootup 3.1 s; 11 long tasks; TBT 6,099 ms; CLS 0.
- The single biggest deterministic contributor was the home-route WebGL scene
  (`src/lib/scene.js` + `gl-core.js`): it initialised synchronously at boot, built
  procedural meshes, compiled shaders and rendered its 1.2 s intro under headless
  software GL. Exploratory experiment `experiments/exp-noscene-*` (intermediate build
  with the `initScenes` call removed so Vite tree-shook the scene modules out — measured
  document **131,879 B**, not the 153,466 B baseline; a modified-build comparison, not a
  same-byte controlled test) measured mobile TBT 2,360 ms vs baseline 6,099 ms (perf
  69 vs 66) and desktop TBT 508 ms vs 693 ms (perf 78 vs 69). A second experiment
  `experiments/exp-noanim-*` (153,119 B build with scene active, hero animations and
  text-wrap removed) scored mobile 69 / TBT 3,518 ms and desktop 68 / TBT 1,119 ms —
  no reliable gain (and desktop below baseline), showing animation was not the
  bottleneck and environment variance is large. The final optimisation keeps the same
  shipped scene code but removes its boot-time execution: final home
  `scriptEvaluation` fell 3,096 → 235 ms while style/layout/other stayed roughly flat.
- Remaining main-thread time on non-home routes (no scene) was already dominated by
  browser style/layout/paint and "other" work. A **bare minimal HTML page** on this same
  machine measured perf **81** (TBT 764 ms) and **97** (TBT 187 ms) on two mobile runs,
  and **100** (TBT 7 ms) desktop — i.e. the environment itself produces substantial
  variable unattributable TBT even with no application code.
- Single-file inlining (≈149 KB HTML, all CSS+JS inline) makes the document the only
  request; on simulated slow mobile it yields FCP ≈1.5–2.5 s across routes. That is a
  transport trade-off of the required single-file architecture, not a script-execution
  problem.

## 3. Optimisations applied (all safe, source-level, no feature removed)

1. **Lazy WebGL scene upgrade on first user intent** (`src/lib/motion.js`):
   - `initScenes()` now arms passive one-shot listeners (`pointerdown`, `pointermove`,
     `keydown`, `scroll`, `touchstart`); the scene engine is created only after the first
     user intent. Until then the existing designed static SVG/CSS fallback is shown
     (already required and tested for WebGL-unavailable environments).
   - Reduced-motion users get the static fallback with `--explode: 1`; no WebGL work is
     started until interaction.
   - After activation, route disposal, context-loss/restoration, theme updates and
     scroll scrubbing behave as before; returning home re-creates the scene.
   - Evidence checks updated to simulate the first user intent where they exercise WebGL
     (not a weakened assertion: scene lifecycle/loss/restoration/fallback are re-verified).
2. **Removed unreachable dead production code** (see `byte-budget-report.md`):
   - device `<dialog>` markup, styles and UI controller (no normal-flow producer existed
     since Phase 02; only synthetic test dispatch opened it); device-card navigation
     retained and now covered by real keyboard checks;
   - no-op `src/lib/interactions.js` module and unused `cleanups` boot wrapper;
   - unused `--color-scrim` tokens, dead `.atmo-*` decoration nodes/CSS;
   - replaced `:has()`-based fallback hiding with the existing `data-webgl` host
     attribute selectors (cheaper selector invalidation; smaller CSS).
3. **Scene fill-rate cap** (`src/lib/scene.js`): device-pixel-ratio cap reduced 2 → 1.5
   for the decorative 3D canvas (cuts high-DPR fragment cost; canvas stays non-blank in
   GL readback at 1440/1024/390).

Nothing was removed from search, device/problem pages, guide, diagnostics, safety
warnings, accessibility behaviour, routing, or the single-file build.

## 4. Before / after measurements (actual, not cherry-picked)

Final build: **149,230 B**; `sha256 d306c374…` (deterministic rebuild verified).

### Mobile default (simulated throttling) — final build

| Route | Perf | FCP ms | LCP ms | TBT ms | SI ms | TTI ms | Script eval ms | A11y / BP / SEO |
|---|---|---|---|---|---|---|---|---|
| Home | 68 | 1536 | 2103 | 4234 | 3229 | 6328 | 235 | 100 / 100 / 100 |
| Device | 65 | 1682 | 1682 | 4049 | 5127 | 6240 | 427 | 100 / 100 / 100 |
| Problem | 64 | 2510 | 2510 | 1776 | 4372 | 4697 | 391 | 100 / 100 / 100 |
| Guide step 1 | 67 | 2104 | 2104 | 2339 | 3601 | 4829 | 516 | 100 / 100 / 100 |
| Diagnostic question | 65 | 2230 | 2230 | 3317 | 3825 | 6059 | 498 | 100 / 100 / 100 |
| Diagnostic stop outcome | 70 | 1500 | 1500 | 2905 | 3058 | 4930 | 386 | 100 / 100 / 100 |

Baseline comparison (same routes, untouched 153,466 B build): 66, 74, 66, 69, 62, 66
(baseline outcome row measured an invalid-trail route; see baseline report).

### Desktop preset — final build

| Route | Perf | FCP ms | LCP ms | TBT ms | SI ms | TTI ms | A11y / BP / SEO |
|---|---|---|---|---|---|---|---|
| Home | **87** | 383 | 383 | 308 | 1112 | 986 | 100 / 100 / 100 |

Desktop final CLS measured **0.0375** (good, non-zero; not rounded to 0).
Baseline desktop home: perf **69**, TBT 693 ms, SI 1724 ms. An intermediate lazy-scene
build measured 88 during tuning; the final build measured 87. Both remain below 90.

### Disclosed outliers / variance (session notes; stalled-run JSON overwritten, not retained)

- One final diagnostic-outcome run stalled (FCP 10.2 s, perf 26) and was rerun
  (perf 68 on the old route, then 70 on the corrected stop route).
- One final diagnostic-question run stalled at FCP 15.4 s (perf 25, SEO 91); rerun gave
  perf 65 with FCP 2.2 s / SEO 100.
- One final guide run recorded FCP 3.9 s / perf 49; rerun gave perf 67 / FCP 2.1 s.
- An earlier final home run gave perf 65 (TBT 7.1 s); the later rerun gave 68 (TBT 4.2 s).
- Bare-page controls on the same machine (raw JSON retained in
  `evidence/lighthouse/experiments/bare-page-*.json`): perf 81 vs 97 mobile across two
  runs (TBT 764 vs 187 ms), 100 desktop (TBT 7 ms).

These swings are consistent with machine contention affecting headless main-thread
timing, not with code changes (deterministic script evaluation dropped from 3,096 ms to
235 ms on home).

## 5. Honest result and open condition

- **Performance target ≥90 is NOT met** on either mobile (64–70) or desktop (87) on this
  machine in Phase 06. The condition stays **OPEN** (P5-06).
- Deterministic improvement achieved: home script evaluation −92% (3,096 → 235 ms);
  desktop TBT roughly halved (693 → 308 ms) and desktop score 69 → 87; build is 4.2 KB
  smaller; WebGL is no longer initialised before user interaction.
- Remaining bottleneck is not removable JavaScript: it is browser style/layout/paint and
  "unattributable" main-thread work (environment-sensitive), plus the single-file
  document download/parse cost required by the architecture. Further micro-optimisation
  inside the 153,600 B gate did not credibly move mobile to 90 in this environment.
- **Recommended owner decision (not taken by this phase):** accept the measured
  best-effort performance with the ≥90 condition carried as a documented limitation for
  competition honesty, or authorize a architecture-level change (e.g. splitting CSS/JS
  out of the single HTML file, dropping the single-file constraint) which would conflict
  with the current single-file Embarko requirement and requires a new threshold/scope
  decision. Do not quote performance as ≥90.
