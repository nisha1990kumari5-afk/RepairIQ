# REPAIRIQ — Competition Preparation (Phase 06, not published/submitted)

All materials are preparation only. No video was recorded, no post published, no
competition entry submitted, and the app is **not deployed** yet (Phase 07 owns
deployment, video/post publishing and submission under separate authorization).

Ground truth used in every material (do not upgrade these without human sign-off):

- Static, privacy-first device-repair guidance demo, Vite + vanilla JS/HTML/CSS,
  single-file build **149,230 bytes**, ₹0 operating cost, no backend/account/AI/photo
  analysis/analytics/remote fonts/CDNs.
- Catalogue: 9 preview devices / 33 listed problems across phones, laptops, headphones.
- **1 guide** (`guide-iphone13-wont-charge`) and **1 interactive diagnostic flow**
  (`diag-iphone13-charging`) for iPhone 13 charging port issue; both clearly marked
  **PENDING_VERIFICATION** — no human sign-off yet.
- **32 of 33 problems** show honest “No guide available yet” / “No guided diagnostic
  questions yet” states.
- Safety-first: hazard screen and stop/escalation outcomes; no disassembly/tool-in-port
  instructions; uncertain answers route to stop/limited/check, never fake diagnosis.
- Automated evidence: all regression suites green; standalone axe-core 4.10.2 zero
  violations (one manual-review contrast class); Lighthouse a11y/BP/SEO 100; performance
  mobile 64–70 / desktop 87 vs ≥90 target (NOT met).
- Physical Android/GPU, real TalkBack/NVDA/VoiceOver, real zoom/High Contrast NOT RUN.
- Guide/diagnostic human verification NOT performed. Never call the content verified.
