# REPAIRIQ — Feature Inventory (accurate, for demo/submission)

| Area | Implemented | Notes / honesty |
|---|---|---|
| Search combobox | Yes | Catalogue-wide, aliases/compact matching/problem synonyms, suggestions (max 5), arrow/Enter/Escape, clear, live status, no-result recovery |
| Category browsing | Yes | Phones / Laptops / Headphones tabs, roving tabindex, real counts |
| Device pages | Yes | 9 devices; problem list, severity labels, guide availability summary |
| Problem pages | Yes | Guided problem shows pending status + Open guide + Start troubleshooting; 32 unguided show honest unavailable state + recovery |
| Illustrated guide | Yes (1) | iPhone 13 charging, 6 steps, inline SVG diagrams, captions/alts, risk labels, safety/stop/completion/sources; status PENDING_VERIFICATION |
| Diagnostic flow | Yes (1) | 6 questions, 8 outcomes, 22 terminal paths, no cycles, safe unsure routes, Back/Change/Restart, review list, hash state only; status PENDING_VERIFICATION |
| Safety/escalation | Yes | Hazard screen, stop/service/limited outcomes, visible stop conditions, no tools/liquid in port, no disassembly |
| Theme | Yes | Dark default + light theme, system preference, accessible toggle; localStorage only for theme |
| Motion/graphics | Yes | One shared IntersectionObserver reveals, scroll progress, WebGL hero/exploded scenes with lazy upgrade on first user intent + static SVG/CSS fallback; reduced-motion supported |
| Accessibility | Implemented + automated checks | Semantic headings, skip link, keyboard, focus management, live regions, 44px targets, forced-colors CSS, reduced motion; axe-core 0 violations / manual contrast incomplete; real AT NOT RUN |
| Privacy/security | Yes | No backend/accounts/analytics/fetch/upload; createElement/textContent only, no innerHTML; no app CSP of its own — Embarko's CSP is applied at deploy and inline-script execution under it must be verified live in Phase 07 (runbook §6) |
| Build | Yes | Single-file `dist/index.html` 149,230 bytes; deterministic; Vite 7.3.8 only; gates: 150,000 preferred PASS, 153,600 hard PASS |
| Photo Assistance | **Not implemented** | Phase 04 deferred (Option A); copy says not available; no photo input |
| AI analysis | **None** | No model/API; explicitly not claimed |
| Multi-language / accounts / backend | No | Out of scope |
| 32 uncovered problems | Honest unavailable states | No fabricated guides/flows |
| Deployment / live link | **Not yet (Phase 07)** | Release candidate local only |
| Competition video/posts/submission | **Not yet** | Prepared checklists only |
