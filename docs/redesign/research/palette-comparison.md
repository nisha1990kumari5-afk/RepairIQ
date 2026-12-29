# RepairIQ Palette Comparison

Date: 2026-12-22  
Status: Four candidates evaluated with calculated WCAG contrast ratios and realistic component assignments.

## Method and limitations

Contrast ratios were calculated with the WCAG relative-luminance formula. Normal text targets at least 4.5:1 and large text or meaningful UI boundaries target at least 3:1. Ratios below are rounded to two decimals.

The candidates were assessed as semantic assignments for navigation, search, device cards, hero, repair guide, safety notices, buttons, hover states, light/dark sections, and mobile layouts. No external Realtime Colors page was fetched, no palette preview screenshots were captured, and no browser visual QA was performed. The recommendations below are therefore design-system recommendations, not claims of completed visual approval.

## Candidate A: Original blue-violet

Values: text `#050315`, background `#FBFBFE`, primary `#2F27CE`, secondary `#DEDCFF`, accent `#433BFF`.

Realtime Colors link: `https://www.realtimecolors.com/?colors=050315-fbfbfe-2f27ce-dedcff-433bff&fonts=Inter-Inter`

| Pairing | Ratio | Result |
|---|---:|---|
| Text on background | 19.73:1 | Pass normal text |
| Primary on background | 8.83:1 | Pass normal text |
| Accent on background | 6.15:1 | Pass normal text |
| White on primary | 9.12:1 | Pass normal text |
| White on accent | 6.35:1 | Pass normal text |
| Text on secondary | 15.32:1 | Pass normal text |
| Primary on text | 2.23:1 | Fails normal and large text |
| Accent on text | 3.21:1 | Passes large text only |

Strengths: strong readable foundation, clear primary actions, familiar technology character.
Weaknesses: generic blue-violet SaaS association and weaker fit for the repair-workshop identity.
Decision: accessible in suitable pairings, but not recommended for the approved art direction.

## Candidate B: Industrial Editorial experiment

Values: ink `#202521`, paper `#F4F0E8`, burnt orange `#C65D3A`, stone `#D9D4C9`, warm accent `#E87957`.

Realtime Colors link: `https://www.realtimecolors.com/?colors=202521-f4f0e8-c65d3a-d9d4c9-e87957&fonts=Inter-Inter`

| Pairing | Ratio | Result |
|---|---:|---|
| Ink on paper | 13.71:1 | Pass normal text |
| Burnt orange on paper | 3.67:1 | Passes large text/UI only |
| Warm accent on paper | 2.53:1 | Fails normal and large text on paper |
| White on burnt orange | 4.18:1 | Fails normal text on white |
| Ink on burnt orange | 3.73:1 | Passes large text/UI only |
| Ink on warm accent | 5.42:1 | Pass normal text |
| Ink on stone | 10.54:1 | Pass normal text |

Strengths: strongest match for the approved workshop and editorial direction.
Weaknesses: the experimental burnt-orange button needs a darker accessible variant, and warm accent cannot carry small text on paper.
Decision: best foundation, but adjust button and accent tokens before implementation.

## Candidate C: Plum/Jade-inspired neutral

Experimental values: text `#351E28`, background `#F4F1EC`, primary `#5C6652`, secondary `#AEB8A0`, accent `#FF5C34`.

Realtime Colors link: `https://www.realtimecolors.com/?colors=351e28-f4f1ec-5c6652-aeb8a0-ff5c34&fonts=Inter-Inter`

| Pairing | Ratio | Result |
|---|---:|---|
| Text on background | 13.63:1 | Pass normal text |
| Primary on background | 5.36:1 | Pass normal text |
| Accent on background | 2.73:1 | Fails normal and large text on background |
| White on primary | 6.04:1 | Pass normal text |
| White on accent | 3.07:1 | Passes large text/UI only |
| Text on accent | 5.00:1 | Pass normal text |
| Text on secondary | 7.43:1 | Pass normal text |

Strengths: distinctive neutral foundation with restrained jade and plum character.
Weaknesses: persimmon needs dark text and cannot be used for small accent text on the light background.
Decision: viable alternative, but less directly aligned with the selected repair-manual identity.

## Candidate D: Industrial Editorial accessible refinement

Values: text `#202521`, background `#F4F0E8`, primary `#9A3412`, secondary `#D9D4C9`, accent `#C65D3A`.

Realtime Colors link: `https://www.realtimecolors.com/?colors=202521-f4f0e8-9a3412-d9d4c9-c65d3a&fonts=Inter-Inter`

| Pairing | Ratio | Result |
|---|---:|---|
| Text on background | 13.71:1 | Pass normal text |
| Primary on background | 6.43:1 | Pass normal text |
| Accent on background | 3.67:1 | Passes large text/UI only |
| White on primary | 7.31:1 | Pass normal text |
| White on accent | 4.18:1 | Fails normal text on white |
| Text on primary | 2.13:1 | Fails normal and large text |
| Text on accent | 3.73:1 | Passes large text/UI only |
| Text on stone | 10.54:1 | Pass normal text |

Strengths: accessible primary action and link colors, warm workshop materials, strong text foundation.
Weaknesses: accent remains a large-text/UI color, not a small-text color on paper.
Decision: recommended foundation for the design-system phase.

## Realistic component assignments

| Surface or control | Candidate D assignment |
|---|---|
| Navigation and body text | `#202521` on `#F4F0E8` |
| Primary button | White on `#9A3412` |
| Primary hover | Use a darker accessible variant, recalculated during implementation |
| Secondary surfaces | `#D9D4C9` with `#202521` text |
| Large accent labels and UI boundaries | `#C65D3A` only where the 3.67:1 ratio is sufficient |
| Safety notices | Use dark warning ink and a light tint, not accent alone |
| Dark sections | Use a separate measured graphite/copper token set |
| Mobile controls | Same semantic colors with at least 44px targets |

## Recommendation

Select **Candidate D: Industrial Editorial accessible refinement** as the foundation. It preserves the approved warm paper, graphite ink, burnt orange, stone, and copper direction while providing accessible primary text and button pairings. Candidate B remains useful for material accents, but its original button and warm accent values need adjustment. Candidates A and C are accessible in selected pairings but are weaker fits for the chosen identity.

Before implementation, add and verify dark-theme tokens and a darker hover/active button variant. Do not treat this report as visual approval; capture realistic homepage and guide previews during Phase 6 and rerun contrast checks on the final tokens.
