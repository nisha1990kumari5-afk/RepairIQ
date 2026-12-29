# Milestone 3 Council Verdict — Illustrated Guides, Mobile Hierarchy, Animation Lifecycle

Date: 2026-12-20. Method: six independent subagent reviewers, each run
sequentially (not simultaneously), inspecting source, build and CDP
evidence. No reviewer edited files. Findings were fixed by the
implementation agent and relevant reviewers were reconvened.

## Reviewers and final positions

| # | Reviewer | First verdict | Final verdict | Conditions closed |
|---|----------|---------------|---------------|-------------------|
| 1 | Design | FAIL (illustration label collisions/clipping; completion/notes/sources DOM order bug; meta KPI cards; infinite float contradiction) | **PASS** | Step 5 arrow/label, refreshed test-report, motion.css comment |
| 2 | Mobile UX | FAIL (Next reset scroll to top; suggestions 4–5 clipped/untappable; categories below exploded; landscape order/open; label size) | **PASS** | Landscape phone breakpoint, single scroll offset (title top 76px), labels 0.86rem, 48px single-line nav, report |
| 3 | Frontend/Performance | PASS WITH CONDITIONS (reveal observer dies after reduced-motion toggle; detached-node retention; per-frame style read; dead CSS) | **PASS** | Observer nulled+recreated, target pruning, color/size cached, dead CSS removed, listener cleanup |
| 4 | Accessibility | PASS WITH CONDITIONS (mobile prep focus-order mismatch; missing home/section route focus; reveal hiding not fail-safe; sticky-nav ring clearance; h4 hierarchy) | **PASS** | CSS order removed (DOM=visual=focus), route focus for home/section, `html.reveal-ready` gate, summary clearance, h3 subheads |
| 5 | Safety/Content | PASS WITH CONDITIONS (step 2 swap clue, step 3 plug-in beat, step 5 hold wording, step 6 service wording, "verified" comment) | **PASS** | All five diagram/caption/alt/comment fixes applied and screenshots re-inspected |
| 6 | Contrarian/Reality | PASS WITH CONDITIONS (brand 404; suggestions cut off on short/landscape phones; home CSS order vs DOM; stale docs) | **PASS** | Brand → `#/`; `fitListbox()`; `#browse` moved before `#exploded` in DOM; docs reconciled to 106,328 bytes |

## Notable defects caught and fixed during review
- **Home view visible on mobile routes**: a `#home-view { display:flex }`
  rule outranked the `hidden` attribute (introduced during M3, caught via
  harness debug). Fixed with `:not([hidden])` + global
  `[hidden]{display:none!important}`.
- **Reveal observer death after reduced-motion toggle** (pre-existing
  pattern made worse by shared observer): now disconnect + null +
  recreate on re-enable, with disconnected-target pruning.
- **Reveal fail-safe**: hidden-until-revealed CSS now only applies under
  `html.reveal-ready`, added after a live observer exists.
- **Brand link 404** (pre-existing: `href="#site-header"` unrouted):
  now `#/`.
- **Suggestions cut off** on 320×640 and 844×390: list height now fitted
  to remaining viewport; search form scrolls to top on short screens.
- **CSS `order` mismatch**: removed on both home and guide; DOM order is
  visual order everywhere.

## Independent verification highlights
- Build PASS at 106,328 bytes single-file (gate 153,600); Vite-only deps.
- Harness exit 0: 6/6 step illustrations, 0 text overflow/overlap, DOM
  order, suggestion hit-tests at 390/320/844×390, route focus, brand
  link, 320 nav buttons, landscape, widths 320/390/768/1024/1440.
- No `innerHTML` in `src`; only external URLs in dist are the SVG
  namespace and the Apple Support source link.
- No diagram depicts or encourages an unsafe action; safety, stop
  conditions and verification status never inside `<details>`.

## Final Council verdict

**PASS WITH CONDITIONS** — the Milestone 3 implementation is accepted.
The remaining conditions are verification gaps outside this machine's
capabilities and are NOT waived; Phase 01 exit is still not complete
until they are closed:

1. Physical Android device test on the PC-hosted Vite dev server
   (initial screen, search + soft keyboard, step nav, landscape, back/
   forward, animation performance, FPS/responsiveness).
2. TalkBack / NVDA screen-reader task pass (disclosure auto-open,
   combobox `aria-activedescendant`, SVG alt + figcaption verbosity,
   route focus announcements).
3. Lighthouse and axe-core runs (not installed; Vite-only policy).
4. Human verification sign-off for the iPhone 13 charging guide in
   `docs/content/verification-register.md` (status remains
   PENDING_VERIFICATION).
5. 200%/400% zoom/reflow and 360/430 widths explicitly probed.

No new feature work should begin before the handoff in `AGENTS.md` is
read.
