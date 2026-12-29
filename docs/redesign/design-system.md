# RepairIQ — Industrial Editorial Design System (Implemented)

Date: 2026-12-22 (Phase 13; post-Council sync at end). Source of truth:
`src/styles/tokens.css` (258 lines after the post-Council prune; 334 lines at
Phase 13), read in full for this document. Earlier statements in `Design.md`
§2 that conflict with the Phase 12 border values below are superseded by the
dated addendum there.
This document records implemented tokens; it is not a visual approval (see
Evidence limits).

## Direction and primitives (`tokens.css:11-40`)

Warm paper, graphite ink, burnt orange, stone, copper. Candidate D from
`docs/redesign/research/palette-comparison.md` is the light foundation.

| Primitive | Value | | Primitive | Value |
|---|---|---|---|---|
| `--paper-50` | `#FBF8F1` | | `--graphite-950` | `#111411` |
| `--paper-100` | `#F4F0E8` | | `--graphite-900` | `#171A17` |
| `--paper-200` | `#EAE4D8` | | `--graphite-800` | `#202521` |
| `--paper-300` | `#D9D4C9` | | `--graphite-700` | `#2A302B` |
| `--stone-500` | `#7F877E` | | `--graphite-600` | `#343A35` |
| `--stone-300` | `#C9C2B5` | | `--burnt-700/800/900` | `#9A3412`/`#7C2D12`/`#581C0C` |
| `--copper-700/600/500` | `#A04E28`/`#C65D3A`/`#E87957` | | `--copper-300/200` | `#F0A17E`/`#FFC4A3` |

## Semantic tokens — dark (root block, `tokens.css:43-76`)

| Token | Dark value | Token | Dark value |
|---|---|---|---|
| `--color-bg` | `#171A17` | `--color-primary` | `#F0A17E` |
| `--color-bg-deep` | `var(--graphite-950)` | `--color-btn-primary` | `#F0A17E` |
| `--color-surface` | `var(--graphite-800)` | `--color-on-btn-primary` | `var(--graphite-800)` |
| `--color-surface-2` | `var(--graphite-700)` | `--color-secondary` | `#D9D4C9` |
| `--color-surface-3` | `#343A35` | `--color-accent` | `#E87957` |
| `--color-text` | `#F4F0E8` | `--color-accent-ink` | `var(--copper-300)` |
| `--color-text-muted` | `var(--stone-300)` (`#C9C2B5`) | `--color-focus` | `var(--copper-200)` |
| `--color-border` | `var(--stone-500)` = **`#7F877E`** (line 50) | `--color-border-strong` | `#7F877E` (line 51) |

Success/warning/danger chips: `--color-success/warning/danger[-ink]` map to
sage/amber/red primitives (lines 75-82); chip surfaces `--chip-*-bg/ink`.

## Semantic tokens — light (`[data-theme="light"]`, lines 157-204; duplicated for
system preference at lines 208-258, `:root:not([data-theme])`)

| Token | Light value | Token | Light value |
|---|---|---|---|
| `--color-bg` | `#F4F0E8` | `--color-primary` | `#9A3412` |
| `--color-bg-deep` | `var(--paper-200)` | `--color-btn-primary` | `#9A3412` |
| `--color-surface` | `var(--paper-50)` | `--color-on-btn-primary` | `#FFFFFF` |
| `--color-surface-2` | `var(--paper-200)` | `--color-secondary` | `#D9D4C9` |
| `--color-surface-3` | `#E4DED2` | `--color-accent` | `#C65D3A` |
| `--color-text` | `#202521` | `--color-accent-ink` | `var(--copper-700)` |
| `--color-text-muted` | `#535B54` | `--color-focus` | `var(--burnt-700)` |
| `--color-border` | **`#7C766B`** (lines 167-168, 219-220) | `--color-border-strong` | `#7C766B` (lines 167-168, 219-220) |

## Phase 12 border change (verified in source, not copied)

