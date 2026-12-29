# Technology evaluation

Date: 2026-12-22
Phase: 5 of 26, research batch 1
Status: Updated with direct public-source and GitHub metadata checks on 2026-12-22.

## Decision

Use the existing Vite build, vanilla JavaScript ES modules, HTML, CSS, inline SVG, Canvas 2D where useful, and the existing dependency-free WebGL engine. Add no runtime package, React integration, remote runtime asset, paid service, or copied component source. Repair the existing WebGL lifecycle before adding visual complexity.

The current build has 23,964 bytes of headroom against the 153,600-byte gate. This is the baseline measurement in `docs/redesign/baseline-report.md`, not a new build measurement. The inliner enforces the raw single-file limit in `scripts/inline-build.mjs:9` and `scripts/inline-build.mjs:79-90`. Any later package must be measured in the actual Vite output, including HTML, CSS, JavaScript, source-map settings, and generated assets. A library advertised as small or tree-shakeable is not accepted on that claim alone.

The existing renderer already supplies matrix math, shader/program helpers, mesh buffers, procedural rounded plates, points, and line rings in `src/lib/gl-core.js`. `src/lib/scene.js` implements projection, exploded part transforms, DOM labels, DPR capping, visibility gating, reduced motion, and disposal. These functions are sufficient for the approved simple smartphone hero and exploded scene. The selected work is lifecycle correction and presentation refinement, not renderer replacement.

## Direct public-source update

Direct `fetch` calls and GitHub API metadata succeeded after the earlier WebSearch failures. Verified on 2026-12-22:

- Three.js: MIT license file read at `https://raw.githubusercontent.com/mrdoob/three.js/dev/LICENSE`.
- OGL: `package.json` declares `Unlicense` at `https://raw.githubusercontent.com/oframe/ogl/master/package.json`; GitHub metadata returned no license field and the tree had no LICENSE file.
- Babylon.js: GitHub API reported Apache-2.0; the guessed `LICENSE.md` path returned 404, so the exact license file was not read.
- PixiJS: MIT license read at `https://raw.githubusercontent.com/pixijs/pixijs/dev/LICENSE`.
- p5.js: LGPL-2.1 license read at `https://raw.githubusercontent.com/processing/p5.js/main/license.txt`.
- GSAP: `package.json` declares the Standard “no charge” license at `https://raw.githubusercontent.com/greensock/GSAP/master/package.json`.
- Motion: MIT license read at `https://raw.githubusercontent.com/motiondivision/motion/main/LICENSE.md`.
- Rive Rust: MIT license read at `https://raw.githubusercontent.com/rive-app/rive-rs/main/LICENSE`.
- Theatre.js: Apache 2.0 license read at `https://raw.githubusercontent.com/theatre-js/theatre/main/LICENSE`.
- Lottie player repository metadata reported MIT for `LottieFiles/lottie-player`; the guessed `lottie-web` repository path did not resolve. No player code was inspected.
- Anime.js could not be resolved from the attempted repository names; its license remains unverified here.

These checks verify selected license evidence only. They do not establish bundle size, framework compatibility, or permission to copy component source. React-oriented resources remain excluded regardless of license.

## Decision rules

- **Native**: implement directly with HTML, CSS, SVG, Canvas 2D, Web Animations API, IntersectionObserver, and the existing WebGL engine. This adds no package bytes.
- **Adapt concept**: study only the interaction or visual idea. Write original semantic HTML/CSS/JavaScript; do not copy source or assets without provenance and license review.
- **Compatible library**: not recommended for this redesign. A future exception would require explicit authorization, official license inspection, a production build measurement, and lifecycle/accessibility review.
- **Exclude**: incompatible with the approved architecture, budget, offline/self-contained requirement, or unverified provenance.

Native HTML/CSS/JavaScript is sufficient because RepairIQ needs semantic controls, a searchable catalogue, a small set of device illustrations, a phone hero, and a procedural exploded view. It does not need a general scene graph, complex physics, a video editor, a charting dataset, or a component framework. Native controls also preserve keyboard behavior, focus management, accessible names, browser history, and nonvisual equivalents more directly than decorative third-party components.

## Rendering and 3D resources

