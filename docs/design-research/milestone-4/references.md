# Milestone 4 — Reference Study

All claims are `industry-knowledge` (no network in this session; nothing
fetched). Each entry: why it works, the motion technique, RepairIQ fit,
and the original vanilla implementation we would write instead.

## 1. Apple iPhone product page (scroll-linked model chapters)
- **Why it works** — one object, full-bleed, pinned while scroll drives
  rotation and part separation; text changes are cut, not moved.
- **Technique** — scrubbed 3D frame sequence synced to scroll position.
- **Fit** — direct model for our exploded-phone story. (industry-knowledge)
- **Ours** — sticky stage, WebGL scene posed by scroll progress `p`
  lerped between ~8 keyframes; no frame sequences (size gate).

## 2. Apple AirPods Pro hero (device rotates in on scroll)
- **Why** — small object, huge negative space, single sentence per state.
- **Technique** — short scroll scrub (200–400px) controlling one rotation axis.
- **Fit** — good for the hero intro; adopt the short-range idea, not the render. (industry-knowledge)
- **Ours** — hero scene gets one 15–25 deg yaw scrub on first screen only.

## 3. Apple Watch Ultra page (dark canvas + spec callouts)
- **Why** — dark graphite makes titanium read as premium; callout lines
  anchor claims to geometry.
- **Technique** — static art with sequential fade-in callouts.
- **Fit** — strongest visual precedent for Midnight Bench. (industry-knowledge)
- **Ours** — amber leader lines (1px + dot) drawn as SVG over the WebGL
  canvas, timed to chapter entry.

## 4. iFixit teardowns
- **Why** — numbered disassembly order is inherently trustworthy; parts are
  named, not decorated.
- **Technique** — none (static), which is the point: order replaces motion.
- **Fit** — content model for the exploded view: every separated part gets
  a mono label matching a guide step. (industry-knowledge)
- **Ours** — chapter N of the scroll separates exactly the parts removed
  in guide step N; labels reuse guide data.

## 5. Stripe homepage (mesh gradient + crisp type)
- **Why** — craft is in restraint: one soft field, razor type, no ornament.
- **Technique** — animated multi-stop gradient canvas behind content.
- **Fit** — partial. Their diagonal hue shifts are exactly our anti-slop
  ban; adopt only the "field behind sharp type" layering. (industry-knowledge)
- **Ours** — static radial amber hotspot (alpha <= 0.10) + grain + vignette.

## 6. Linear.app (dark-first craft)
- **Why** — elevation via lighter surface steps and a glow puddle under the
  hero; text ramp is tight, tracking negative at large sizes.
- **Technique** — scroll-reveal with 20–40px rises, 40–60ms staggers.
- **Fit** — reference for surface ramp and reveal rhythm. (industry-knowledge)
- **Ours** — surface ladder #14110c → #1c1811 → #262017 → #322a1e; reveal
  rules in motion-analysis.md.

## 7. Vercel (mono accents, grid hairlines)
- **Why** — monospace microtype + 1px grid reads as engineering tool.
- **Technique** — almost none; typography carries it.
- **Fit** — confirms our mono spec labels belong on dark. (industry-knowledge)
- **Ours** — keep mono labels, tracking +0.08em, uppercase.

## 8. Nothing product/OS pages
- **Why** — dot-matrix texture + single red signal accent on graphite;
  proves "one accent on dark" can feel premium, not gamer.
- **Technique** — minimal scrubs, texture as identity.
- **Fit** — structural analogue for amber-on-graphite. (industry-knowledge)
- **Ours** — corner ticks are our dot-matrix equivalent; do not copy their
  typeface or glyph system.

## 9. Codrops: scroll-scrubbed WebGL explainer demos
- **Why** — canonical technique source: pass scroll progress as a uniform,
  do all posing in the vertex shader.
- **Technique** — `uProgress` uniform + per-vertex offset arrays.
- **Fit** — exactly our architecture; avoids per-frame JS matrix churn. (industry-knowledge)
- **Ours** — one `uProgress`, one `uChapter`; explode offsets baked in a
  per-part attribute.

## 10. Codrops/tympanus rounded-box + fresnel rim shading
- **Why** — cheap depth cue that reads "product render" on flat geometry.
- **Technique** — rim term `pow(1.0 - dot(N,V), k)` in a single fragment shader.
- **Fit** — the entire premium look of our micro renderer. (industry-knowledge)
- **Ours** — one lit shader: lambert + amber rim + emissive uniform.

## 11. Awwwards-style product heroes (composite pattern)
- **Why** — the winning SOTD heroes share one formula: oversized display
  line, one object, one CTA, zero chrome.
- **Technique** — load intro <= 1s, then hands-off.
- **Fit** — adopt the formula, reject the usual offenders (hue gradients,
  looping float, marquee text). (industry-knowledge)
- **Ours** — intro contract in motion-analysis.md.

## 12. Lusion-style scroll-driven WebGL studios
- **Why** — demonstrate that scroll-driven WebGL needs no library when the
  scene is simple.
- **Technique** — custom mini renderers, camera paths from spline tables.
- **Fit** — size-wise only their approach (not their scenes) fits 47KB. (industry-knowledge)
- **Ours** — camera pose from a 2-row keyframe lerp, no splines.

## Verdict
Build none of these sites' tricks as-is. Combine: Apple's pinned-chapter
story + Codrops' uniform-driven posing + Watch-Ultra dark canvas + iFixit's
label discipline, all inside the micro engine (technical-decisions.md).
