# Milestone 4 Design Contract — "Midnight Bench"

Bench Manual grows a dark-first sibling. Same instrument, new room: the
repair bench under a single warm lamp at night. This file is the contract;
tokens.css implements it verbatim.

## Identity
- One sentence: *the service manual, after hours — graphite, lamp-amber,
  engraved hairlines.*
- Dark theme is default (`color-scheme: dark light`); the existing warm
  paper theme ships unchanged as the light mode.
- The WebGL phone is the stage; everything else is bench surface.

## Tokens (exact values for tokens.css)

```css
[data-theme="dark"] {
  /* Surfaces — warm graphite ladder, light from top-left */
  --color-bg:        #14110c;
  --color-surface:   #1c1811;
  --color-surface-2: #262017;
  --color-surface-3: #322a1e;

  /* Text */
  --color-text:        #f2ede0;   /* 16.11:1 on bg  — AAA */
  --color-text-muted:  #bdb193;   /*  8.85:1 on bg  — AAA */

  /* Signal — luminous branch of the burnt-orange family */
  --color-accent:      #fbbf24;   /* 11.28:1 text on bg — AAA */
  --color-accent-deep: #f59e0b;   /*  8.77:1              — AAA */
  --color-primary:     #d97706;   /* buttons: #14110c on it = 5.91 AA */
  --color-on-primary:  #14110c;
  --color-primary-hover: #f59e0b;

  /* Lines */
  --color-hairline: rgba(242, 237, 224, 0.10);
  --color-hairline-strong: rgba(242, 237, 224, 0.18);
  --color-border: rgba(242, 237, 224, 0.16);        /* interactive only */
  --color-focus: #fbbf24;
  --color-scrim: rgba(8, 6, 3, 0.66);

  /* Atmosphere (see rules below) */
  --field-amber: radial-gradient(120% 80% at 50% 30%,
      rgba(251, 191, 36, 0.09), transparent 60%);
  --grain-opacity: 0.035;
  --vignette: radial-gradient(120% 90% at 50% 45%,
      transparent 55%, rgba(0, 0, 0, 0.35) 100%);

  /* Elevation — light, not shadow soup */
  --edge-light: inset 0 1px 0 0 rgba(242, 237, 224, 0.08);
  --shadow-card: var(--edge-light), 0 12px 24px -12px rgba(0, 0, 0, 0.5);
  --shadow-pop:  var(--edge-light), 0 20px 40px -16px rgba(0, 0, 0, 0.6);
}
```
- Semantic status colors on dark (success/warning/danger): lighten the
  existing paper-theme inks one step (`#2dd4bf`-class teal is NOT allowed;
  stay warm/neutral: `#5eead4` rejected — keep existing teal but only at
  3:1+ against surfaces; final values verified by contrast.mjs before
  merge).
- Light theme: zero changes.

## Typography changes
- Display stays Georgia. H1 gains `letter-spacing: -0.02em` at >= 2rem.
- New step: `--text-display: clamp(2.75rem, 2rem + 3.6vw, 4.5rem)` for
  hero only; h1 drops to `clamp(2rem, 1.5rem + 2.2vw, 3rem)`.
- Mono spec labels standardized: 0.6875rem / uppercase / `+0.08em`.
- Body untouched. Line-height 1.1 display, 1.55 body, no changes elsewhere.

## Atmosphere rules (binding)
1. `--field-amber` allowed only on hero + pinned stage, one per page.
2. Grain fixed at 0.035 everywhere in dark; never animated.
3. Vignette only behind the WebGL canvas.
4. Amber budget: 2 visible instances per viewport max.
5. Glow exists in the shader (rim light on the phone) — DOM never glows.

## Carried over from Bench Manual (unchanged)
- Burnt-orange lineage as the single brand hue; light paper ramp.
- Georgia display + mono spec labels + uppercase tracking.
- Corner ticks as the sole ornament (on dark: hairline-strong).
- 4px spacing rhythm, stepped radii, 72rem container.
- Hard offset print shadows — light theme only; dark uses edge-light +
  ambient per the tokens above.

## Anti-slop rules retained (from the unslop pass)
- No hue-gradient sweeps, no glow-everywhere, no particle rain, no
  infinite looping decoration, no marquee text, no pill-everything.
- Motion must explain something (motion-analysis.md governs).
- One accent color. Warm-neutral everything-else.
- Blue/indigo/purple are banned hues; the Cobalt direction died here.

## Acceptance checklist
- [ ] All dark pairings pass AA (re-run contrast.mjs post-implementation).
- [ ] Light theme pixel-identical to Milestone 3 output.
- [ ] Field/grain/vignette appear per rules 1–3 only.
- [ ] Build stays <= 153,600 B (current 106,328 B, plan per technical-decisions.md).
- [ ] Reduced-motion contract verified against motion-analysis.md section 6.
