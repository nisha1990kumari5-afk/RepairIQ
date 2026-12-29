# REPAIRIQ — Industrial Editorial Design System

Phase 6 presentation reset, 2026-12-22. This document supersedes Midnight Bench
for the current presentation reset. It describes the implemented CSS tokens in
`src/styles/tokens.css`; it does not approve repair content or replace Phase 9 QA.

The approved direction is warm paper, graphite ink, burnt orange, stone, and
copper. Candidate D from `docs/redesign/research/palette-comparison.md` is the
light-theme foundation. System fonts and existing DOM hooks remain unchanged.

## 1. Identity and composition

- Character: exact, warm, hands-on, and manual-like.
- Surfaces: warm paper, flat stone panels, graphite dark surfaces, and restrained
  copper details. Technical-drawing rules and corner ticks are subordinate to text.
- Typography: system sans for interface copy, Georgia for editorial headings and
  device names, and the existing monospace stack for specifications and statuses.
- Motion: existing reveal, scene, and interaction modules remain responsible for
  motion. Tokens provide shared durations and easing; reduced motion remains a
  global override in `motion.css` and `interactions.css`.

## 2. Color tokens and themes

Theme selection remains `[data-theme="light"]`, `[data-theme="dark"]`, and the
existing system-preference fallback. The root token block is the dark theme.
Primitive values are defined first, then semantic aliases, then component aliases.

### Candidate D light values

| Token | Value | Intended use |
|---|---|---|
| `--color-text` | `#202521` | Graphite body and heading ink |
| `--color-bg` | `#F4F0E8` | Warm paper page background |
| `--color-primary` | `#9A3412` | Links, small accent text, and primary actions |
| `--color-secondary` | `#D9D4C9` | Stone secondary surfaces and compatibility accents |
| `--color-accent` | `#C65D3A` | Copper large-text or UI-boundary accent |
| `--color-surface` | `#FBF8F1` | Raised paper surface |
| `--color-surface-2` | `#EAE4D8` | Alternating section surface |
| `--color-surface-3` | `#E4DED2` | Pressed, chip, and specification surface |
| `--color-text-muted` | `#535B54` | Secondary text with calculated paper contrast 6.17:1 |
| `--color-border` | `#C9C2B5` | Quiet hairline border |
| `--color-border-strong` | `#7C766B` | Strong border and focus-adjacent detail |
| `--color-btn-primary` | `#9A3412` | Primary button and search submit fill |
| `--color-on-btn-primary` | `#FFFFFF` | White text on the light primary fill |
| `--color-focus` | `#9A3412` | Focus ring on paper |

Calculated Candidate D ratios include text/paper 13.71:1, primary/paper 6.43:1,
white/primary 7.31:1, and accent/paper 3.67:1. Copper accent is therefore not a
small-text color on paper. Use `--color-primary` for small text and links.

### Dark values

| Token | Value | Intended use |
|---|---|---|
| `--color-bg` | `#171A17` | Graphite page background |
| `--color-bg-deep` | `#111411` | Footer and deepest surface |
| `--color-surface` | `#202521` | Card and dialog surface |
| `--color-surface-2` | `#2A302B` | Alternating section surface |
| `--color-surface-3` | `#343A35` | Pressed and specification surface |
| `--color-text` | `#F4F0E8` | Warm-paper text on graphite |
| `--color-text-muted` | `#C9C2B5` | Secondary text |
| `--color-primary` | `#F0A17E` | Copper link and small accent text |
| `--color-btn-primary` | `#F0A17E` | Copper primary fill with dark text |
| `--color-on-btn-primary` | `#202521` | Graphite text on the dark primary fill |
| `--color-secondary` | `#D9D4C9` | Stone secondary surface |
| `--color-accent` | `#E87957` | Copper material accent |
| `--color-focus` | `#FFC4A3` | Light copper focus ring |

Calculated dark ratios include text/background 15.44:1, muted/background 9.92:1,
primary/background 8.44:1, dark button ink/primary 7.50:1, and focus/background
11.43:1. Success, warning, danger, and chip foreground/background pairs have
separate semantic tokens and calculated normal-text ratios above 4.5:1 for the
primary pairings checked in this phase.

### Compatibility color tokens

The existing names `--color-bg`, `--color-bg-deep`, `--color-surface`,
`--color-surface-2`, `--color-surface-3`, `--color-text`, `--color-text-muted`,
`--color-border`, `--color-border-strong`, `--color-primary`,
`--color-primary-hover`, `--color-btn-primary`, `--color-btn-primary-hover`,
`--color-on-btn-primary`, `--color-on-primary`, `--color-secondary`,
`--color-success-ink`, `--color-warning`, `--color-warning-ink`, `--color-danger`,
`--color-danger-ink`, `--color-on-danger`, `--color-accent`, `--color-focus`,
`--color-scrim`, and the chip tokens are retained.

