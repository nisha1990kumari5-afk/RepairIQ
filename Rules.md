# REPAIRIQ - Project Rules

## 1. Strict Coding Standards
- **Zero dependencies**: No npm packages beyond build tooling (Vite only)
- **Vanilla JavaScript**: ES2022 modules, no frameworks (React, Vue, etc.)
- **Semantic HTML5**: Accessible by default
- **CSS Custom Properties**: For theming, no preprocessors
- **Mobile-first responsive**: Media queries for ≥768px (tablet) and ≥1024px (desktop)
- **File size limits**: Hard single-file build gate <153,600 bytes (150×1024, enforced by `scripts/inline-build.mjs`, which also removes dist output above the gate). 150,000 bytes is Embarko's preferred single-call `deploy_app` threshold, not a hard limit — outputs above 150,000 B (up to the gate) use the official multi-part upload path (`start_upload`/`add_upload_files`/`deploy_upload`) in Phase 07. Current build is 153,288 B (over 150,000 B), so the multi-part path is the Phase 07 primary route; see `docs/phase-06/deployment-runbook.md`, `docs/phase-03/byte-scope-decision.md`, `docs/content/content-coverage-report.md`.
- **No external fonts**: System fonts only (performance, privacy)

## 2. Safety Requirements
- **Every repair step** must include safety assessment
- **Warning labels**: High voltage, sharp edges, chemicals, data loss risk
- **Disclaimer**: "Attempt repairs at your own risk. Consult professional if unsure."
- **No unverified instructions**: Only documented, manufacturer-approved procedures
- **Liability disclaimer** visible on every page

## 3. Accessibility (WCAG 2.1 AA)
- Semantic HTML structure (header, main, nav, section, article)
- Focus indicators on all interactive elements
- Color contrast ≥4.5:1 (text), ≥3:1 (UI components)
- Keyboard navigation for all features
- ARIA labels where native HTML insufficient
- Alt text for all images
- Screen reader testing with NVDA/VoiceOver

## 4. Privacy & Data
- **No personal data collection**: No emails, names, accounts required
- **No analytics/tracking**: No Google Analytics, no pixels
- **Photo uploads**: Client-side only, never transmitted
- **LocalStorage**: Only for user preferences (theme, recent searches)
- **Embarko only**: Data stored in user's Embarko account after claim

## 5. Testing Requirements
- **Manual testing checklist** for every feature
- **Cross-browser**: Chrome, Firefox, Safari, Edge (latest 2 versions)
- **Mobile testing**: iOS Safari, Chrome Android
- **Accessibility testing**: axe-core, keyboard-only, screen reader
- **Performance**: Lighthouse ≥90 on all metrics

## 6. Zero-Budget Constraints (Non-Negotiable)
- ✅ No paid APIs or subscriptions
- ✅ No API keys (OpenAI, Anthropic, Google, etc.)
- ✅ No cloud services (AWS, Vercel paid, Netlify paid, etc.)
- ✅ Free Embarko deployment only
- ✅ Free CDN resources only (unpkg, jsdelivr, cdnjs)
- ✅ No premium fonts or icons

## 7. Embarko Competition Rules
- **Individual entry only**: Team entries disqualified
- **App must stay live** until winners announced (Jan 9, 2027)
- **Public posts** with #DeployWithEmbarko must stay public
- **Video requirement**: 40s–3min, phone/screen recorded
- **Own work**: No prior contest winners, no copyright infringement
- **Student status**: Must provide proof if selected as winner

## 8. Agent Operating Rules
- **Sequential phases**: Phase 00 → Phase 01 → etc. No skipping
- **Handoff via AGENTS.md**: Every agent updates before ending
- **Read before write**: Always read target file first
- **Evidence-based**: Claims backed by tool output or file verification
- **No scope creep**: Phase 00 = foundation docs only, no implementation

## 9. File Organization
### Phase 00 (Foundation documents — project root)
- PRD.md — Product requirements
- Architecture.md — Technical architecture
- Rules.md — Project constraints & standards
- Phases.md — Development roadmap
- Design.md — Design system
- Memory.md — Persistent decisions
- AGENTS.md — Agent handoff protocol

### Phase 01+ (Implementation directories)
- /src/ — Application source code
- /tests/ — Test files
- /docs/ — Additional documentation

## 9b. Visual & Animation Standards (added 2026-12-20 redesign)
- One accent color in chrome; neutrals tinted toward the bench-manual world
- No hue gradients, glows, gradient text, or decorative blobs on surfaces
- No infinite decorative animation; motion must explain (scrub/tilt/assemble)
- Animations transform/opacity only; named transition properties, one easing
- Every canvas/rAF loop: IntersectionObserver-gated, stops offscreen and
  after settling, DPR capped, `prefers-reduced-motion` disables it
- Decorative 3D is `aria-hidden` with equivalent real text beside it
- Contrast measured numerically (>=4.5:1 text), never estimated
- Spacing on a 4px rhythm via tokens; equal elements share equal sizes
- Research artifacts live in `docs/design-research/`; screenshots in
  `docs/maestro/evidence/redesign-*.png`

## 9c. Risk Classification & Publication Status (Milestone 2, 2026-12-20)
Risk per step: `routine` (low-risk action) | `caution` (extra preparation
or care) | `technician` (outside DIY scope — refer out; guide must say so).
Every step carries a risk label, expected outcome, and stop condition
where harm is possible. Safety warnings render expanded — never behind
disclosure widgets. Publication statuses: DRAFT, PENDING_VERIFICATION,
VERIFIED, REJECTED, NEEDS_REVIEW. Only VERIFIED (human sign-off recorded
in docs/content/verification-register.md) may be presented as verified.
An agent must never impersonate the human verifier.

## 10. Content Verification
- All repair content sourced from manufacturer docs or iFixit-style sources
- Citations/attribution for all third-party procedures
- No invented or speculative troubleshooting steps
- Safety warnings verified against device specifications

## 9d. Milestone 3 Permanent Rules (2026-12-20)
- Every step illustration needs: matching `kind`, `caption`, and `alt`
  text that describes the same action as the written instruction.
- Illustrations must never depict unsafe actions (inserting tools into
  ports, opening devices, handling batteries) except as explicitly
  crossed-out "never do this" warnings aligned with source guidance.
- Safety warnings, stop conditions and service-escalation text must
  never be hidden inside `<details>`, tabs, or collapsed disclosure.
- Any dynamically rendered content with `data-reveal` requires calling
  `refreshReveals()` after render (router's `showView` already does).
- No second IntersectionObserver per render — use the shared one.
- New animation must be transform/opacity only, pausable off-screen,
  and removed under `prefers-reduced-motion: reduce`.