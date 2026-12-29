# REPAIRIQ v5.0 — Revised Asset Budget Decision

**Date:** 2026-12-28  
**Basis:** Verified Embarko platform documentation (`docs/phase-06/evidence/embarko/embarko-docs-check.md`)

## 1. Transport Limit vs Hosting Limit (Key Distinction)

| Limit Type | Value | Basis |
|---|---|---|
| Single-call `deploy_app` | ≤150 KB total | Embarko connector transport limit |
| Multipart upload | 25 MB / 2,000 files per upload | Embarko connector transport limit |
| Upload session expiry | 60 min after last call | Embarko connector |
| Max open uploads per token | 5 | Embarko connector |
| HTTP route | `POST https://ship.embarko.ai/apps` multipart `.tar.gz` | Embarko connector |
| File format | `.tar.gz` (not `.zip`) | Embarko connector |

**The 150 KB threshold is a transport limit for single-call upload, NOT a hosting or application-size limit.** Embarko multipart upload supports up to 25 MB per upload session with up to 2,000 files. The deployed application size is not explicitly capped in the verified documentation.

## 2. Revised Asset Budget

| Metric | Limit | Basis | Notes |
|---|---|---|---|
| Entry hard gate | 153,600 B | Technical gate (150 × 1024) | Keeps single-call fallback available |
| Entry preferred | N/A | Drop | Multipart handles >150 KB |
| Per-asset gate | 5,000,000 B | Under 25 MB multipart | Allows large GLB models and photos |
| Total dist gate | 15,000,000 B | Under 25 MB multipart | Allows 9 device models + photos |
| Initial load budget | <500 KB | Performance | Entry + critical CSS only |

**Decision:** The entry stays under 153,600 B so single-call `deploy_app` remains available as a fallback. All premium assets (photos, models) are lazy-loaded under `dist/assets/` and deployed via multipart upload if the total exceeds 150,000 B. The initial page load stays lightweight (~200 KB compressed).

## 3. Loading Strategy

```
Initial load: dist/index.html (~153 KB) + critical CSS
Lazy-loaded:  assets/images/*.webp (per device, on demand)
Lazy-loaded:  assets/models/*.js (procedural 3D, per device, on demand)
Route-based:  Only load assets for the current device view
```

## 4. What Changes

1. `scripts/inline-build.mjs` — Keep entry gate at 153,600 B; remove per-asset and total gates that are too restrictive (replace with 5 MB / 15 MB limits)
2. Entry no longer needs to stay under 150,000 B — multipart upload path is primary
3. Device models and photos can be larger (up to ~5 MB per asset, ~15 MB total)
4. All assets lazy-loaded under `dist/assets/`

## 5. What Stays the Same

- Entry `dist/index.html` ≤153,600 B (single-call fallback available)
- No deployment/upload/publish/submission (Phase 07 not authorized)
- All assets lazy-loaded; nothing preloads unnecessarily
- No copyright/licensing violations
- ₹0 budget maintained — all assets from free/openly licensed sources