New semantic tokens include `--color-primary-active`, `--color-primary-foreground`,
`--color-btn-primary-active`, `--color-secondary-hover`,
`--color-secondary-active`, `--color-secondary-foreground`, `--color-success`,
`--color-danger-hover`, `--color-accent-ink`, and status surface tokens
`--color-success-surface`, `--color-warning-surface`, and `--color-danger-surface`.

Component aliases include `--button-bg`, `--button-fg`, `--button-hover-bg`,
`--button-active-bg`, `--button-disabled-bg`, `--button-disabled-fg`, `--card-bg`,
`--card-fg`, `--card-border`, `--card-padding`, `--card-gap`, `--input-bg`,
`--input-fg`, `--input-border`, and `--input-focus-ring`.

## 3. Typography

| Token | Implemented value |
|---|---|
| `--text-xs` | `0.75rem` |
| `--text-sm` | `0.875rem` |
| `--text-body` | `1rem` |
| `--text-h4` | `1.125rem` |
| `--text-h3` | `1.375rem` |
| `--text-h2` | `clamp(1.75rem, 1.35rem + 1.6vw, 2.5rem)` |
| `--text-h1` | `clamp(2.5rem, 1.65rem + 4vw, 4.5rem)` |

`--font-sans`, `--font-display`, and `--font-mono` retain system font stacks.
`--leading-tight` is 1.08, `--leading-heading` is 1.18, and `--leading-body` is
1.65. `--tracking-display` is -0.025em and `--tracking-label` is 0.12em.
Font weights use the existing 400, 500, 600, and 700 tokens. Rem units preserve
user zoom.

## 4. Spacing, shape, and layout

The spacing rhythm is `--space-1` through `--space-8`: 0.25rem, 0.5rem, 0.75rem,
1rem, 1.5rem, 2rem, 3rem, and 4rem. Section tokens are `--space-section-sm`,
`--space-section`, and `--space-section-lg`; page and component tokens are
`--spacing-page-x` and `--spacing-component`.

Radii are `--radius-none` 0, `--radius-sm` 0.25rem, `--radius-btn` 0.25rem,
`--radius-card` 0.5rem, `--radius-lg` 0.75rem, and `--radius-pill` 999px.
Borders use `--border-width` 1px and `--border-strong-width` 2px.

The main container is `--container-max` 72rem. Reading and wide containers are
`--container-reading` 44rem and `--container-wide` 80rem. The header height is
`--header-h` 4.25rem and the minimum touch target is `--touch-target` 44px.
Breakpoint tokens are `--bp-sm` 40rem, `--bp-md` 48rem, `--bp-lg` 64rem, and
`--bp-xl` 80rem. Actual layout media queries retain the established 768px and
1024px boundaries, plus the existing phone-like scene rules in other stylesheets.

## 5. Elevation and interaction states

Light cards use a restrained hard offset print shadow. Dark cards use low-opacity
surface and black shadows. Tokens are `--shadow-card`, `--shadow-card-hover`,
`--shadow-pop`, `--shadow-button`, `--shadow-button-hover`, and `--shadow-focus`.
Atmosphere compatibility tokens remain `--glow-amber`, `--glow-amber-soft`,
`--glow-teal-soft`, `--field-a`, `--field-b`, `--sheen`, `--grain-opacity`, and
`--scrim-top`; they are not a new animated effect.

Buttons, links, tabs, search suggestions, cards, and icon controls have explicit
hover and active treatments. Disabled controls use `--button-disabled-bg`,
`--button-disabled-fg`, and `--opacity-disabled` 1 so muted text remains readable
without opacity reducing contrast. Focus uses a 2px `--color-focus` outline with a
3px offset. Existing `:focus-visible` behavior and native keyboard semantics remain.

Motion tokens are `--dur-fast` 0.12s, `--dur` 0.2s, `--dur-slow` 0.35s,
`--dur-slow-2` 0.6s, `--ease`, `--ease-out-expo`, and `--ease-in-out-quint`.
Transitions name properties rather than using `all`.

## 6. Preserved application contracts

- Hash routes, browser history, search combobox behavior, category tabs, device
  dialog, theme toggle, and guide rendering are not changed by this phase.
- Existing class names and DOM hooks remain in use. No JavaScript or HTML was
  modified in Phase 6.
- Safety warnings, stop conditions, sources, escalation content, and
  `PENDING_VERIFICATION` labels remain in their existing modules and disclosures.
