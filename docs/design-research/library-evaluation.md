# Library Evaluation (measured 2026-12-20)

Gate: single-file `dist/index.html` <= 153,600 raw bytes (scripts/inline-build.mjs).
Baseline before redesign: 63,794 bytes. Sizes via Bundlephobia/jsDelivr API (fetched).

| Library | Minified raw | Gzip | License | Vanilla JS | Verdict |
|---|---|---|---|---|---|
| Three.js | ~742KB bundle / 339KB module file | 186KB | MIT | Yes | REJECT — alone busts gate |
| GSAP core + ScrollTrigger | ~116KB added | ~44KB | GreenSock Standard (free incl. plugins) | Yes | REJECT — raw total ~180KB > gate; also Vite-only rule |
| Lenis | ~16-25KB | ~7KB | MIT | Yes | Fits; NOT adopted (needs policy exception, native scroll is fine) |
| OGL | ~131KB | 34KB | Unlicense | Yes | REJECT — raw busts gate |
| Motion (motion pkg) | ~205KB all-in | 71.7KB | MIT | vanilla entry unmeasured | REJECT — oversized, native CSS covers needs |
| Theatre.js (@theatre/core) | ~100KB | 31.4KB | Apache-2.0 | Yes | REJECT — raw busts gate, tooling overkill |
| PixiJS / Lottie / Rive / Spline | n/a | n/a | varies (Spline = paid/cloud) | mixed | REJECT — external service or runtime weight, ₹0 rule |
| CSS scroll-driven animations | 0KB | 0KB | platform | Yes | ADOPT-PATH (deferred, see animation-techniques) |
| View Transitions API | 0KB | 0KB | platform | Yes | DEFER to Milestone 2 routing |
| Web Animations API | 0KB | 0KB | platform | Yes | Available; CSS transitions suffice today |

HorizonX (https://horizonx.so): public drops inspected via GitHub repo
Mdx2025/horizonx-drops. License is custom "HorizonX Drops License 1.0"
(all rights reserved except stated grants; Elastic Mesh drop is MIT).
React-based. Nothing purchased, subscribed, or copied. Visual ideas
(light rays, cursor trails, distortion) noted as inspiration only.

Final stack: **zero new dependencies.** Vite (build only) + vanilla
HTML/CSS/JS + CSS-3D. Post-redesign output: 71,600 bytes (69.9KB).