Before Phase 12: dark `--color-border` `#4A514A` (1.42–2.15:1) and light
`#C9C2B5` (1.32–1.67:1) failed the 3:1 UI-boundary target (Phase 11 finding).
Phase 12 set `--color-border` equal to `--color-border-strong` in all three
token blocks: dark `var(--stone-500)` resolves to `#7F877E`
(`tokens.css:22,50-51`); light `#7C766B` (`:167-168,219-220`).

Recomputed in this Phase 13 pass (relative-luminance script, executed):
dark `#7F877E` vs bg/bg-deep/surface/surface-2/surface-3 =
4.74 / 5.01 / 4.21 / 3.64 / 3.14:1 → range **3.14–5.01:1**;
light `#7C766B` vs bg/surface/surface-2/surface-3 =
3.96 / 4.25 / 3.56 / 3.36:1 → range **3.36–4.25:1**.
Both meet ≥3:1 against every adjacent surface enumerated. `--card-border`
aliases `--color-border` (`tokens.css:152`); the old `--input-border` alias
was pruned in the post-Council token cleanup (no consumer). Text tokens were
not changed.

Contrast ≠ rendered QA: no browser visual inspection, axe-core, or Lighthouse
was run for these values (see Evidence limits).

## Type, spacing, shape, elevation (`tokens.css:83-154`)

- Fonts (system stacks only): `--font-sans` system-ui…; `--font-display`
  Georgia serif; `--font-mono` ui-monospace… (lines 100-102).
- Scale: `--text-xs` .75rem … `--text-h1` `clamp(2.5rem,1.65rem+4vw,4.5rem)`;
  leading 1.08/1.18/1.65; tracking-display −0.025em, tracking-label 0.12em.
- Spacing `--space-1..8` (.25–4rem); sections `--space-section-sm/--space-section/
  --space-section-lg`; containers `--container-max` 72rem, reading 44rem, wide
  80rem; `--header-h` 4.25rem; `--touch-target` 44px.
- Radii: 0 / .25rem / btn .25rem / card .5rem / lg .75rem / pill 999px.
  Borders `--border-width` 1px, `--border-strong-width` 2px.
- Breakpoint tokens `--bp-*` were removed in the post-Council prune (no CSS
  consumer); actual layout media queries use 639/767/768/1024px + height rules
  — see `responsive-strategy.md`.
- Shadows: light hard-offset print shadow (`4px 4px 0 …`); dark low-opacity
  surface/black shadows. Motion: `--dur-fast` .12s, `--dur` .2s, `--dur-slow`
  .35s, `--dur-slow-2` .6s, three named easings. Disabled state uses explicit
  muted pairings at `--opacity-disabled: 1` (no opacity contrast loss).
- Component aliases (lines 147-154): `--button-disabled-bg/fg`, `--card-bg/fg/
  border/padding`.
- Atmosphere compatibility tokens (`--glow-*`, `--field-*`, `--sheen`,
  `--grain-opacity`, `--scrim-top`) and `--tilt-*`/`--scroll-y` were pruned in
  the post-Council cleanup (zero consumers).

## Themes

Root block is dark (`color-scheme: dark`). `[data-theme="light"]` overrides
semantics. `@media (prefers-color-scheme: light)` block applies only before the
inline bootstrap sets `data-theme`. Theme toggle + `repairiq:theme-change`
event owned by `ui.js`; scene re-reads theme tokens on that event
(`scene.js:47-58,381-383`). Meta theme-color: dark `#171A17`, light `#F4F0E8`
(Phase 8; `ui.js`).

## Components and states

Buttons/links/tabs/suggestions/cards/icon controls carry explicit hover/active
treatments in `components.css`/`cards.css`; transitions name properties (never
`all`). Search combobox: `role=option` suggestions, `aria-activedescendant`,
active suggestion contrast recorded by Phase 11 at 6.49:1 dark / 5.77:1 light
(not re-measured in Phase 13). Severity chips pair color with text. Dialog:
native `<dialog>` + `showModal()` (`ui.js:369-377`); no-`showModal` fallback
sets `open`, manual Escape, focuses title — reduced fidelity, Tab-wrap fix
skipped by choice in Phase 12 (untestable fallback; see implementation-report).

## Focus rules (as implemented)