- System fonts, inline SVG, local assets, Vite, and the single-file build remain.
- The existing WebGL scene reads CSS color tokens in `src/lib/scene.js`. Tokens read
  by that module use literal hex values where required by its hex parser.

## 7. Accessibility and validation boundary

Calculated contrast checks cover the principal light and dark pairings listed above.
They are numeric token checks, not browser visual QA, keyboard QA, screen-reader
QA, Lighthouse, or axe-core evidence. Phase 9 must verify rendered layouts,
focus, routes, reduced motion, no-WebGL fallbacks, and responsive overflow.

Known downstream compatibility warnings:

- `--color-accent` `#C65D3A` passes large-text/UI use on paper at 3.67:1, but not
  normal text. Use `--color-primary` for small text on paper.
- Existing `guide.css` uses `--color-secondary` for `.illus-arrow`. Stone secondary
  is a compatibility accent, not a guaranteed accessible illustration stroke on
  every surface. Phase 8 should introduce or apply a dedicated accessible stroke
  token without changing guide content.
- Existing `guide.css` has hardcoded white `.illus-marker-text`. In dark mode the
  light copper button fill is intended to use `--color-on-btn-primary` dark ink;
  Phase 8 must replace that hardcoded fill with a theme-aware token.
- `index.html` and `ui.js` still contain the previous meta theme-color values.
  They are outside the allowed Phase 6 files and must be updated in a later
  integration phase to match the new paper and graphite backgrounds.
- `scene.js` also has hardcoded glass, board, camera, and fallback colors. Those
  are functional scene materials outside this phase; do not treat them as final
  Industrial Editorial material tokens.

Phase 7 may use the semantic tokens and component aliases above. It must preserve
literal hex compatibility for any token consumed by `scene.js` unless that module
is updated in its assigned phase.

## 8. Addendum — Phase 12 corrections (2026-12-22, added Phase 13)

Supersedes §2 border values and the Phase 6 skip-link assumption above; earlier
text is retained as history, not silently rewritten:

- **Borders:** `--color-border` now equals `--color-border-strong` in all three
  token blocks — dark `#7F877E` (`tokens.css:50-51`, via `--stone-500`),
  light `#7C766B` (`:209-210,278-279`). The §2 light table value `#C9C2B5`
  (and former dark `#4A514A`) are superseded. Recomputed Phase 13: dark
  3.14–5.01:1, light 3.36–4.25:1 vs adjacent surfaces.
- **Skip link:** activation no longer navigates to `#main`. Click is
  intercepted (`preventDefault`, no hash/history change), instant-scrolling
  and focusing the active view heading (`router.js:225-235`). A legacy `#main`
  deep link remains a valid home alias → scroll top + focus `hero-title`
  (`router.js:18,161-162`); `main` stays in `motion.js:8` `HOME_SECTIONS`.
- **Search submit:** after `applyQuery`, focus moves to `#browse-title`
  (`search-ui.js:149-156`); polite status announcement unchanged/not focused.
- **Scene sizing:** shared offscreen sized once per epoch at max-of-consumers
  with per-scene `gl.viewport` sub-rect (`scene.js:228-237,248,285`).
  Orientation reasoned, not visually proven. Sticky-`failed` accepted
  (`scene.js:126`).
- **Boot:** `main.js` retains initializer cleanups (`booted` guard +
  `cleanups[]`, `:22-44`); retained, not auto-invoked.
- Full detail: `docs/redesign/design-system.md`, `3d-architecture.md`,
  `motion-system.md`, `implementation-report.md`. Guide still
  `PENDING_VERIFICATION`; visual/Lighthouse/axe/device/SR checks NOT RUN.

## 9. Addendum — Post-Council remediation (2026-12-22, later sync)

## 10. Product Phase 03 Addendum — Interactive Diagnostic Paths (2026-12-23)

