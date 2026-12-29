# RepairIQ Premium Redesign Implementation Plan

> **For agentic workers:** Use Maestro subagent-driven development. Read the approved design and each phase brief. Do not edit files outside the assigned phase. Return a Task Report with files created, files modified, files deleted, validation output, downstream context, and blockers.

**Goal:** Replace RepairIQ’s presentation with a cohesive Industrial Editorial experience while preserving its existing functional application.

**Architecture:** Keep Vite, vanilla JavaScript, hash routes, client-side search, guide data, safety content, and the single-file build. Rebuild presentation and responsive styles, revise the dependency-free WebGL scenes, and verify through CDP browser journeys and independent reviews.

**Tech Stack:** Vite, HTML, CSS custom properties, vanilla JavaScript ES modules, procedural WebGL, inline SVG, Python CDP harness.

**Spec:** `docs/maestro/plans/2026-12-21-repairiq-premium-redesign-design.md`

## Global Constraints

- Work only in `C:/Users/Nagendra/Desktop/RepairIQ`.
- Preserve `src/lib/router.js` route behavior and browser history unless a confirmed defect requires correction.
- Preserve `src/data/catalog.js` and `src/data/guides.js` content and verification statuses.
- Safety warnings, stop conditions, escalation, sources, and `PENDING_VERIFICATION` labels remain visible.
- No frameworks, backend, paid services, remote runtime dependencies, analytics, external fonts, or new npm dependencies.
- Keep every source file under 500 lines.
- Keep `dist/index.html` at or below 153,600 bytes.
- Use system fonts and original/local assets.
- Automated browser evidence does not prove physical Android, TalkBack, NVDA, Lighthouse, or axe-core coverage.
- Do not deploy or publish.
- Do not commit; this directory is not a git repository.

## Review Focus

- WebGL context loss/restoration and route teardown: CDP lifecycle checks plus code review.
- No-WebGL and reduced-motion states: emulate both and verify usable static content.
- 320px and 844×390 layouts: screenshot and horizontal-overflow checks.
- Guide keyboard/focus/history behavior: existing CDP journey assertions plus new final-step checks.
- Safety visibility after rerenders: assert safety and stop content are not inside disclosure elements.
- Build-size regression: run `npm run build` after every implementation phase.

## Dependency Graph

```text
1 Baseline
  └─ 2–5 Research (parallel)
       └─ 6 Design system
            └─ 7 Homepage and 3D
                 └─ 8 Repair workflow
                      └─ 9 Browser QA
                           └─ 10–11 Reviews (parallel)
                                └─ 12 Corrections
                                     └─ 13 Documentation
                                          └─ 14 Code review
                                               └─ 15 Corrections
                                                    └─ 16–25 Council reviews (parallel)
                                                         └─ 26 Council report
```

## Execution Strategy

Use sequential execution for source phases. Research phases 2–5 and review phases 10–11, 16–25 may run in parallel with non-overlapping outputs. The orchestrator must call `transition_phase` for every completed phase.

## Phase 1: Baseline build and journey audit

**Agent:** `tester`

Create `docs/redesign/baseline-report.md`. Run `npm run build` and `python scripts/cdp-journey-test.py`. Record exact build size, test output, existing screenshots, current defects, and working features. Do not modify source.

## Phases 2–5: Required research

### Phase 2: Skill and repository audit

**Agent:** `technical-writer`

Create `docs/redesign/research/skill-audit.md`. Inspect the actual named skill/repository instructions. Record whether each was installed, read, used, or excluded, with license and compatibility reasons. Do not claim uninspected resources were used.

### Phase 3: Website reference board

**Agent:** `product-manager`

Create `docs/redesign/research/website-reference-board.md`. Compare at least six strong references, including motion/3D and product-information examples. Record visual principles and what must not be copied. Do not redistribute copyrighted production assets.

### Phase 4: Palette comparison

**Agent:** `design-system-engineer`

Create `docs/redesign/research/palette-comparison.md`. Test four complete palettes in realistic layouts. Include values, links, strengths, weaknesses, numeric WCAG contrast results, and a justified recommendation. The selected direction is Industrial Editorial, but final tokens must be measured.

### Phase 5: Technology evaluation

**Agent:** `technical-writer`

Create `docs/redesign/research/technology-evaluation.md`. Evaluate the named 3D, animation, component, and skill resources for vanilla compatibility, license, bundle cost, performance, and exclusion reasons. Do not add React or unrelated libraries.

## Phase 6: Industrial Editorial design system

**Agent:** `design-system-engineer`

Modify `src/styles/tokens.css`, `src/styles/base.css`, `src/styles/layout.css`, `src/styles/components.css`, `src/styles/cards.css`, and `Design.md`. Implement warm paper, graphite ink, burnt orange, stone, and copper using system fonts and CSS tokens. Define light/dark surfaces, type scale, spacing, radii, borders, shadows, focus/hover/active/disabled states, motion tokens, and breakpoints. Reuse existing token names where possible. Run `npm run build`.

## Phase 7: Cinematic homepage and 3D scenes

**Agent:** `coder`

Modify `index.html`, `src/lib/gl-core.js`, `src/lib/scene.js`, `src/lib/motion.js`, `src/lib/interactions.js`, `src/styles/hero.css`, `src/styles/exploded.css`, `src/styles/scene.css`, `src/styles/motion.css`, and `src/styles/interactions.css`.

