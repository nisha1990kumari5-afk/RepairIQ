# REPAIRIQ — Final Build Integrity Report

**Date:** 2026-12-27
**Build:** 142,465 bytes
**SHA-256:** `6cf6ea2c3e4cb9f74660a6af0c224019fdb718575d98e2e07809275c766a577c` (deterministic rebuild)
**Hard gate:** 153,600 B (11,135 B headroom — NOT raised)
**Preferred threshold:** 150,000 B (7,535 B under — single-call upload available)

## Build Verification

| Check | Result | Evidence |
|-------|--------|----------|
| `npm run build` exit code | **PASS** | exit 0 |
| Single `dist/index.html` | **PASS** | No `assets/` directory after inline-build |
| Under 153,600 B hard gate | **PASS** | 142,465 B — 11,135 B headroom |
| Under 150,000 B preferred threshold | **PASS** | 7,535 B under |
| Deterministic rebuild | **PASS** | Double rebuild produces identical size |
| All source files <500 lines | **PASS** | Largest file within limit |
| Vite-only dependency | **PASS** | `vite@7.3.8` only |
| No `innerHTML` in artifact | **PASS** | 0 occurrences |
| No local asset references | **PASS** | All CSS/JS inlined |
| External URLs only SVG + Apple | **PASS** | 2 external URL strings |
| Content blob SHA-256 | **PASS** | Verified |

## Test Summary

| Suite | Result |
|-------|--------|
| Phase 02 unit | 12/12 PASS |
| Phase 03 unit | 24/24 PASS |
| Content library unit | 8/8 PASS |
| Content library journey | 59/59 PASS |
| Phase 02 journey | 89/0 PASS |
| Phase 03 journey | 87/0 PASS |
| Phase 05 journey | 44/0 PASS |
| CDP journey | 88/0 PASS |
| CDP evidence | 12/0 PASS |
| GL readback | 4/0 PASS (`orientation: UNPROVEN`) |
| Phase 06 axe-core | 0 violations (11 states, 104 rules) |
| Content axe-core | 0 violations (16 states, 104 rules) |
| SVG contrast (manual) | 0 failures (64 nodes, min 7.31:1, both themes) |

## Content Integrity

| Item | Status |
|------|--------|
| 10 guides present | PASS |
| 2 diagnostic flows present | PASS |
| All guides `PENDING_VERIFICATION` | PASS |
| All flows `PENDING_VERIFICATION` | PASS |
| No `VERIFIED` content | PASS |
| All sources traced | PASS |
| All safety warnings visible | PASS |
| All stop conditions present | PASS |
| All illustrations have kind/caption/alt | PASS |
| No disassembly/battery handling | PASS |
| No fabricated instructions | PASS |

## Multi-Part Upload Verification

The build (142,465 B) is under the 150,000 B preferred threshold, so single-call `deploy_app` is available. Multi-part upload path was previously verified locally on a 152,732 B build: split into 2 parts (120,100 B + 32,632 B), reconstruction exact match, SHA-256 verified. See `docs/phase-06/evidence/multi-part-verification.json`.

## No Phase 07 Activity

- No Embarko connector/tool present
- No upload/deploy/publish/post/submission call made
- No live link claimed
- Phase 07 requires separate explicit authorization