Preserves the Industrial Editorial tokens, typography, spacing, borders and motion
rules; no new token family, no new animation, no external asset. The diagnostic
screen reuses the existing problem/guide shell: `.guide-back` breadcrumb, serif
`.device-view-title` h1, amber `.guide-status` pending banner, `.guide-section`
panel and `.guide-progress` text (`Question X of up to N`; the visual progress bar was
omitted to respect the tight size gate while keeping a visible textual progress
indicator). The source brief sits below the panel (keeping the question and first
option in the short landscape first viewport) and the review list below that. The
problem page keeps one guidance card: `Open step-by-step guide` remains first primary,
with a secondary `Start troubleshooting` button and `Guided questions: Pending human
verification` chip in the same action row; problems without a flow get one plain
sentence instead of a second card. Question and outcome headings use the serif
display type at `--text-h3` via `.diag-q` with `scroll-margin-top: 3rem` so progress
stays visible after Continue. Answer choices are native radio inputs in a fieldset,
styled as 44px-tall bordered option rows `.diag-opt` (warm surface, focus-within
ring, accent-colour radio). Question 4–6 screens show an expanded red-tinted
`.guide-step-stop` "Stop if:" box (same primitive as guide step stops). Outcome
results reuse `.guide-outcome` with text kind labels (`Stop`, `Service`, `Safe check`,
`Resolved`, `Info`, `Limited`): stop gets a danger tint, service a warning tint, and
resolved a success tint (`.diag-stop`, `.diag-service`, `.diag-resolved`; 1px
color-mix currentColor border) so meaning is never colour-only. Previous answers
render as a `.guide-list` with a 44px `.problem-link` "Change" action whose
`aria-label` includes the question. At ≤500px viewport height, section padding, status
padding, title margin and section gap compact so the question heading and first
option fit the first 844×390 viewport; forced-colors adds 1px ButtonText borders to
options and outcome boxes. No visual direction changed.

Dead CSS/tokens confirmed unused by any producer (`btn-success`, `btn-danger`,
`btn-sm`, `btn-lg`, disabled button rules, `guide-done-label`, `is-complete`, and
unused primitive/tokens) were pruned during Phase 03 to stay within the build gate.
Fresh dark/light screenshots (20) are in `docs/phase-03/evidence/`; final build is
153,255 B under the unchanged 153,600 B gate (see `docs/phase-03/byte-scope-decision.md`
for the >150,000 B Embarko multi-part transport path).

## Product Phase 02 Addendum (2026-12-23)

Core Platform preserves the Industrial Editorial tokens/composition and adds only
task-driven views/styles: `#problem-view` (status/empty-state panel using existing
`.guide-section`, `.btn`, `.sev`, `.guide-status` primitives), `.problem-link` (44px min
touch target, primary link color), `.problem-meta`, `.problem-actions`, `.problem-other`,
`.device-view-notice`, `.guide-source-brief`, and a search-only `All categories` tab
using the existing `.tab` styles. Device/problem/guide status chips use
`src/lib/status.js` wording (pending vs verified); safety content stays expanded.
Hero/catalogue/exploded copy was softened to avoid unsupported commonness or
"all guides ready" claims. No token family or visual direction changed; no new motion
was added. Fresh dark/light screenshots are in `docs/phase-02/evidence/`.

Recorded after the Phase 26 Council report and Work Orders A–D; earlier text
retained as history, not silently rewritten:

- **Tokens:** 40 zero-consumer tokens pruned across the three blocks —
  atmosphere compatibility tokens named in §5 (`--glow-*`, `--field-*`,
  `--sheen`, `--grain-opacity`, `--scrim-top`), `--bp-*` tokens named in §4,
  `--tilt-*`, `--scroll-y`, and unused input/component aliases. `tokens.css`
  is now 258 lines; semantic values (including the §8 borders) are unchanged.
- **Identity details:** favicon uses burnt-orange `#9A3412` fill with
  `#F4F0E8` stroke (`index.html:9`); section micro-labels are numbered
  01 Browse, 02 Inside a phone, 03 How it works, 04 Features, 05 Safety;
  hero caption `FIG. 01`.
- **Theme toggle:** static accessible name "Dark theme" with `aria-pressed`
  reflecting the dark state (`index.html:47`, `ui.js:62-69`).
- **Indicators:** tab ink and nav indicator animate `transform` only
  (`translateX` + `scaleX` on a 100px base); header is solid surface with
  `backdrop-filter` removed.
- **Forced colors:** search field gets a 2px Highlight `:focus-within` outline
  and search submit/clear get ButtonText borders (`components.css:441-464`).
- **Routes/3D:** shared `src/lib/routes.js` owns home-section ids and
  `isHomeRoute`; GL ring shaders are position-only and `bindMesh` disables
  unsupplied attributes; dead GL paths removed; build 138,535 B.
- Evidence: `docs/redesign/council/council-report.md` (verdict remains
  **PASS WITH CONDITIONS**), `implementation-report.md`, `qa-report.md`, and
  logs `cdp-final-run.log`, `cdp-evidence-check.log`, `gl-readback.log`.
  Context-loss/restoration and live reduced-motion toggle passed in headless
  software GL only; physical-GPU pixels/orientation remain UNPROVEN/NOT RUN,
  visual inspection BLOCKED, Lighthouse/axe/Android/SR/zoom NOT RUN. Guide
  remains `PENDING_VERIFICATION`.
