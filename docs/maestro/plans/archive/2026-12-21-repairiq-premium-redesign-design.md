---
design_depth: deep
task_complexity: complex
session_id: 2026-12-21-repairiq-premium-redesign
---

# RepairIQ Industrial Editorial Redesign

## Problem Statement

RepairIQ already contains a Vite + vanilla JavaScript repair catalogue, hash routing, one data-driven guide, inline SVG illustrations, responsive styles, and an existing Midnight Bench/WebGL presentation. The handoff documents disagree about the current design, and the latest visual work lacks an independent Milestone 4 Council verdict. The requested outcome is a new, cohesive, premium Industrial Editorial presentation in the actual project, while preserving all functional routes, guide data, safety visibility, verification status, Vite-only architecture, zero-budget constraints, and the 153,600-byte single-file build limit.

## Requirements

- Replace only presentation, visual design, 3D/motion, and responsive styling inside `C:/Users/Nagendra/Desktop/RepairIQ`.
- Preserve Vite + vanilla JavaScript ES modules, hash routing and browser history, client-side search, catalogue and guide data, safety warnings, stop conditions, source traceability, pending verification labels, system fonts, and single `dist/index.html` output below 153,600 bytes.
- Add no paid services, remote runtime dependencies, analytics, or new frameworks.
- Rebuild homepage, device/problem presentation, guide layout, controls, illustrations, motion, and responsive layouts while keeping safety visible.
- Use browser emulation and the existing CDP journey harness for automated QA; physical Android, TalkBack, and NVDA testing remains explicitly pending.

## Approach

Use a presentation-only full visual reset with Industrial Editorial art direction: warm paper, graphite ink, burnt orange, stone, and copper, with editorial typography and technical-drawing motifs. Replace Midnight Bench tokens, homepage composition, hero/exploded scene styling, interaction styling, responsive layouts, and guide presentation.

Reuse `src/lib/router.js`, `src/lib/guide.js`, search modules, catalogue/guide data, illustrations, and `scripts/inline-build.mjs` where their contracts remain valid. Retain a revised dependency-free WebGL implementation for genuine spatial 3D rather than adding Three.js or another runtime dependency.

### Approaches considered

- **Refine Midnight Bench**: lower regression risk and best continuity, but does not provide the selected full visual reset.
- **CSS/SVG-only redesign**: lighter and easier to maintain, but weaker spatial depth for the requested smartphone visualization.
- **Functional rebuild**: greatest design freedom, but highest regression risk and conflicts with preservation requirements.

Selected presentation-only reset trades some implementation risk for visual freedom while keeping functional architecture and safety contracts fixed.

## Architecture

Preserve `src/lib/router.js`, `src/lib/guide.js`, search modules, catalogue/guide data, illustrations, and `scripts/inline-build.mjs` as functional contracts. Rebuild `index.html` and `src/styles/*` for Industrial Editorial presentation. Revise `src/lib/scene.js`, `src/lib/gl-core.js`, and `src/lib/motion.js` for the hero/exploded WebGL experience and lifecycle fixes.

Current findings requiring correction include two WebGL contexts, incomplete context restoration, missing route teardown, and static no-WebGL fallback behavior. Preserve system fonts, reduced-motion support, existing focus behavior, and the 153,600-byte single-file limit.

## Agent Team

- `design-system-engineer`: Industrial Editorial tokens, typography, and theme system.
- `ux-designer` and `copywriter`: page hierarchy and content presentation.
- `coder`: presentation, responsive layouts, guide controls, and WebGL/motion lifecycle fixes.
- `tester`: CDP journey coverage and screenshots.
- `accessibility-specialist` and `performance-engineer`: WCAG and rendering/build review.
- `technical-writer`: redesign evidence and handoff documentation.
- `code-reviewer` and independent Council reviewers: completed-work evaluation.

Parallel work must use non-overlapping file ownership. Shared functional modules remain under integration-owner control.

## Risk Assessment

Primary risks are exceeding the 153,600-byte single-file limit, WebGL context leaks or restoration failures, reduced-motion regressions, mobile/landscape overflow, loss of keyboard focus behavior, accidental weakening of safety visibility, and overclaiming verification.

Mitigate with incremental phases, non-overlapping file ownership, fresh build measurements, CDP journey tests at multiple viewports, keyboard/focus checks, numeric contrast checks, static fallbacks, and explicit pending labels for physical Android, TalkBack, NVDA, Lighthouse, and axe-core coverage. The guide remains `PENDING_VERIFICATION` until human sign-off.

## Success Criteria

- The actual RepairIQ project has a cohesive Industrial Editorial identity across homepage, search, device, problem, guide, safety, mobile, landscape, light, and dark layouts.
- Hero and exploded smartphone scenes have genuine spatial depth, responsive framing, working static fallbacks, reduced-motion behavior, and clean WebGL lifecycle handling.
- Existing routes, search, guide navigation, browser history, focus management, safety warnings, stop conditions, sources, and pending verification labels still work.
- Automated CDP journeys pass; screenshots cover phone, tablet, landscape, and desktop; build output is below 153,600 bytes; numeric contrast and keyboard checks pass.
- Independent Council reviewers issue a verdict. Physical Android, TalkBack, NVDA, Lighthouse, and axe-core remain explicitly reported as not run unless actually executed.
