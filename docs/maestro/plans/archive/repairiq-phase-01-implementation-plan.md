---
title: "REPAIRIQ Phase 01 - Vite Setup and Core UI Shell Implementation Plan"
design_ref: "Design.md"
created: "2026-12-20T00:00:00+05:30"
status: "approved"
total_phases: 2
estimated_files: 16
task_complexity: "complex"
---

# REPAIRIQ Phase 01 - Vite Setup and Core UI Shell Implementation Plan

## Plan Overview
- **Total phases**: 2
- **Agents involved**: coder (write), code-reviewer (read-only)
- **Estimated effort**: One full implementation pass plus an independent review pass.

## Dependency Graph
```
Phase 1 (coder) -> Phase 2 (code-reviewer)
```

## Execution Strategy
| Stage | Phases | Execution | Agent Count | Notes |
|-------|--------|-----------|-------------|-------|
| 1 | Phase 1 | Sequential | 1 | Build everything |
| 2 | Phase 2 | Sequential | 1 | Read-only review |

## Phase 1: Scaffold Vite vanilla project and build the REPAIRIQ core UI shell with 3D, parallax, and scroll motion

### Objective
Deliver a working Vite vanilla-JS project with a polished, mobile-first REPAIRIQ UI shell: sticky responsive header, accessible mobile menu, live search with clear button and keyboard-navigable suggestions, Phones/Laptops/Headphones category tabs, device preview grid, accessible device detail panel, footer disclaimer, light/dark theming, and CSS-only 3D/parallax/scroll motion. Production build must inline to a single HTML file under 150KB.

### Agent: coder
### Parallel: No

### Files to Create
- `package.json` - Vite only devDependency, dev/build/preview scripts
- `vite.config.js` - relative base, es2020 target, single CSS bundle
- `index.html` - semantic shell, inline theme bootstrap, SVG data-URI favicon
- `.gitignore` - node_modules, dist, editor files
- `README.md` - run/build/deploy notes
- `scripts/inline-build.mjs` - post-build single-file inliner, size report
- `src/main.js` - app bootstrap and wiring
- `src/styles/tokens.css` - design tokens, light/dark themes
- `src/styles/base.css` - reset, typography, focus, utilities
- `src/styles/layout.css` - header, hero, sections, footer, breakpoints
- `src/styles/components.css` - search, tabs, cards, panel, menu, buttons
- `src/styles/motion.css` - 3D scene, parallax, reveal, reduced-motion
- `src/data/catalog.js` - preview seed catalog for three categories
- `src/lib/search.js` - client-side search and filter
- `src/lib/motion.js` - pointer tilt, scroll progress, reveal observer
- `src/lib/ui.js` - mobile menu, theme toggle, tabs, search combobox, detail panel

### Validation
- `npm install`
- `npm run build` succeeds and single-file dist output under 150KB
- Headless Chrome screenshots at 390px, 820px, 1440px; console error check; keyboard checks
- No horizontal overflow

### Dependencies
- Blocked by: None
- Blocks: Phase 2

## Phase 2: Review the core UI shell for accessibility, responsiveness, and build compliance

### Objective
Read-only review of Phase 1 output against Design.md, Rules.md, and the Phase 01 brief.

### Agent: code-reviewer
### Parallel: No
### Validation
- Review findings reported with severity; Critical/Major findings routed back to coder.

### Dependencies
- Blocked by: Phase 1
- Blocks: None

## File Inventory
| # | File | Phase | Purpose |
|---|------|-------|---------|
| 1 | package.json | 1 | Manifest |
| 2 | vite.config.js | 1 | Build config |
| 3 | index.html | 1 | App shell |
| 4 | .gitignore | 1 | Ignore rules |
| 5 | README.md | 1 | Docs |
| 6 | scripts/inline-build.mjs | 1 | Single-file build |
| 7 | src/main.js | 1 | Bootstrap |
| 8-12 | src/styles/*.css | 1 | Design system |
| 13 | src/data/catalog.js | 1 | Preview data |
| 14-16 | src/lib/*.js | 1 | Search, motion, UI |

## Risk Classification
| Phase | Risk | Rationale |
|-------|------|-----------|
| 1 | MEDIUM | Multi-file greenfield UI with accessibility and motion constraints |
| 2 | LOW | Read-only review |