Build a distinctive editorial hero with clear search action and a spatially separated smartphone visualization. Use coherent thickness, materials, labels, scroll separation/reassembly, responsive camera framing, and static fallbacks. Do not claim factory accuracy. Fix multiple contexts, context restoration, route teardown, offscreen rendering, event cleanup, and no-WebGL scroll behavior. Preserve existing DOM hooks used by `ui.js`, `search-ui.js`, and `router.js`. Run build and CDP tests.

## Phase 8: Repair workflow and responsive presentation

**Agent:** `coder`

Modify `src/lib/ui.js`, `src/lib/guide.js`, `src/lib/illustrations.js`, and `src/styles/guide.css`. Preserve search, device navigation, guide step links, safety content, illustrations, and source links. Add a clear **Finish Guide** action on the final step that returns to the relevant device page using the existing hash route. Keep safety and completion information visible. Re-engineer phone, short landscape, tablet, and desktop layouts without reducing readability or touch targets. Run build and CDP tests.

## Phase 9: Browser QA and responsive verification

**Agent:** `tester`

Modify `scripts/cdp-journey-test.py` only to add missing redesign assertions and evidence paths. Create `docs/redesign/qa-report.md` and `docs/redesign/before-after-comparison.md`. Run build and CDP tests. Check routes, search, guide navigation, back/forward, final-step Finish Guide, focus, keyboard controls, reduced motion, no-WebGL behavior, console errors, overflow, and screenshots at 320, 390, 844×390, 768, 1024, and 1440 widths. Report Lighthouse, axe-core, physical Android, TalkBack, and NVDA as not run unless actually executed.

## Phases 10–11: Independent implementation reviews

**Agents:** `performance-engineer`, `accessibility-specialist`

Review the actual implementation and evidence without editing files. Performance reviews WebGL lifecycle, build size, rendering, disposal, and fallbacks. Accessibility reviews semantics, keyboard, focus, contrast, reflow, and reduced motion. Return severity, evidence, reproduction steps, impact, correction, owner, and verification method.

## Phase 12: Correct verified review findings

**Agent:** `coder`

Modify only the files required for confirmed findings in Phases 10–11, normally `src/lib/scene.js`, `src/lib/motion.js`, `src/styles/scene.css`, and `src/styles/guide.css`. Run build and CDP tests. Record any finding not fixed.

## Phase 13: Evidence and handoff documentation

**Agent:** `technical-writer`

Create `docs/redesign/design-system.md`, `motion-system.md`, `3d-architecture.md`, `responsive-strategy.md`, and `implementation-report.md`. Update `AGENTS.md`, `Design.md`, `Memory.md`, and `Phases.md` with actual implementation state and evidence. Do not create empty documents. Run `npm run build`.

## Phase 14: Independent code review

**Agent:** `code-reviewer`

Review correctness, security, maintainability, route integrity, and file-size constraints without editing files. Return Critical, Major, or Minor findings with evidence.

## Phase 15: Correct independent review findings

**Agent:** `coder`

Fix confirmed Critical or Major findings in the owning modules. Run build and CDP tests. Escalate unresolved findings rather than hiding them.

## Phases 16–25: Independent Council reviews

Run these read-only reviews in parallel against the implemented source, screenshots, test output, build output, and documentation:

- **16 Creative Director:** `ux-designer`
- **17 UI/UX:** `product-manager`
- **18 Motion:** `performance-engineer`
- **19 3D:** `architect`
- **20 Responsive:** `ux-designer`
- **21 Accessibility:** `accessibility-specialist`
- **22 Performance:** `performance-engineer`
- **23 Frontend architecture:** `code-reviewer`
- **24 Repair safety/content:** `product-manager`
- **25 Contrarian:** `code-reviewer`

Each reviewer returns findings with severity, evidence, reproduction steps, impact, required correction, owner, and verification method. Do not edit files or downgrade critical issues.

## Phase 26: Council verdict and report

**Agent:** `technical-writer`

Create `docs/redesign/council/council-report.md` with all independent findings and one verdict: **PASS**, **PASS WITH CONDITIONS**, or **FAIL**. A critical issue prevents unconditional PASS. Explicitly list human testing still required and exact next steps.

## File Inventory

| Area | Files |
|---|---|
| Research | `docs/redesign/research/*` |
| Design system | `src/styles/tokens.css`, `base.css`, `layout.css`, `components.css`, `cards.css` |
| Homepage and 3D | `index.html`, `src/lib/gl-core.js`, `scene.js`, `motion.js`, `interactions.js`, related scene styles |
| Repair workflow | `src/lib/ui.js`, `guide.js`, `illustrations.js`, `src/styles/guide.css` |
| QA | `scripts/cdp-journey-test.py`, `docs/redesign/qa-report.md`, screenshots |
| Handoff | `AGENTS.md`, `Design.md`, `Memory.md`, `Phases.md`, `docs/redesign/*` |
| Council | `docs/redesign/council/council-report.md` |

## Risk Classification

| Phase | Risk | Reason |
|---|---|---|
| 1–5 | LOW | Read-only or documentation work |
| 6 | MEDIUM | Shared design tokens affect every view |
| 7–8 | HIGH | Presentation and WebGL changes affect existing journeys |
| 9–15 | MEDIUM | Verification and targeted corrections |
| 16–26 | MEDIUM | Independent evidence and final accountability |

## Execution Profile

- Total phases: 26.
- Parallel research: Phases 2–5.
- Parallel reviews: Phases 10–11 and 16–25.
- Source implementation: sequential to prevent shared-file conflicts.
- Recommended execution mode: **Sequential** for source changes, with parallel delegation only for independent research and read-only review batches.
