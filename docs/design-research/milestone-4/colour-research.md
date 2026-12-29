# Milestone 4 — Colour Research (three directions, measured)

All ratios computed by `C:/Users/Nagendra/Desktop/repairiq-tools/contrast.mjs`
(WCAG 2.1 relative-luminance formula, run 2026-12-20). Verdicts: AAA >= 7,
AA >= 4.5, UI components need 3:1. Output pasted verbatim below.

## A. Midnight Bench — RECOMMENDED
Dark-first: warm graphite + luminous amber. Light theme keeps the current
warm paper ramp untouched (already AA, see tokens.css header).
- bg #14110c · surface #1c1811 · surface-2 #262017 · surface-3 #322a1e
- text #f2ede0 · muted #bdb193 · hairline rgba(242,237,224,0.10)
- accent #fbbf24 (luminous, text/rim) · accent-deep #f59e0b · primary btn #d97706
- Graphite is warm-hued (r>g>b) so it reads "bench metal", not "SaaS black".

## B. Ivory Editorial
Light-first editorial: brighter paper, near-black ink, burnt orange as
the only signal. No new dark canvas; WebGL scene lights a paper studio.
- bg #fbfaf5 · surface #fffdf8 · surface-2 #f2efe6
- text #201c15 · muted #5b5344 · accent #c2410c · accent-deep #9a3412
- Safest continuity, weakest "premium dark-first" per the brief; a 3D
  product on ivory reads catalogue, not instrument.

## C. Cobalt Field
Cool indigo/cyan tech canvas.
- bg #0c1122 · surface #141a30 · text #e9edf9 · muted #9aa5c4
- cyan #38bdf8 · indigo #818cf8 (two accents — already a smell)
- Passes contrast, fails identity: indigo/cyan is the exact palette of
  the generic AI-SaaS look the first audit rejected, and it abandons the
  burnt-orange brand asset.

## Measured output (verbatim, node contrast.mjs)

```
## A Midnight Bench (dark theme)
body text / bg                               #f2ede0 on #14110c  16.11:1  AAA
muted text / bg                              #bdb193 on #14110c  8.85:1  AAA
muted text / surface                         #bdb193 on #1c1811  8.31:1  AAA
body text / surface-2                        #f2ede0 on #262017  13.80:1  AAA
amber accent text / bg                       #fbbf24 on #14110c  11.28:1  AAA
amber-deep accent text / bg                  #f59e0b on #14110c  8.77:1  AAA
on-primary / primary btn                     #14110c on #d97706  5.91:1  AA
amber border-icon / bg (UI 3:1)              #fbbf24 on #14110c  11.28:1  AAA

## A Midnight Bench (light theme stays paper)
body text / paper                            #1a1710 on #f3efe6  15.59:1  AAA
primary #9a3412 / paper                      #9a3412 on #f3efe6  6.37:1  AA
signal #c2410c / surface                     #c2410c on #fffcf4  5.05:1  AA

## B Ivory Editorial (light-first)
body text / ivory bg                         #201c15 on #fbfaf5  16.23:1  AAA
muted text / ivory bg                        #5b5344 on #fbfaf5  7.27:1  AAA
muted text / surface                         #5b5344 on #fffdf8  7.47:1  AAA
accent #c2410c as text / bg                  #c2410c on #fbfaf5  4.96:1  AA
on-accent / accent btn                       #fffdf8 on #c2410c  5.09:1  AA
accent-deep #9a3412 / bg                     #9a3412 on #fbfaf5  6.99:1  AA

## C Cobalt Field (dark indigo)
body text / indigo bg                        #e9edf9 on #0c1122  16.04:1  AAA
muted text / indigo bg                       #9aa5c4 on #0c1122  7.64:1  AAA
muted text / surface                         #9aa5c4 on #141a30  7.01:1  AAA
cyan accent text / bg                        #38bdf8 on #0c1122  8.76:1  AAA
indigo accent text / bg                      #818cf8 on #0c1122  6.29:1  AA
on-cyan / cyan btn                           #0c1122 on #38bdf8  8.76:1  AAA
indigo accent text / surface                 #818cf8 on #141a30  5.77:1  AA
```

## Decision: A (Midnight Bench)
1. **Brand continuity** — amber #fbbf24 / #d97706 are the same fire-hue
   family as burnt orange #c2410c; the light theme keeps that literal
   value. One brand, two temperatures.
2. **Premium dark-first canvas** — the brief asks for it; warm graphite
   with AA-to-AAA headroom on every pairing gives atmosphere layers
   (gradient/grain/vignette) somewhere to exist.
3. **WebGL payoff** — an amber rim-light on graphite is the one shader
   trick that reads "product render" for ~30 lines of GLSL; on B the
   scene must fake studio lighting, on C the glow hue fights the palette.
- B stays as the shipped light theme path; C rejected (palette cliché,
  two accents, brand discontinuity).
- Risk: amber-as-text at 11.28:1 is strong, but amber must still obey
  the 2-per-viewport budget or dark-first collapses into neon.
