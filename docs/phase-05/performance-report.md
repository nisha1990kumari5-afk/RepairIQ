# REPAIRIQ Phase 05 — Performance, Graphics and Security Report

Date: 2026-12-24. Commands run from project root on this Windows machine.

## Build size

- Baseline (fresh rebuild this phase): `dist/index.html` = **153,255 B**, only file in `dist/`.
- Final (after Phase 05 fixes + Council remediation): **153,466 B** — under the
  unchanged 153,600 B hard gate, headroom **134 B**. Over the 150,000 B preferred
  single-call threshold by 3,466 B (multi-part path required in Phase 06 — P5-12).
- Dependencies unchanged: Vite-only (`npm ls`: `vite@7.3.8`). Gate code unchanged
  (`scripts/inline-build.mjs`, `LIMIT = 150 * 1024`). No source change was made to
  chase a size; fixes were designed size-neutral first (net +139 B total).

## Lighthouse (actual runs, not cherry-picked)

Tool: Lighthouse 13.9.1 via `npx` cache (not a project dependency), system Chrome
headless, local `dist/` server (`scripts/phase05-lighthouse.py`). JSON:
`docs/phase-05/lighthouse-final.json` (default), `lighthouse-desktop.json` (`--preset=desktop`).

| Category | Default (mobile simulated throttling) | Desktop preset |
|---|---|---|
| Performance | **69** | **68** |
| Accessibility | 100 | 100 |
| Best practices | 100 | 100 |
| SEO | 100 | 100 |

Runs are single-run per config on the final build (Lighthouse 13.9.1 pinned in
`scripts/phase05-lighthouse.py`; logs `logs/lighthouse.log`,
`logs/lighthouse-desktop.log`). Scores vary materially between runs on this machine
(default run scored 63 pre-remediation, 69 final; desktop 70 then 68) — quote only
with config + date. Final default-run drag audits: main-thread work 7.6 s,
total-blocking-time 3,560 ms, interactive 5.5 s, unused JavaScript est. 37 KiB,
unused CSS est. 23 KiB. The audits do not isolate WebGL as the sole driver
(main-thread time splits across script evaluation, style/layout and other work);
the defensible statement is that the single-file payload under simulated
throttling plus main-thread work keeps performance well below 90.
**PRD/Rules "Lighthouse ≥90 on all metrics" is therefore unmet for performance
under both configs (P5-06).** No in-scope micro-fix within 134 B headroom can
credibly close a ~21-point gap; reaching 90 would require product-level changes
that need an explicit owner decision. Scores must not be quoted as ≥90.
Lighthouse was run against the home route (`/`) only.

## Graphics / rendering

- GL readback (software SwiftShader, headless `--disable-gpu` class environment):
  4 PASS / 0 FAIL at 1440/1024/390 — non-blank, unequal-size canvas readback.
  `orientation: UNPROVEN` — software rendering does **not** prove upright sub-rect
  copy or physical-GPU pixels (F-3D-1). Physical-GPU pixels/orientation/FPS/context-loss
  on real hardware: **NOT RUN** (no physical GPU/device test harness available here;
  headless software-GL context-loss/restoration passes in the evidence check, 12/12).
- Route disposal, reduced-motion stop, visibilitychange pause: PASS in evidence check
  (headless). Memory-heap profiling across long sessions: not profiled this phase;
  no listener-leak defect was found by source inspection (shared observer pattern,
  route cleanup in router) — recorded as inspection, not a heap measurement.

## Security and privacy audit

Static + browser evidence (all PASS, no finding requiring a code fix):

- No `innerHTML` assignment, `eval`, `document.write`, `fetch`, XHR, WebSocket or
  sendBeacon in `src/` (only a comment mentioning innerHTML in `illustrations.js`).
  DOM built with `createElement`/`textContent` throughout.
- `dist/index.html` external URL strings: only the SVG XML namespace and the Apple
  Support source link in guide data — no remote loads at runtime.
- Phase 05 journey network capture: only `127.0.0.1` document requests; zero external
  requests, zero console errors (`p5-no-external-requests`, `p5-no-console-errors`).
  Phase 02/03 journeys likewise assert console/network PASS and no answer persistence.
- Storage: `localStorage` holds theme preference only (`repairiq-theme`,
  `index.html:10`, `src/lib/ui.js`). No diagnostic answers, photos, accounts, or
  personal data persisted (diagnostic state lives only in the URL hash).
- No analytics/tracking, accounts, backend, remote diagnostics, or upload paths exist
  in source. Hash routing treats unknown ids/answers fail-closed (404 / safe invalid
  diagnostic state; phase02/03 journey + unit guards PASS).
- No photo input anywhere (`p5-no-photo-input-*` PASS) — Phase 04 deferral preserved.

Limitation: this is a source + headless-network audit of a static file with no backend;
it is not a penetration test or security certification.