| Resource | Purpose | License evidence | Compatibility and performance assessment | Decision and reason |
|---|---|---|---|---|
| Three.js | General WebGL scene graph, loaders, cameras, controls, postprocessing | MIT license directly read | Vanilla JavaScript capable, but the historical estimate was about 339 KB for a module file and 742 KB for a bundle. That alone exceeds the 153,600-byte gate. Heavy abstractions are unnecessary for six procedural plates. | **Exclude as a dependency.** Native WebGL is sufficient. Do not add or vendor it. No fresh size measurement was made. |
| React Three Fiber | Declarative Three.js scenes inside React | License not needed for exclusion | Requires React and Three.js. It introduces a framework and substantially more runtime code than the current scene needs. | **Exclude.** Violates the vanilla-JavaScript and no-new-framework constraints. Use the existing renderer instead. |
| Babylon.js | Full 3D engine, physics, materials, loaders, advanced rendering | GitHub API reported Apache-2.0; exact license file not read | A general engine is much broader than the approved procedural smartphone scene and would create a large raw bundle risk. No fresh size was measured. | **Exclude.** Native WebGL covers the required depth without a general engine. |
| OGL | Small abstraction over WebGL | `package.json` declares Unlicense | Vanilla compatible in principle. Historical estimate was about 131 KB raw, already near or above available headroom before application code. | **Exclude.** The existing micro renderer avoids the dependency and its lifecycle abstraction. Native WebGL is sufficient. |
| PixiJS | High-performance 2D rendering, sprites, filters, WebGL/Canvas paths | MIT license directly read | Capable of rendering the requested visual effects, but the repair scene needs simple geometry rather than a sprite/filter pipeline. Weight and rendering complexity are unjustified. | **Exclude.** Use the existing WebGL scene or Canvas 2D for particles. No chart, sprite atlas, or complex 2D scene exists. |
| p5.js | Creative coding, Canvas 2D and WebGL drawing conveniences | LGPL-2.1 license directly read | Browser-oriented and usable in vanilla JavaScript, but it adds a general creative-coding API around effects the project can draw directly. No fresh size measured. | **Exclude as a dependency.** Native Canvas 2D is sufficient for small particle or texture effects; native WebGL remains the approved 3D path. |
| Spline | Visual 3D design, exported scenes, editor/cloud workflow | Service terms not inspected | A hosted editor or remote scene asset conflicts with local original assets, zero paid services, and remote-runtime restrictions. Runtime export size was not measured. | **Exclude.** Do not use its editor, hosted runtime, or exported remote assets. Model the simple phone procedurally. |
| ECharts | Data visualization and charts | License not inspected | Vanilla JavaScript charting is compatible technically, but RepairIQ has catalogue counts rather than analytical dashboards. A full chart package is unnecessary. | **Exclude.** Use semantic text, compact specification rows, and original SVG bars if a visual quantity is ever needed. |

## Animation and motion resources

| Resource | Purpose | License evidence | Compatibility and performance assessment | Decision and reason |
|---|---|---|---|---|
| GSAP | Timelines, easing, scroll-triggered animation | Standard “no charge” license declared in `package.json` | Vanilla JavaScript compatible, but historical core plus ScrollTrigger estimate was about 116 KB raw. Native CSS transitions, WAAPI, IntersectionObserver, and the existing rAF controller cover the required motion. | **Exclude.** Native motion APIs are sufficient and avoid the raw-size risk. Do not copy GSAP source. |
| Anime.js | Lightweight JavaScript animation API | Unverified after attempted repository lookups | Vanilla compatible in principle. The project needs only short CSS transitions and a small existing render loop, not a separate animation engine. No fresh size measured. | **Exclude.** Native CSS/WAAPI and existing rAF are sufficient; avoid another dependency. |
| Motion / Framer Motion | Declarative animation, including React-oriented APIs | MIT license directly read for Motion | Framer Motion is React-specific. The standalone Motion package has a vanilla entry, but historical all-in sizing was about 205 KB raw. Native CSS/WAAPI covers this interface. | **Exclude.** No React, no package, and no measured need. Use native motion with reduced-motion fallbacks. |
| Lottie | Lottie JSON playback for vector animations | MIT reported for `LottieFiles/lottie-player`; exact player code not inspected | Could play exported animations, but there are no approved Lottie assets. A player plus JSON would add bytes and introduce asset provenance requirements. | **Exclude.** Use original inline SVG and native animation for the six existing guide illustrations. |
| Rive | Interactive vector/animation runtime and editor assets | MIT license read for `rive-rs` | Requires an external authored asset and runtime. This conflicts with the local original-asset approach and adds complexity without a need. | **Exclude.** No Rive file or runtime is permitted; use original SVG/WebGL. |
| Theatre.js | Timeline-based animation authoring and playback | Apache 2.0 license directly read | Historical estimate was about 100 KB raw for `@theatre/core`, before tooling or application code. Native motion is simpler. | **Exclude.** Too heavy and over-scoped for short UI transitions and one procedural scene. |

## Component and authoring resources

