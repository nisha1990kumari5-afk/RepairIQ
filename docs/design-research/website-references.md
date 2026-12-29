# Website References (verified by fetch, 2026-12-20)

Method: direct fetch of each URL. `websearch` returned HTTP 402 (quota), so no
search-tool claims are made. 403/429 = bot-blocked, not dead.

| Reference | URL | Effective technique | REPAIRIQ application (original) |
|---|---|---|---|
| Awwwards 3D collection | https://www.awwwards.com/websites/3d/ | Curated WebGL/3D award sites | Browse-only source; copy nothing |
| No Mercy Michel (Awwwards SOTD) | https://www.awwwards.com/sites/no-mercy-michel | Playful scroll-linked WebGL product scene | Pinned-feel hero: CSS-3D slabs rotate slightly on scroll/pointer, no WebGL cost |
| ARTIS: Milky Way to Microbe | https://www.awwwards.com/sites/artis-from-the-milky-way-to-a-microbe | Continuous scroll-zoom scale narrative | Repair story zoom: device -> opened -> component, one stage, text steps beside |
| Bruno Simon portfolio | https://bruno-simon.com/ | Pointer-driven camera parallax | Existing pointer tilt on hero layers only; do not port the 3D world |
| Apple AirPods Pro page | https://www.apple.com/airpods-pro/ | Pinned scroll product storytelling, exploded components, callouts | Exploded phone section: stacked DOM layers, HTML labels (accessible), scroll-scrubbed |
| Codrops scroll demos | https://tympanus.net/codrops/ | GSAP/Three tutorials with source | Study technique; reimplement in vanilla CSS/IO |
| Three.js CSS3D periodic table | https://threejs.org/examples/css3d_periodictable.html | DOM elements in 3D space via CSS3DRenderer | Key pattern: DOM layers with translateZ = exploded view at ~0KB |
| GSAP demos | https://demos.gsap.com/ | ScrollTrigger pinned timelines | Study sequencing; shipped version uses JS scrub + CSS (see library-evaluation) |
| Lenis | https://lenis.dev/ | Native-scroll smoothing | Not adopted (policy); existing native scroll retained |
| Godly | https://godly.website/ | Curated interface/motion gallery | Browse source for micro-interactions |
| SiteInspire | https://www.siteinspire.com/ | Curated design gallery (429 on fetch) | Browse source only |
| Modern Web Guidance | https://github.com/GoogleChrome/modern-web-guidance | Platform scroll-driven animation / view-transition guides | Applied: compositor motion, reduced-motion, IO fallback patterns |

Screenshots of REPAIRIQ before/after: `docs/maestro/evidence/` (`desktop-1440.png`
is the pre-redesign baseline; `redesign-*.png` are post-redesign).
