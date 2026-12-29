# Milestone 4 — Visual Analysis: Premium vs. Generic

Six decisions separate "expensive" from "template". Each is stated as a
rule with a number, so implementation can't drift.

## 1. Focal hierarchy: one focal point per viewport
- Generic screens compete: banner + badge + card glow + carousel. Premium
  screens have exactly one thing at 100% visual weight.
- Rule: per viewport, one of {WebGL scene, h1, primary CTA} is at full
  contrast/size; everything else sits at muted contrast or 60% scale.
- Size jump must be visible: focal vs. second element ratio >= 2:1.

## 2. Atmospheric depth: three fixed layers, never more
Premium dark pages are not flat black; they are layered air. Fixed recipe:
- **Gradient field** — one radial hotspot, amber at alpha <= 0.10, center
  above hero midline. Only on hero and stage sections.
- **Grain** — one 32px SVG turbulence tile, opacity 0.03–0.04, fixed.
- **Vignette** — radial transparent -> rgba(0,0,0,0.35) at 85% radius on
  the stage only.
Rule: sections outside the stage get field+grain or nothing. Three layers
is the ceiling; a fourth (rays, blobs, noise animation) is slop.

## 3. Accent restraint: amber is a budget, not a coat
- Max 2 visible amber instances per viewport (e.g., CTA + active nav tick).
- Interactive states reuse the same hue at lower alpha (0.14 wash), never
  a second saturated color.
- Generic tell: accent on headings, borders, icons, and hover at once.

## 4. Type scale and tracking
- Scale ratio >= 1.25 between steps; h1 vs. body >= 2.2:1.
- Display serif: tracking -0.02em at >= 2rem (tight = confident).
- Mono labels: uppercase, 0.6875rem, tracking +0.08em (wide = technical).
- Never letter-space body copy; never justify.

## 5. Elevation by light, not shadow soup
- One implied light source: top-left.
- On dark: a surface is one step lighter than its parent + a 1px top
  hairline at rgba(242,237,224,0.08) catching the light + one ambient
  shadow rgba(0,0,0,0.5) offset bottom-right. That is the whole system.
- Shadow soup tell: two+ shadows, colored glows under cards, blur > 24px.
- Light theme keeps the existing hard offset print shadows (Bench Manual).

## 6. Hairlines vs. borders
- Separators/decoration: 1px hairline rgba(text, 0.08–0.12), reads as an
  engraving, not a box.
- Opaque borders (`--color-border-strong`) only where interaction exists:
  inputs, buttons, focus rings.
- If a 1px line doesn't communicate a boundary you can click or a real
  region change, delete it.

## Instant-cheap list (reject on sight)
- Hue-rotating linear gradients (Stripe-clone tell).
- Glassmorphism on non-overlay surfaces.
- Uniform 8px radius everywhere — we keep stepped radii (0.5/0.625/1rem).
- Everything floating/breathing on a loop; motion must explain (see
  motion-analysis.md).
- Text over gradient with no scrim at >= AA.

## RepairIQ specifics
- The WebGL phone is the only object allowed to have specular/rim light;
  DOM elements never glow.
- Corner ticks carry over as the one ornament — they replace frames.
- Labels are mono, sentence-of-one-claim length ("Battery — 35 min").
