# Requirement Closure Matrix — Premium Redesign Completion (2026-12-29)

Classes: **FI** fully implemented+verified · **IU** implemented, unverified · **PI** partial · **M** missing · **B** blocked · **EV** external verification required

| # | Original requirement | Class | Evidence |
|---|---|---|---|
| 1 | Baseline audit + before screenshots | FI | baseline-audit.md; screenshots/before |
| 2 | Capability inventory (skills/MCP/agents) | FI | baseline-audit.md inventory; 21st timeout + Blood Browser absent honestly recorded (§2 retry: 21st CLI still unreachable in this env — B for that tool only) |
| 3 | Reference research matrix (42 refs) | PI | 6-class matrix in baseline-audit.md; full per-site teardown of all 42 not performed — techniques adopted from reactbits/three/gsap-lenis evaluation |
| 4 | Three creative directions + scoring | FI | A 8.9 / B 7.9 / C 6.6 in baseline-audit.md |
| 5 | Design system (colour/type/tokens) | FI | tokens.css + Design.md; contrast calculated ≥4.5:1 primary pairings |
| 6 | Signature hero, search immediately usable | FI | index.html hero search works without WebGL; screenshots final/home-1440.png (CSS-3D device + leader-line chips, settled state, WebGL on and off identical subject) |
| 7 | Interactive 3D hero (Three.js exploded/rotate) | PI | Home world gate **disabled by design decision** (motion.js): 3 screenshot iterations showed canvas washout/misalignment vs CSS plate; settled hero = CSS-3D device. Exploded-view 3D on device pages unchanged and interactive. Re-enable needs camera/material rework (see final verdict) |
| 8 | Scroll storytelling stages 1–5 | PI | Camera keys t=0→1 across home sections (introduce→spread→rotate→settle), native scroll, no hijack/pinning; stage-3 problem highlighting is via sections, not in-canvas annotation |
| 9 | React Bits techniques adapted to vanilla | PI | Spotlight-edge card accent + magnetic buttons (pre-existing) + ripple; SplitText-style word spans pre-existing in hero. Tilt/Magnet-card etc. not adopted (cost/benefit) |
| 10 | Motion system, reduced-motion, 60fps intent | FI | motion.css reduce override; scene.css scroll timelines; world pauses offscreen (heroIO + visibility) |
| 11 | Full route/component redesign | PI | CSS pass on hero/cards/footer/tokens/nav states; guide/diagnostic layouts inherited (already strong, verified by tests) — not rebuilt |
| 12 | Mobile-first 320–1920 | IU | Screenshots 320/390/768/1440/1920 + Playwright iPhone13/Pixel7/iPad/Desktop all pass; 360/375/412/430 via emulation projects only |
| 13 | 5 MB budget + gates updated | FI | inline-build gates entry 5,000,000 / asset 5,000,000 / total 15,000,000 (see size inventory below) |
| 14 | Grey WebGL slab resolved | FI | Root causes: fixed canvas meshes projected below hero (clipped via clipToHero + heroIO visibility) AND CSS minifier destroying `[attr] descendant` selectors (fixed in inline-build minifyCss). Final screenshots: no slab at 1440/1920/768, scrolled states clean. Physical-GPU recheck = EV |
| 15 | Accessibility WCAG 2.2 AA | IU/EV | axe 0 violations (v5: 5 states, content: 16 states); Lighthouse a11y 100; token contrast calculated. Screen readers/real zoom/High Contrast NOT RUN (EV) |
| 16 | Lighthouse ≥90 all | PI | Measured: desktop perf 60/67, a11y/BP/SEO 100; mobile perf 66, a11y 100; LCP 0.4–0.7s desktop / 1.7s mobile; CLS 0. ≥90 unmet under throttling (TBT-bound); owner exception on record |
| 17 | Regression/journey tests | FI | Units 12+28+8; Playwright mobile 70 passed across 4 projects; world3d 11 passed/9 skipped; guide steps 4/6/7 screenshot-verified + Finish navigation verified |
| 18 | Docs + council verdict | FI | This matrix, implementation-log (updated), council-verdict-2026-12-29.md (superseded scores after fix cycle — see final verdict) |
| 19 | No Phase 07/deploy/React migration | FI | No deploy calls; architecture unchanged (vanilla+Vite+Three lazy) |

## Production size inventory (final build)
| Artifact | Raw | Gzip | Notes |
|---|---:|---:|---|
| dist/index.html (entry: markup+critical/deferred CSS+JS+content blob) | 156,968 B | 55,869 B | ≤5,000,000 gate; margin 4,843,032 B |
| assets/three-*.js | 597,477 B | 149,585 B | lazy (exploded-view), per-asset ≤5 MB |
| assets/exploded-view-*.js | 25,255 B | 6,657 B | lazy |
| assets/*.webp ×5 | ~159,400 B total | (already compressed) | externalized this session (were base64 in entry: entry 367,801→155,618 B) |
| **dist total** | **927,122 B** | **368,918 B** | ≤15,000,000 gate (world3d chunk dropped after gate disable) |
Initial transfer ≈56 KB gzip entry; lazy ≈158 KB gzip three+world on intent. Entry >150,000 B raw → Embarko multipart path (verified earlier).

## Defects fixed this cycle (beyond previous session)
1. **CSS minifier descendant-combinator bug** (`scripts/inline-build.mjs`): spaces around `[`/`]` stripped → `html[data-world="ready"] .hero-stage .device` became compound selector, never matched in prod. Pre-existing; silently disabled all `[attr] descendant` rules. Fixed by removing brackets from strip set.
2. **Grey slab root cause**: world canvas device (5.4-unit frame mesh) projected below hero bottom onto transparent Browse section. Fixed: `clipToHero()` clip-path on #world-layer (resize + scroll-progress) + visibility hide when hero off-screen + root.x offset behind stage.
3. **World layer opacity**: keyframe fill unreliable (headless computed 0) → CSS transition on `.is-live` opacity .85.
4. **Image externalization**: `assetsInlineLimit: 0` + inliner keep/rewrite for `.webp` (`new URL("./assets/...")`) → entry −212 KB, desktop LCP 3.7s→0.4–0.7s.
5. **Photo-less card plate**: drafting-grid background on `.device-card:not(.has-photo)`.
6. **Hero settled subject**: CSS-3D device always visible (canvas handoff rule removed — canvas materials wash pale under RoomEnvironment; CSS plate is stronger and identical with WebGL on/off).

## Remaining external verification (EV)
Physical GPU pixels/FPS; physical Android/iOS; TalkBack/NVDA/VoiceOver; real 200%/400% zoom; real Windows High Contrast; rendered contrast measurement (axe color-contrast incomplete/manual); human guide verification (`PENDING_VERIFICATION` unchanged).
