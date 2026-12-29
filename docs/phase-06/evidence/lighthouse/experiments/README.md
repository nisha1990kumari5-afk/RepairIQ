# Lighthouse Experiments and Controls (Phase 06, evidence only)

All runs: Lighthouse 13.9.1, system Chrome 159.0.8154.113, local `python -m http.server`
serving `dist/`. These are exploratory controls, not final-build scores.

| Files | What was measured | Result |
|---|---|---|
| `exp-noscene-home-mobile.json`, `exp-noscene-home-desktop.json` | Intermediate 153 KB source with `initScenes` call removed; Vite tree-shook the scene modules out, so served document was **131,879 B** (not the 153,466 B baseline) — a modified-build comparison isolating scene cost, not a same-byte controlled test | mobile perf 69, TBT 2,360 ms (vs baseline 66 / 6,099 ms); desktop perf 78, TBT 508 ms (vs 69 / 693 ms) |
| `exp-noanim-home-mobile.json`, `exp-noanim-home-desktop.json` | Intermediate 153,119 B build (scene still active) with hero intro animations/text-wrap removed via temporary CSS/source experiment | mobile perf 69, TBT 3,518 ms; desktop perf 68, TBT 1,119 ms (no reliable gain; desktop below 69 baseline — shows animation removal was not the bottleneck and environment variance is large) |
| `bare-page-mobile-run1.json`, `bare-page-mobile-run2.json`, `bare-page-desktop.json`, `bare-page.html` | Minimal `<!doctype html><h1>Hello</h1>` page as environment control | mobile perf **81** (TBT 764 ms) then **97** (TBT 187 ms); desktop perf **100** (TBT 7 ms) — demonstrates large variable environment floor on this machine |

The controlled attribution for the final optimisation rests on the same shipped scene
code being present but not initialised before user intent: final home mobile
`scriptEvaluation` fell from 3,096 ms to 235 ms while style/layout/other stayed roughly
flat. Disclosed stalled outlier runs (perf 26 / 25 / 49 / home 65) were transient
machine stalls; their raw JSON was overwritten by reruns and is not retained (recorded
as session notes in `../../performance-remediation.md`).
