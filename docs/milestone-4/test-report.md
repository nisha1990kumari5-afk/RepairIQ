# Milestone 4 — Premium 3D Redesign ("Midnight Bench")

Date: 2026-12-20. Agent: lead session (main model).

## What changed

### Design system (`src/styles/tokens.css`)
- New dark-first palette "Midnight Bench": graphite `#0c0a07` bg, amber `#ffb545` accent,
  cool glass tones. Light theme keeps warm paper (bench continuity).
- All contrast ratios computed and recorded in `docs/design-research/milestone-4/colour-research.md`.
- New tokens: `--glow-*`, `--field-*`, `--sheen`, `--grain-opacity`, cinematic easing family.

### 3D engine (NEW, no dependencies)
- `src/lib/gl-core.js`: micro WebGL engine — mat4 math, procedural rounded-plate geometry,
  dust fields, line rings, shared PBR-ish shaders (rim light + specular + emissive).
- `src/lib/scene.js`: two scenes sharing one canvas pattern — hero device (idle orbit +
  pointer parallax) and scroll-scrubbed exploded teardown (6 parts, projected DOM labels).
  IO-gated, DPR-capped (2), context-loss aware, reduced-motion static fallback,
  full dispose() for cleanup. Theme changes re-read CSS custom properties.
- Why no Three.js/GSAP: raw minified three.js alone exceeds the remaining size budget.
  Full decision record in `docs/design-research/milestone-4/technical-decisions.md`.

### Motion & interactions
- `src/lib/motion.js`: rewritten — WebGL scene init replaces old CSS-3D tilt/swarm/exploded.
  Shared reveal observer, scroll progress, ambient pausing all preserved.
- `src/lib/interactions.js` (NEW): magnetic primary buttons, tilt+sheen device cards,
  theme-change event bridge. Fine-pointer + reduced-motion gated, single rAF coalesced.
- `src/styles/scene.css` (NEW): atmospheric layers (gradient fields, grid, film grain,
  vignette), 3D canvas styling, CSS-3D fallback, scene label chips.
- `src/styles/interactions.css` (NEW): hero word-rise intro, magnetic button sheen,
  card tilt+sheen, sliding tab ink indicator, nav underline indicator, morphing theme orb,
  search focus glow, suggestion stagger, route transitions.
- `src/styles/hero.css`, `exploded.css`, `motion.css`: stripped of superseded CSS-3D rules.

### HTML (`index.html`)
- New hero: word-by-word title reveal, atmospheric background layers, WebGL canvas mount,
  diag chips, figure caption, scroll cue.
- Exploded section: WebGL canvas + projected labels + CSS-3D fallback.
- Nav indicator span, tab ink span, theme orb wrapper.

### Component JS updates
- `ui.js`: theme-color meta updated, aria-label fixed, tab ink indicator, nav indicator,
  theme-change event dispatch.
- `search-ui.js`: suggestion stagger index.

## Build & test results (this session)

| Check | Result |
|---|---|
| `npm run build` | PASS — 129,636 bytes single-file (gate 153,600) |
| CDP journey harness | PASS — m3-fails: 0, m3b-fails: 0, all guide/route/focus checks green |
| Playwright screenshots (9 viewports) | 0 horizontal overflow, 0 page errors |
| WebGL init | `data-webgl="ready"`, animation active, no JS errors |

Evidence: `docs/milestone-4/screens/` (before/*, after/*, pass2/*, pass3/*).

## Visual audit findings & fixes

1. **Hero title cramped** — word spacing increased, descender padding added.
2. **Exploded labels collided on mobile** — fixed-slot label placement for canvases <420px.
3. **Exploded scene cropped on narrow screens** — camera distance scales with aspect ratio.
4. **Glass layer too dark** — brightened to cool blue-grey for premium read.

## Not tested / blocked

- **Real Android device**: mobile-mcp MCP server failed to connect (timeout) this session.
  Playwright mobile emulation used instead. Real-hardware test still required.
- **TalkBack/NVDA**: not run (no screen reader on this machine).
- **Lighthouse/axe-core**: not run (Vite-only policy, not installed).
- **200%/400% zoom reflow**: not explicitly probed.
- **Guide verification**: still `PENDING_VERIFICATION` (human sign-off required).

## Files changed (21)

- New: `src/lib/gl-core.js`, `src/lib/scene.js`, `src/lib/interactions.js`,
  `src/styles/scene.css`, `src/styles/interactions.css`
- Rewritten: `src/styles/tokens.css`, `src/styles/motion.css`, `src/styles/hero.css`,
  `src/styles/exploded.css`, `index.html`, `src/lib/motion.js`
- Modified: `src/main.js`, `src/lib/ui.js`, `src/lib/search-ui.js`,
  `src/styles/components.css`, `src/styles/cards.css`
- Docs: `docs/design-research/milestone-4/*.md` (7 files), `docs/milestone-4/screens/*`
