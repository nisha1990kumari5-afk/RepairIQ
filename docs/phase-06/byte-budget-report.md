# REPAIRIQ Phase 06 — Byte-Budget and Production Optimisation Report

Date: 2026-12-24 (completed 2026-12-25). Gates unchanged and not weakened.

## 1. Gates (unchanged, no threshold edit)

- **Project hard gate**: 153,600 bytes (`150 * 1024`, `scripts/inline-build.mjs LIMIT`).
- **Preferred single-call threshold**: 150,000 bytes (official Embarko connector docs:
  apps under 150 KB use one-call `deploy_app`; over 150 KB use the multi-part upload
  path). Threshold wording in `Rules.md`/`Memory.md` was not changed.
- Production output remains a **single self-contained `dist/index.html`** (Vite-only
  dependency; no CDN, font, runtime dependency or new asset).

## 2. Before / after

| Metric | Baseline (untouched) | Final | Delta |
|---|---|---|---|
| `dist/index.html` bytes | **153,466** | **149,230** | **−4,236 B** |
| Headroom under 153,600 gate | 134 B | **4,370 B** | +4,236 B |
| Headroom under 150,000 preferred threshold | −3,466 B (over) | **+770 B (under)** | +4,236 B |
| Files in `dist/` | 1 (`index.html`) | 1 (`index.html`) | unchanged |
| SHA-256 | (baseline not archived) | `d306c3744ecfc4256922016f4b487e9674010a6e9e03b9c9d6ba51641d0a26a4` | deterministic rebuild matched |
| Dependencies | `vite@7.3.8` | `vite@7.3.8` | unchanged |

`dist/index.html` is therefore **under both the 150,000-byte preferred single-call
threshold and the 153,600-byte project hard gate**. Per current official docs, Phase 07
may use one-call `deploy_app`; the multi-part path remains documented as fallback (see
`deployment-runbook.md`). No upload or deployment was performed.

## 3. Audit performed

- Interpreter/bundler settings inspected (`vite.config.js`: es2020, single CSS, inline
  dynamic imports, assets inline). Vite/esbuild minification already active; no
  minifier/dependency added. Re-minifying the already minified JS offer no meaningful
  safe gain; property mangling/packed-JS were rejected in earlier phases (failed tests /
  worse wire size) and were not retried.
- Source-level audit for dead production code, duplicate tokens, unused selectors,
  unused modules/exports, unreachable UI and `:has()` selector cost.
- Every change was measured with `npm run build`; all regression suites were rerun
  after the final change (see `test-report.md`).

## 4. Safe reductions applied

| Change | Files | Effect |
|---|---|---|
| Removed unreachable device `<dialog>` feature code (marked UI-F3 dead since Phase 02; no normal-flow producer of `repairiq:open-dialog`) | `index.html`, `src/lib/ui.js`, `src/styles/cards.css` | Removed ~3.5 KB of HTML/CSS/JS; device-card click/keyboard navigation retained; 5 synthetic dead-code assertions replaced by 4 real checks (dialog absent, card focusable, Enter/Space keyboard activation) |
| Removed no-op `interactions.js` module and unused `cleanups` boot wrapper | `src/lib/interactions.js` (deleted), `src/main.js` | Less dead code; error isolation preserved |
| Removed unused `--color-scrim` definitions | `src/styles/tokens.css` | ~120 B (2 of 3 theme definitions removed; one residual no-script media-fallback definition remains, unused) |
| Removed dead `.atmo-field/.atmo-grain/.atmo-vignette` nodes and CSS | `index.html`, `src/styles/scene.css` | ~300 B |
| Replaced `:has()` fallback selectors with existing `data-webgl` host attribute selectors | `src/styles/scene.css` | Smaller CSS, cheaper style invalidation; no visual change (host attribute is set by `scene.js mark()`) |
| Lazy WebGL scene activation | `src/lib/motion.js` | Size-neutral (~+200 B), main performance change |
| DPR cap 2 → 1.5 for decorative scene canvas | `src/lib/scene.js` | Size-neutral, lower fill cost |

Removed CSS/JS corresponds to unreachable code only. No search, routing, device,
problem, guide, diagnostic, safety, accessibility, reduced-motion, forced-colors or
theme behaviour was removed. Source file line limit (<500) holds: largest source is
`src/lib/scene.js` 475 lines; largest script/test file 499 lines.

## 5. Structural observations (not changed)

- Inlined CSS (~50 KB) and JS (~86 KB) dominate the file; HTML markup is ~17 KB after
  existing compaction. Vite emits one minified module; the build inliner is unchanged
  apart from no changes this phase.
- Further reduction would require removing product features, rewriting scene/guide code
  aggressively, or changing the single-file architecture; the current result already
  recovers 4,236 B safely and satisfies the preferred threshold with 770 B margin.
- Any future content addition (new guides/flows) needs a new byte/scope decision as
  before; the multi-part Embarko path remains available if the build grows above
  150,000 B again, up to the unchanged 153,600 B hard gate.

## 6. Reproducibility

`npm run build` was run twice consecutively on the final source; both outputs produced
the same size **149,230 B** and SHA-256
`d306c3744ecfc4256922016f4b487e9674010a6e9e03b9c9d6ba51641d0a26a4`
(log: `docs/phase-06/logs/reproducible-build.log`). The local release candidate copies
this exact artifact (checksums in `docs/phase-06/release-candidate/`).