- Global `:focus-visible` 2px `--color-focus` outline, 3px offset (`Design.md`
  §5; `--shadow-focus` = ring on bg + focus color, `tokens.css:133,204,256`).
  Dark focus `#FFC4A3` 11.43:1 on bg; light focus `#9A3412` 6.43:1 on paper
  (Phase 6/11 calculations).
- Landing pattern: `tabindex=-1` + `focus({preventScroll:true})`
  (`router.js:56-59` `focusHeading`; section targets get `tabindex` injected
  at `:168-169`).
- Skip link: click intercepted — `preventDefault`, no hash/history change,
  instant scroll + focus to active view heading (`router.js:225-235`).
  Legacy `#main` deep link: home alias, scroll top + focus `hero-title`
  (`router.js:161-162`); `#main` lives in the shared `SECTION_IDS`
  (`src/lib/routes.js`, imported by `router.js:17` and `motion.js:6`).
- Search submit: `applyQuery` then instant scroll to `#browse` + focus
  `#browse-title` (`search-ui.js:149-156,189-195`; heading at `index.html:167`).
  Polite `role=status` count announcement is preserved (not focused).
- Guide: guide-open focuses `#guide-heading`; step moves focus
  `.guide-step-title` and scroll it to top-76px region (`router.js:196-203`).
- Forced colors: `.btn/.icon-btn/.search-field/.search-submit/.search-clear/
  .tab/.device-card/.guide-section/.device-problem/.suggestion` get
  `1px solid ButtonText`, and `.search-field:focus-within` gets a 2px Highlight
  outline with 2px offset (`components.css:441-464`). Runtime-checked under
  CDP forced-colors emulation (headless, not real Windows High Contrast):
  `forced-colors-search-outline` and `forced-colors-search-borders` PASS in
  `docs/redesign/cdp-evidence-check.log`.

## Post-Council remediation addendum (2026-12-22)

- **Token prune (F-CD4/F-ARCH-6):** 40 zero-consumer tokens were removed across
  all three blocks; `tokens.css` is now **258 lines** (was 334). Current block
  ranges: `:root` dark lines 8–154, `[data-theme="light"]` lines 157–204,
  `@media (prefers-color-scheme: light)` lines 208–258; section comments around
  lines 42 (semantic), 75 (chips), 104 (spacing), 127 (elevation), 137 (motion),
  143 (runtime values), 147 (component aliases). 7 palette primitives and the
  used component aliases remain; no surviving reference to the pruned names.
  Border values are unchanged (`#7F877E` dark, `#7C766B` light) and the Phase 12
  contrast ranges above still apply.
- **Favicon (F-CD1):** `index.html:9` now uses `%239A3412` fill with
  `%23F4F0E8` stroke (was amber `#f0a12b`).
- **Section numbering (F-CD2):** micro-labels are `01 · Browse`,
  `02 · Inside a phone`, `03 · How it works`, `04 · Features`, `05 · Safety`;
  hero stage caption `FIG. 01`. `index.html`.
- **Theme toggle (UI-F5/A1):** static accessible name "Dark theme"
  (`index.html:47`); `aria-pressed` reflects dark state (`ui.js:62-69`).
  Runtime-verified: `theme-toggle-name-pressed` PASS in
  `cdp-evidence-check.log`.
- **Indicators (M1):** `.tab-ink` / `.nav-indicator` use a fixed 100px base
  with `transform: translateX() scaleX()` (`interactions.css:86-123`,
  `ui.js:95-99`); no `left`/`width` animation.
- **Header (C-7):** `backdrop-filter` removed; header is solid
  `var(--color-surface)` with border (`layout.css:8-14`).
- **Search (UI-F2, A3, R6):** status line echoes typed query, `#browse-clear`
  chip appears when a query is active (`layout.css:168-196`), combobox closes
  on focusout. Evidence limits: visual inspection BLOCKED; axe-core,
  Lighthouse, TalkBack/NVDA, physical Android, zoom, 360/430 and real Windows
  High Contrast NOT RUN; physical-GPU pixels/orientation NOT RUN. Contrast
  figures remain numeric calculations. Guide remains `PENDING_VERIFICATION`.
