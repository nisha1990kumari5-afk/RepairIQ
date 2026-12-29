# Creative Directions — Comparison & Decision (2026-12-20)

Context: prior design was generic navy/blue SaaS (Rejected per brief).
Unslop audit of the old screen found: hue-gradient progress bar, looping
float animation, pill-everything, blue-template palette that could belong
to any product.

## A. Bench Manual (SELECTED)
Warm paper + ink neutrals, burnt-orange signal accent, serif display word,
mono spec labels, corner-tick marks, hard offset print shadows. Exploded
phone as the signature moment; swarm assembly in hero.
- Identity: service-manual / repair bench. Only a repair product looks like this.
- Contrast measured AA+ in both themes (see Design.md).
- Feasible in CSS-3D at zero dependency cost. Mobile-first friendly.

## B. Clinical Lab
White/teal sterility, precise grids, cyan accents.
- Clean but adjacent to health-tech/fintech templates; teal-on-white is a
  crowded SaaS look. Rejected: low distinctiveness.

## C. Midnight Arcade
Near-black violet/neon, glow effects, kinetic display type.
- Visually loud, directly matches Unslop "slop signs" (glows, hue
  gradients). Poor daylight readability, battery/perf cost. Rejected.

## Scoring (1-5, higher better)

| Criterion | A Bench Manual | B Clinical Lab | C Midnight Arcade |
|---|---|---|---|
| Originality | 5 | 2 | 3 |
| Premium feel | 4 | 3 | 3 |
| Brand recognition | 5 | 2 | 3 |
| Usability | 4 | 4 | 2 |
| Accessibility | 5 | 4 | 2 |
| Performance | 5 | 5 | 2 |
| Feasibility (150KB, vanilla) | 5 | 5 | 3 |
| Fit for repair platform | 5 | 3 | 2 |

Decision: **A**. No user wait per brief ("select the strongest and proceed").
Direction lines (Unslop): product = guided device repair for owners;
character = exact, warm, hands-on; world = repair bench/service manual;
moments = exploded phone + hero device stage; signature = mono spec
labels with corner ticks.

## Skill matrix (evidence)

| Skill | Discovered | Read | Applied | Evidence |
|---|---|---|---|---|
| unslop (heydamir) | Yes (GitHub) | Yes (SKILL.md loaded) | Yes | Installed ~/.agents/skills/unslop; audit actions in animation-techniques.md |
| modern-web-guidance | Yes (local) | Yes (searched x2) | Yes | Scroll-scrub/IO patterns, reduced-motion handling |
| 3d-construction-sequence | Yes (local) | Yes | Yes | --lift/--explode per-part schedule (3d-experience-research.md) |
| scroll-3d-scene-tour | Yes (local) | Yes | Partial | Chapter/sticky ideas adapted to CSS-3D; Three.js path rejected on size |
| optimize-web-animations | Yes (local) | Yes | Yes | IO-gated loops, settle-stop swarm |
| find-skills (Vercel) | Yes (~/.agents) | Header verified | Inventory only | Present locally; no new installs needed |
| MengTo skills (3d-floorplan-intro etc.) | Yes (local library) | Catalogued | Not directly | Three.js-based; size gate. Techniques referenced, not ported |
| Jakub Krehel better-* skills | Not found locally | No | No | Inaccessible/not installed — recorded honestly, not claimed |
| Motionsites / Impeccable / Taste (project SKILL.md) | Referenced in SKILL.md | SKILL.md read | Principles only | No matching local skill dirs verified |
| council (llm-council) | Yes (local) | Pending final gate | Final step | Run after implementation; results appended to AGENTS.md |
