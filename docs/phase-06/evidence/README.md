# Phase 06 Evidence Index

Date: 2026-12-24/25. All evidence captured in this session from the final/ baseline
builds as labelled; no deploy/upload/publish/submission artifacts exist.

| Path | What it is |
|---|---|
| `../logs/baseline-*.log` | Untouched 153,466 B build: build, units, journeys, evidence/GL, Lighthouse route logs |
| `../logs/final-*.log` | Final 149,230 B build: build, units, journeys, evidence/GL, axe, screenshots, RC validation |
| `../logs/reproducible-build.log` | Two consecutive rebuilds → identical 149,230 B / SHA-256 |
| `../logs/release-candidate-validation.log` | Local RC validation (one file, no local asset refs, hashes) |
| `../logs/final-static-audit.log` | Final dependency/dist/hash/security/status audit |
| `lighthouse/baseline-*.json` + `baseline-*-summary.json` | Lighthouse 13.9.1 baseline route measurements (see report for outcome-route caveat) |
| `lighthouse/final-*.json` + `final-*-summary.json` | Lighthouse 13.9.1 final route measurements (mobile 6 routes + desktop home) |
| `lighthouse/experiments/` | Tuning experiments + bare-page controls (`README.md` explains `exp-noscene` 131,879 B modified build, `exp-noanim`, bare-page raw JSON) |
| `axe/axe-report.json` | axe-core 4.10.2 standalone report: 11 route/theme states, 104 registered rules, 0 violations, `color-contrast` incomplete 32 nodes (11/11/5/5; selectors + failure summaries included) |
| `axe/axe.min.js` | axe-core 4.10.2 evidence-only tool (not a project dependency, not in dist/RC) |
| `screenshots/*.png` | 12 fresh final-build screenshots inspected in-session |
| `source-manifest.json` | SHA-256 of 48 source/config/script files (regenerate with `scripts/phase06-source-manifest.py`) |
| `embarko/embarko-docs-check.md` | Official Embarko docs check (2026-12-24/25) and local dry-run note; no deploy call |
| `../release-candidate/` | Local RC: index.html (149,230 B), package-validation.json, SHA256SUMS.txt, README.md |