These resources are primarily component collections, copy/paste distributions, editor workflows, or React/Tailwind-oriented systems. Their presence in a gallery does not establish a license for copying a specific component. The 21st.dev skill was directly inspected and explicitly documents a React/shadcn component catalog; other gallery source and licenses were not comprehensively inspected. Historical component notes in `docs/design-research/milestone-4/component-selection.md` remain idea references only.

| Resource | Purpose | License evidence | Compatibility and performance assessment | Decision and reason |
|---|---|---|---|---|
| React Bits | React component collection | License not re-read | React-oriented source is incompatible with the approved vanilla architecture. Copying selected source would also require per-component provenance and license review. | **Exclude.** Build original semantic controls; do not import or adapt React source. |
| Magic UI | Motion-oriented UI component collection | License not re-read; historical notes describe React/shadcn ecosystem patterns | Techniques such as tilt, magnetic pull, and suggestion stagger can be implemented natively. The distributed components are not accepted as source. | **Adapt concept only.** Implement original HTML/CSS/JS with accessible state and reduced-motion behavior. Do not copy components. |
| shadcn/ui | Distributable React/Tailwind component patterns | License not re-read | Requires React and Tailwind integration; conflicts with no frameworks and the existing plain CSS architecture. | **Exclude.** Use native elements, existing CSS, and original focus/dialog/combobox behavior. |
| 21st.dev | Component and animation gallery/marketplace | Apache 2.0 license and skill instructions directly read | The skill documents a React/shadcn catalog and hosted tools. Gallery code may be framework-specific and has unclear redistribution terms for individual components. No runtime service is allowed. | **Exclude as a source of code or runtime.** Use the reference-first workflow only and build original vanilla HTML/CSS/JS. |
| Ace Eternity UI | UI component collection | License not re-read | Framework integration and component provenance are unverified; no compatible need exists. | **Exclude.** Use native controls and original CSS. |
| SmoothUI | Motion/UI component collection | License not re-read | Interaction ideas can be recreated, but distributed source is not license-cleared or framework-independent. | **Adapt concept only.** Original CSS/WAAPI interactions; no copied source or assets. |
| Liquid Glass references | Translucent, blurred glass visual treatment | Reference terms and asset licenses not re-read | CSS `backdrop-filter` can create a restrained overlay effect without a package. It is not appropriate for general cards or safety content and needs contrast/fallback checks. | **Adapt concept only.** Use sparingly on overlays if needed, with an opaque fallback. Avoid copying branded assets or adopting pervasive glassmorphism. |
| Shader Gradient | GLSL gradient backgrounds and shader effects | License not re-read | A shader effect could be written directly, but animated rainbow/mesh gradients are not required by Industrial Editorial and can hurt readability and performance. | **Adapt concept only if needed.** Prefer a static CSS radial field. Exclude animated shader gradients from the minimal stack. |
| Liquid Logo | Animated liquid logo treatment | License not re-read | Decorative branding animation adds rendering cost and does not communicate repair status. | **Exclude.** Keep the existing text/SVG brand treatment static and accessible. |
| Hike | UI/motion resource; exact offering not established | License and source not inspected | The specific resource could not be verified. No compatible use can be inferred from the name alone. | **Exclude pending identification and direct source/license inspection.** |
| Motion Primitive | Motion component/pattern resource; exact offering not established | License and source not inspected | No verified vanilla-compatible source was available. Native primitives already provide the required behavior. | **Exclude pending identification and source/license inspection.** |
| Coconut UI | UI component resource; exact offering not established | License and source not inspected | No verified vanilla-compatible source was available. | **Exclude pending identification and source/license inspection.** |
| Watermelon UI | UI component resource; exact offering not established | License and source not inspected | No verified vanilla-compatible source was available. | **Exclude pending identification and source/license inspection.** |

For Magic UI, SmoothUI, 21st.dev, and similar galleries, “adapt concept” means studying an interaction category only. It does not authorize copying component code, prompts, SVGs, images, fonts, or other assets. Any future direct reuse requires the exact source revision, license, framework dependencies, accessibility behavior, and final bundle measurement.

## Recommended minimal technology stack

| Layer | Approved technology | Implementation boundary |
|---|---|---|
| Build | Existing Vite 7 development dependency | Keep `vite build` and `scripts/inline-build.mjs`; add no package. |
| Application | Vanilla JavaScript ES modules | Preserve router, guide, search, data, and existing module contracts. |
| UI and layout | Semantic HTML and CSS custom properties | Use native buttons, links, dialog/details, lists, forms, and visible focus. System fonts remain unchanged. |
| Illustrations | Original inline SVG | Preserve accessible names, captions, guide data, and static no-JS content. |
| 3D | Existing dependency-free WebGL in `gl-core.js` and `scene.js` | Use procedural geometry, one shared context/loop, capped DPR, explicit disposal, context restoration, and static fallback. |
| 2D effects | Canvas 2D only when a small original effect needs it | Cap DPR, gate offscreen/hidden work, and stop animation when settled or reduced. |
| Motion | CSS transitions/keyframes, WAAPI where useful, IntersectionObserver, existing rAF | Animate transform/opacity, honor reduced motion, and never delay focus or safety content. |
| Verification | Existing Python CDP journey harness and browser emulation | Add lifecycle/fallback assertions later; do not claim physical Android, TalkBack, NVDA, Lighthouse, or axe-core coverage. |

