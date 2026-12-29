# GitHub References (verified via GitHub/fetch, 2026-12-20)

| Repo | URL | Technique | Decision |
|---|---|---|---|
| mrdoob/three.js | https://github.com/mrdoob/three.js | Full WebGL engine (MIT) | Reference only — minified engine alone exceeds the 150KB raw gate (see library-evaluation) |
| greensock/GSAP | https://github.com/greensock/GSAP | ScrollTrigger timelines (free incl. plugins) | Not shipped: ~116KB raw minified added busts gate + Vite-only rule |
| darkroomengineering/lenis | https://github.com/darkroomengineering/lenis | Smooth scroll, MIT, zero deps | Only library that fits size-wise; not adopted (no policy exception requested) |
| oframe/ogl | https://github.com/oframe/ogl | Minimal WebGL, Unlicense | Rejected: raw size busts gate |
| MaximilianKellner/exploded-view-web-package | https://github.com/MaximilianKellner/exploded-view-web-package | Interactive exploded view with labels (MIT) | Pattern studied (slider/scrub + labelled parts); implementation written natively in CSS-3D, no code copied |
| kustcl/threejs-procedural-teardown | https://github.com/kustcl/threejs-procedural-teardown | Procedural exploded view, no external assets (MIT) | Study only (Three-based) |
| Mdx2025/horizonx-drops | https://github.com/Mdx2025/horizonx-drops | HorizonX public drops | Inspiration only. Custom "HorizonX Drops License 1.0" (all rights reserved except grants); React-based. No code/assets copied, nothing purchased |
| DhvanilPatel/swarm-cursors | https://github.com/DhvanilPatel/swarm-cursors | Swarm Rebuild cursor effect | NO LICENSE FILE = all rights reserved. Code NOT copied. Concept reimplemented originally (~90-line canvas in src/lib/motion.js initSwarm) |
| califa.github.io/swarm-site | https://califa.github.io/swarm-site/ | Original swarm choreography | Concept reference only |
| heydamir/unslop | https://github.com/heydamir/unslop | Anti-slop design audit skill (CC BY 4.0) | Installed to ~/.agents/skills/unslop (SKILL.md + LICENSE preserved). Credit: Unslop by Damir Sokolovsky (@heydamir) |
| vercel-labs/find-skills skill | https://github.com/vercel-labs/skills/blob/main/skills/find-skills/SKILL.md | Skills discovery CLI | Already present at ~/.agents/skills/find-skills; vercel-labs/find-skills repo URL itself 404s (skill lives under vercel-labs/skills) |
| GoogleChrome/modern-web-guidance | https://github.com/GoogleChrome/modern-web-guidance | Platform best-practice guides | Searched (scrollytelling, parallax, view transitions) and applied via installed modern-web-guidance skill |
