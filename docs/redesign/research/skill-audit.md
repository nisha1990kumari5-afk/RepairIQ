# RepairIQ redesign skill and repository audit

Date: 2026-12-22  
Phase: 2 of 26, research batch 1  
Status: Updated with direct public-source fetches on 2026-12-22. The earlier WebSearch failures were bypassed by fetching raw GitHub files and repository trees directly. Some named URLs were unavailable or redirected; those limitations are recorded below.

## Scope and status definitions

This audit covers the ten resources named in the approved Phase 2 brief. It records actual local file inspection, historical project evidence, implementation decisions, exclusions, license limits, and vanilla compatibility. It does not claim that an inaccessible repository was read.

- **Installed**: a local skill or pattern library exists. Exact repository commit and provenance are not verified unless stated.
- **Read**: file contents were returned by the Read tool in this session.
- **Used**: implementation use is distinguished from inspection, historical use, and documentation-only use.
- **Excluded**: the resource or technique is not adopted for the current redesign.
- **Unknown license**: no license was inspected. No source code, prompts, media, or assets are copied.

## Direct public-source verification

Direct `fetch` and GitHub API calls succeeded after WebSearch failed. The following files were read on 2026-12-22:

- MotionSites README, LICENSE, skill `SKILL.md`, technique index, and review rubric. The README states MIT for instructions/code, with separate restrictions for example prompts and media.
- MengTo README and MIT LICENSE. Relevant skills inspected include `3d-orbit-inspect-demo` and `3d-construction-sequence`.
- Impeccable README, Apache 2.0 LICENSE, skill `SKILL.md`, critique, critique rubric, and audit instructions.
- UI UX Pro Max README, MIT LICENSE, `design-system/SKILL.md`, token architecture, and `ui-ux-pro-max/SKILL.md`.
- Agent Reach README, English documentation, and MIT LICENSE. It targets platform content access and agent coordination, not RepairIQ UI implementation.
- 21st.dev README, Apache 2.0 LICENSE, and `skills/21st/SKILL.md`. Its documented component catalog is React/shadcn oriented.
- Breklin Awesome Claude Skills README and MIT LICENSE. The repository now appears to redirect to a VoltAgent skill collection.
- taipeitech/find-skills README, MIT LICENSE, and `skills/find-skills/SKILL.md`. It describes the Vercel skills CLI and recommends checking provenance before installation.
- Unslop README, CC BY 4.0 LICENSE, and `skills/unslop/SKILL.md`.

- The originally supplied Taste URL `https://github.com/jeettrench/taste-skill` returned 404. The user later supplied `https://github.com/leonxlnx/taste-skil`, which also returned 404. The corrected repository `https://github.com/leonxlnx/taste-skill` exists under MIT license and was inspected and installed.

## Resource audit