## Implementation handoff

1. Keep the existing WebGL engine. Do not replace it with Three.js, OGL, Babylon.js, React Three Fiber, or another renderer.
2. In `scene.js` and `motion.js`, use one context and one animation owner. Dispose observers, listeners, animation frames, GPU resources, and contexts on route teardown. Rebuild all GPU resources after context restoration.
3. Mark context creation or initialization failure explicitly so the static SVG/DOM fallback replaces the canvas rather than remaining underneath it.
4. Render one static final pose under reduced motion. Keep labels and safety text as real DOM content, not canvas-only information.
5. Use CSS transitions and the existing motion controller for controls, reveals, and guide transitions. Avoid continuous decorative loops and scroll-jacking.
6. Keep component styling original. Native semantics provide the accessibility behavior that copied gallery components cannot guarantee.
7. Run `npm run build` after implementation and record the exact byte count. Preserve at least a measured safety margin below 153,600 bytes; do not spend the full 23,964-byte baseline headroom on decoration.

## Validation and non-validation

- Direct public-source checks updated selected license evidence on 2026-12-22.
- No application source or package file was changed by the research agents. The orchestrator installed five relevant missing skill repositories separately, including the corrected Taste repository; RepairIQ application dependencies were not changed.
- No build, browser journey, visual test, Lighthouse run, axe-core run, physical Android test, TalkBack test, or NVDA test was run in these documentation phases.
- Selected official license evidence was fetched. Other resources remain explicitly marked unverified rather than treated as cleared.
- No dependency or remote resource is recommended by this report.

## Sources

Local evidence inspected:

- `C:/Users/Nagendra/Desktop/RepairIQ/docs/redesign/baseline-report.md`
- `C:/Users/Nagendra/Desktop/RepairIQ/docs/redesign/research/skill-audit.md`
- `C:/Users/Nagendra/Desktop/RepairIQ/docs/maestro/plans/2026-12-21-repairiq-premium-redesign-design.md`
- `C:/Users/Nagendra/Desktop/RepairIQ/docs/maestro/plans/2026-12-21-repairiq-premium-redesign-impl-plan.md`
- `C:/Users/Nagendra/Desktop/RepairIQ/package.json`
- `C:/Users/Nagendra/Desktop/RepairIQ/scripts/inline-build.mjs`
- `C:/Users/Nagendra/Desktop/RepairIQ/src/lib/gl-core.js`
- `C:/Users/Nagendra/Desktop/RepairIQ/src/lib/scene.js`
- `C:/Users/Nagendra/Desktop/RepairIQ/docs/design-research/library-evaluation.md`
- `C:/Users/Nagendra/Desktop/RepairIQ/docs/design-research/github-references.md`
- `C:/Users/Nagendra/Desktop/RepairIQ/docs/design-research/animation-techniques.md`
- `C:/Users/Nagendra/Desktop/RepairIQ/docs/design-research/3d-experience-research.md`
- `C:/Users/Nagendra/Desktop/RepairIQ/docs/design-research/milestone-4/technical-decisions.md`
- `C:/Users/Nagendra/Desktop/RepairIQ/docs/design-research/milestone-4/component-selection.md`
- `C:/Users/Nagendra/Desktop/RepairIQ/docs/design-research/milestone-4/motion-analysis.md`
- `C:/Users/Nagendra/Desktop/RepairIQ/docs/design-research/milestone-4/references.md`
- `C:/Users/Nagendra/Desktop/RepairIQ/docs/design-research/website-references.md`

Historical upstream references recorded in those documents:

- Three.js: https://github.com/mrdoob/three.js
- OGL: https://github.com/oframe/ogl
- GSAP: https://github.com/greensock/GSAP
- Theatre.js: https://github.com/theatre-js/theatre
- Magic UI: https://github.com/magiciui/magicui (name as recorded in project research; not freshly verified)
- shadcn/ui: https://ui.shadcn.com
- Spline: https://spline.design
- ECharts: https://echarts.apache.org

These URLs are reference leads, not claims of successful access in this session.
