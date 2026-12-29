# Milestone 4 — ADR: Micro WebGL Engine (no Three.js, no GSAP)

Status: accepted. Date 2026-12-20. Deciders: design + build (Milestone 4).

## Measured budget
| Item | Bytes |
|---|---|
| Gate (scripts/inline-build.mjs, raw) | 153,600 |
| Current build dist/index.html | 106,328 |
| **Headroom** | **47,272** |
| three.min.js alone (min, unfetched estimate) | ~150,000+ |
| OGL min (library-evaluation.md) | ~131,000 |
| GSAP core + ScrollTrigger min | ~116,000 |

Three.js or OGL would each bust the gate by themselves with zero app code
inside. GSAP likewise. Record kept per library-evaluation.md (measured via
Bundlephobia/jsDelivr in the prior pass). Decision stands: hand-roll.

## Engine feature list (hard scope — anything not here is cut)
1. **mat4 helpers** (~1.5KB): perspective, lookAt, multiply, fromRotationTranslationScale, invert (for picking-free normal matrix: pass uniform scale instead).
2. **Geometry generators** (~3KB): roundedBox (chamfered 2-segment bevel, 6+side faces) and quad plane. No mesh loading, no JSON models; phone = 6 roundedBoxes + 2 planes.
3. **One lit shader program** (~2KB source): lambert + amber fresnel rim + emissive term + fog-to-bg for depth. Vertex shader does explode offset (`aExplode` attr * `uExplode`) and chapter pose lerp (`uPoseA/uPoseB/uMix`).
4. **dpr cap 2**, canvas sized by CSS pixels * min(dpr,2); dropped to 1.5 when `innerWidth < 480` — phone GPUs get no 3x.
5. **Single rAF loop** shared with scroll system; scene = object with `update(dt,p)` + `draw(gl)`; empty scene list stops the loop.
6. **IO-gated scenes**: IntersectionObserver toggles scene active flag; hidden scenes skip update+draw, never deleted.
7. **Context loss**: listen `webglcontextlost` (preventDefault, stop loop, swap to static fallback) and `webglcontextrestored` (re-init buffers/programs, resume). Tested via `WEBGL_lose_context` extension in dev.
8. **dispose()**: deletes every buffer, texture, program, then ` loseContext` path; called on route change away from stage.

## Pixel/byte budget per feature (raw minified, pre-Vite-inline)
| Feature | Budget |
|---|---|
| mat4 + vec helpers | 1.8 KB |
| geometry generators | 3.2 KB |
| shader sources (template strings) | 2.2 KB |
| renderer core (programs, uniforms, draw) | 3.5 KB |
| scene graph-lite (parts, poses) | 2.5 KB |
| lifecycle (IO, visibility, loss, dispose) | 1.8 KB |
| **Engine total** | **<= 15 KB** |
| Scroll timeline system (non-GL) | <= 4 KB |
| Components (magnetic, toggle, VT) | <= 6 KB |
| Safety margin | 22 KB |

If engine exceeds 15KB at any checkpoint, cut features in reverse order
of this table, not by minifier tricks.

## Fallback ladder
1. No `WebGLRenderingContext` (or context creation fails) => static
   exploded **SVG** scene: 6 rounded rects on an axis with mono leader
   labels; chapters become plain accordion-free step cards. Same DOM text.
2. `prefers-reduced-motion` => canvas renders final pose once, no loop.
3. Software rendering suspicion (`UNMASKED_RENDERER_WEBGL` contains
   "SwiftShader" / "llvmpipe") => still render, but dpr 1 and static
   pose; logged behind `?debug`.
4. Fallback SVG is also the `<noscript>` and the print stylesheet asset.

## Memory-leak checklist (verify each with DevTools before merge)
- [ ] Every `gl.createBuffer/Texture/Program` has a matching delete in dispose().
- [ ] No closure captures canvas element beyond scene lifetime.
- [ ] Resize/orientationchange listeners registered with `{ signal }` tied to scene abort controller.
- [ ] IntersectionObservers disconnected on dispose.
- [ ] rAF handle cancelled; loop count returns to 0 when stage exits.
- [ ] Route away from hero/stage: heap snapshot delta < 200KB, GL objects = 0 (about:gpu or extension).
- [ ] Re-enter stage 5x, no growth trend in JS heap or `memory` info.
- [ ] sessionStorage flag does not retain scene data (string flag only).

## Consequences
- Positive: dependency count stays 0; gate respected; loss/fallback
  behavior is explicit and testable.
- Negative: we own matrix math and shader bugs; mitigated by scope lock
  above (one shader, two generators) and the checklist.