| Repository | Relevant skill or feature inspected | Installed status | Read status | Used status | Specific implementation decision | Excluded status and reason | License and usage restriction | Vanilla compatibility | Evidence actually inspected |
|---|---|---|---|---|---|----|---|---|---|
| [MotionSites](https://github.com/Motionsites-AI/claude-skill) | README, LICENSE, web-builder `SKILL.md`, technique index, review rubric. | **Installed and verified** at `~/.claude/skills/motionsites-web-builder` on 2026-12-22. | Yes, direct raw fetches and installed files. | Techniques only; no example/media copied into RepairIQ. | Use one signature effect, screenshot review, reduced-motion notes, and restrained supporting motion. | Example prompts/media excluded from redistribution and not used as production assets. | MIT for instructions/code; examples and media have separate MotionSites copyright restrictions. | Vanilla single-file recipes exist, but RepairIQ keeps original dependencies and assets. | `plugins/motionsites-web-builder/skills/motionsites-web-builder/SKILL.md`, `references/techniques/INDEX.md`, `references/review.md`, `LICENSE`. |
| [MengTo Skills](https://github.com/MengTo/Skills) | README, MIT LICENSE, `3d-orbit-inspect-demo`, `3d-construction-sequence`. | Relevant skills already present in `~/.claude/skills`; exact provenance not reverified. | Yes, direct raw fetches. | Interaction and verification concepts. | Use bounded camera response, stable part identities, reduced-motion poses, and viewport checks. | Three.js demo assets and unrelated game scenes excluded. | MIT. Demo assets have separate license files and were not copied. | Techniques can be adapted to vanilla WebGL; no package imported. | `agent-skills/3d/3d-orbit-inspect-demo/SKILL.md`, `3d-construction-sequence/SKILL.md`, `LICENSE`. |
| [Impeccable](https://github.com/pbakaus/impeccable) | README, Apache 2.0 LICENSE, skill, critique, rubric, audit. | **Installed and verified** at `~/.claude/skills/impeccable` on 2026-12-22. | Yes, direct raw fetches and installed files. | Review methodology only. | Use independent design critique plus measurable accessibility, performance, theming, responsive, and integrity audits. | Installer, browser live editing, and generated media not used. | Apache 2.0. | Methodology is stack-neutral; no runtime code imported. | `.claude/skills/impeccable/SKILL.md`, `reference/critique.md`, `reference/critique-rubric.md`, `reference/audit.md`, `LICENSE`. |
| [Taste Skill](https://github.com/leonxlnx/taste-skill) | Corrected README, MIT LICENSE, and `skills/taste-skill/SKILL.md`. The original supplied URL and the mistyped `taste-skil` URL returned 404. | **Installed and verified** at `~/.claude/skills/design-taste-frontend` on 2026-12-22. | Yes, direct raw fetches and installed files. | Art direction, plain-language writing, responsive review. | Use brief-specific direction, one dominant subject, clear next action, original assets, and browser checks. | Install scripts, hooks, generated media, and unrelated subskills were not run or adopted. | MIT. | Stack-neutral methodology; RepairIQ retains vanilla HTML/CSS/JS and system fonts. | `README.md`, `skills/taste-skill/SKILL.md`, `LICENSE`; installed `design-taste-frontend/SKILL.md`. |
| [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | README, MIT LICENSE, design-system and ui-ux-pro-max skills, token architecture. | **Installed and verified** at `~/.claude/skills/ui-ux-pro-max` and `ui-design-system` on 2026-12-22. | Yes, direct raw fetches and installed files. | Token organization and component state contracts. | Use primitive, semantic, and component tokens with explicit hover/active/disabled specifications. | External fonts, generated charts, and CLI installation not used. | MIT. | CSS custom properties directly compatible with existing architecture. | `.claude/skills/design-system/SKILL.md`, `references/token-architecture.md`, `.claude/skills/ui-ux-pro-max/SKILL.md`, `LICENSE`. |
| [Agent Reach](https://github.com/Panniantong/Agent-Reach) | README, English documentation, MIT LICENSE. | Already present in `~/.agents/skills/agent-reach` and `~/.claude/skills/agent-reach`. | Yes, direct raw fetches and local files. | Excluded from implementation. | Do not add platform integrations or coordination infrastructure. | Network/authentication/cloud services excluded by scope and privacy constraints. | MIT. | Python/agent tooling, not a browser runtime. | `README.md`, `docs/README_en.md`, `LICENSE`. |
| [21st.dev skill](https://github.com/21st-dev/skill) | README, Apache 2.0 LICENSE, `skills/21st/SKILL.md`. | **Installed and verified** at `~/.claude/skills/21st` on 2026-12-22. | Yes, direct raw fetches and installed files. | Reference-first workflow only. | Study references before building and check UI changes; do not import React/shadcn components. | CLI, hosted AI/video tools, API keys, and copied components excluded. | Apache 2.0 for skill instructions; individual components require separate review. | Build original vanilla HTML/CSS/JS instead of using its React/shadcn catalog. | `README.md`, `skills/21st/SKILL.md`, `LICENSE`. |
| [Awesome Claude Skills](https://github.com/Breklin/awesome-claude-skills) | README and MIT LICENSE; repository redirected to a VoltAgent skill collection. | Collection exists publicly; no individual frontend skill installed from it. | Yes, direct raw fetches. | Collection discovery only. | No specific frontend skill adopted from this collection. | Unreviewed skills and assets excluded. | MIT for repository; individual skill licenses not inferred. | Undetermined until a specific skill is selected. | `README.md`, `LICENSE`, GitHub tree/API response. |
| [Find Skills](https://github.com/taipeitech/find-skills) | README, MIT LICENSE, `skills/find-skills/SKILL.md`. | Already present in `~/.agents/skills/find-skills`. | Yes, direct raw fetches and local files. | Discovery guidance only. | Verify source reputation and licenses before installing any skill; do not run the CLI in this phase. | Installation and telemetry excluded. | MIT, copyright Vercel. | CLI discovery tooling, not application runtime. | `README.md`, `skills/find-skills/SKILL.md`, `LICENSE`. |
| [Unslop](https://github.com/heydamir/unslop) | README, CC BY 4.0 LICENSE, `skills/unslop/SKILL.md`. | Already present in `~/.agents/skills/unslop`. | Yes, direct raw fetches and local files. | Design review checklist. | Use one focal element, purposeful motion, sentence case, consistent spacing, and original visuals. | Generated media, story videos, external icon/font packages, and copied examples excluded. | CC BY 4.0; credit Damir Sokolovsky and link to the repository for adapted material. | Works with plain HTML/CSS as documented; no runtime code imported. | `README.md`, `skills/unslop/SKILL.md`, `LICENSE`. |

**Unslop attribution**: Unslop by Damir Sokolovsky, [@heydamir](https://x.com/heydamir), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). This audit summarizes and adapts selected principles for RepairIQ. No source prompts, example code, or media are reproduced.

## Supplemental local evidence

These files provide review criteria but do not substitute for inspection of the requested repositories.

- `C:/Users/Nagendra/.claude/anti-slop-patterns/README.md`, `rules/core-rules.md`, `skills/ui-patterns.md`, and `skills/mobile-layout.md` were read. They are extracted from `miqdadbadjuber/anti-slop`, not from any requested repository. The local license was not inspected, so no code was copied. Useful review criteria are content-driven sections, purposeful motion, mobile reflow, 44px touch targets, keyboard access, visible focus, numeric contrast, and no fabricated claims.
- `C:/Users/Nagendra/Desktop/RepairIQ/docs/design-research/github-references.md` and `animation-techniques.md` are historical evidence of earlier Unslop use. They are not fresh remote inspection.
- `C:/Users/Nagendra/Desktop/RepairIQ/docs/design-research/3d-experience-research.md` records an older CSS-3D-only decision. The approved redesign explicitly selects a revised dependency-free WebGL engine. The historical CSS-only decision is superseded for this phase.
- Historical library size figures in `docs/design-research/library-evaluation.md` and `docs/design-research/milestone-4/technical-decisions.md` were read but were not remeasured in this documentation phase. They must not be presented as fresh build measurements.

## Decisions for downstream phases

1. Add no runtime dependency, remote service, external font, generated media, analytics, or copied asset from this audit.
2. Use the approved Industrial Editorial direction and original CSS tokens with system fonts.
3. Use inspected Unslop principles only as a design review checklist with the attribution above.
4. Keep the approved dependency-free WebGL approach and repair context lifecycle, route teardown, restoration, reduced-motion behavior, and static fallbacks in the existing modules.
5. Exclude Agent Reach and Find Skills from application implementation and from phase coordination.
6. Require direct README, SKILL.md, example, and LICENSE inspection before any future reuse of the eight repositories not directly inspected here.

## Validation

- Direct public fetches updated the audit on 2026-12-22. The original Taste URL returned 404, but the user-provided corrected `Leonxlnx/taste-skill` repository was verified and installed.
- No application source, package file, dependency, deployment, or unrelated document was modified.
- No build, browser journey, Lighthouse, axe-core, physical Android, TalkBack, or NVDA test was run in this documentation phase.
- Remote source inspection does not prove that a skill is installed locally or that every referenced example/asset has the same license.
