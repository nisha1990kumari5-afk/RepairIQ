# REPAIRIQ Phase 06 — Local Release Candidate (NOT uploaded, NOT deployed)

**Date:** 2026-12-27 (final verification pass)
**Status:** Local package only. No upload, deploy, publish or submission occurred; Phase 07 owns all deployment operations under separate authorization.

## Artifact

- `index.html` — exact copy of the final single-file production build (`dist/index.html`), **142,465 bytes**.
- SHA-256: `6cf6ea2c3e4cb9f74660a6af0c224019fdb718575d98e2e07809275c766a577c` (verified in current build)
- Reproducible from project root with `npm run build`; two consecutive builds produce identical output.
- Validation record: `package-validation.json`; sums: `SHA256SUMS.txt` updated.
- Checks: matches `dist/index.html`, single file in `dist/`, zero local asset references,
  only two external URL strings present (SVG namespace and Apple Support source link),
  no `innerHTML` in artifact, under hard gate.

## Gates

- Project hard gate 153,600 B: **PASS** — 11,135 B headroom (NOT raised).
- Preferred embarko single-call threshold 150,000 B: **PASS** — 7,535 B under; single-call upload available.
- Thresholds unchanged from project rules.

## Source / version identification

- Project `repairiq@0.1.0`; no git repository (not version-controlled; no commit/branch to cite).
- Source manifest with per-file SHA-256: `docs/phase-06/evidence/source-manifest.json`; regenerate with `scripts/phase06-source-manifest.py`.
- Dependencies: `vite@7.3.8` only (devDependency); no runtime dependency, CDN or font.

## Test Summary (final build 142,465 bytes)

| Suite | Result |
|-------|--------|
| `npm run build` | exit 0 — 142,465 B single file |
| Phase 02 unit | 12/12 PASS |
| Phase 03 unit | 24/24 PASS |
| Content library unit | 8/8 PASS |
| Content library journey | 59/59 PASS |
| Phase 02 journey | 89/0 PASS |
| Phase 03 journey | 87 PASS / 0 FAIL |
| CDP journey | 88 PASS / 0 FAIL |
| CDP evidence | 12 PASS / 0 FAIL |
| Software GL readback | 4 PASS / 0 FAIL (`orientation: UNPROVEN`) |
| Phase 05 journey | 44 PASS / 0 FAIL |
| Standalone axe-core 4.10.2 | 0 violations across 27 route/theme states |
| Lighthouse 13.9.1 | a11y/BP/SEO 100 on tested routes; performance mobile 59–72, desktop 68–84 (target ≥90 NOT met) |

## Content Verification Status

- **10 guides** and **2 diagnostic flows** all marked `PENDING_VERIFICATION` — human V-1/S-2 sign-off NOT performed.
- 23 of 33 problems have no guide or flow and show honest unavailable states.
- Do not describe content as verified or as a complete repair library.
- Do not claim AI/Photo Assistance or performance ≥90.

## Known Limitations

- Lighthouse performance ≥90 unmet — environment limitation (bare page scores 81–97 mobile on this machine); owner decision required.
- Physical Android/iOS, real screen readers, real browser zoom, real Windows High Contrast, physical GPU orientation/pixels/FPS NOT RUN.
- Embarko deployment path prepared but not yet exercised end-to-end (Phase 07).
- No analytics, accounts, backend, uploads, AI or paid services exist.

## Multi-Part Upload Verification (Local)

The build (142,465 bytes) is under the 150,000-byte Embarko single-call threshold — single-call `deploy_app` available. Multi-part upload path remains documented as fallback. Local verification of multi-part split (120,100 B + 32,632 B) was performed earlier on a larger build; reconstruction exact match and SHA-256 verified.

See `docs/phase-06/evidence/multi-part-verification.md` for details.

## Deployment Prerequisites (Phase 07)

1. Explicit Phase 07 authorization + owner acceptance of pending content status and performance limitations.
2. Embarko connector added/signed in by the owner, or claimed HTTP/upload-page route.
3. App name chosen (3–63 lowercase letters/digits/dashes) and available.
4. Follow `docs/phase-06/deployment-runbook.md` and verify live behaviour after deploy.