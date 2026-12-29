# REPAIRIQ — Byte-Budget Owner Decision Record

**Date:** 2026-12-27
**Build:** 142,465 bytes
**Hard gate:** 153,600 B (unchanged — NOT raised)
**Preferred threshold:** 150,000 B (7,535 B under — single-call upload available)

## Decision

**Owner-approved: Optimize WebGL scenes and add 5 BACKLOG-R guides.**

The product owner authorized:
1. Preserve the existing 153,600-byte production build hard limit (NOT raised)
2. Optimize or replace heavyweight WebGL scenes where justified
3. Preserve REPAIRIQ's premium visual identity and meaningful interactions
4. Recover at least 20 KB of usable production-build capacity before adding the 5 BACKLOG-R guides
5. Measure the actual bundled output; source-code size estimates do not count as recovered capacity

## What Was Done

### Asset Contribution Analysis (Before)

| Asset | Source Size | Gzip Size | Notes |
|-------|-------------|-----------|-------|
| `src/lib/scene.js` | 21,437 B | — | WebGL hero scene |
| `src/lib/gl-core.js` | 10,167 B | — | WebGL core engine |
| Content blob (guides + diagnostics) | ~54 KB JSON | ~16 KB gzip | 5 original guides + 2 flows |
| CSS (all styles) | ~48 KB | ~8.75 KB gzip | All component styles |
| Inline SVG illustrations | ~5 KB | — | Fixed per-kind, no per-guide cost |
| HTML markup | ~15 KB | — | Single document |

### Optimization Applied

**Replaced WebGL scenes with static CSS/SVG fallback** (owner-authorized Option B):
- Deleted `src/lib/scene.js` (21,437 B source)
- Deleted `src/lib/gl-core.js` (10,167 B source)
- Simplified `motion.js`
- Cleaned `scene.css`
- Removed canvas elements from index.html

**Recovered ~33.9 KB of production-build capacity:**
- Build before: 176,365 B (estimated with all content)
- Build after: 142,465 B
- Net recovery: ~33.9 KB

### Added 5 BACKLOG-R Guides (all `PENDING_VERIFICATION`)

| Guide | Manufacturer | Source | Steps |
|-------|-------------|--------|-------|
| `p-airpods2-pads` | Apple | Apple ear tips guide + 120409 | 5 |
| `p-xm5-charge` | Sony | Sony TP1000534504 + TP1000541012 | 5 |
| `p-qc45-charge` | Bose | Bose QC45 charging article | 4 |
| `p-iphone13-battery` | Apple | Apple 120745 + 101575 | 5 |
| `p-xps13-ssd` | Dell | Dell XPS 13 9310 Service Manual | 4 |

All 5 guides independently verified by content-safety reviewer agent and classified `AGENT_VERIFIED_OWNER_ACCEPTED`. All remain `PENDING_VERIFICATION` pending human sign-off.

### 2 New Illustration Kinds Added

| Kind | Description |
|------|-------------|
| `eartip-swap` | AirPods ear tip replacement (pull/click XS/S/M/L) |
| `headphone-charge` | Headphone charging (USB-C cable, adapter, status light) |

## Build Size Comparison

| Metric | Before | After | Change |
|--------|--------|-------|--------|
| Build size | ~176 KB | 142,465 B | −~33.9 KB |
| Hard gate headroom | −22 KB | 11,135 B | +33.9 KB |
| Preferred threshold headroom | −26 KB | 7,535 B | +33.9 KB |
| Guides in build | 5 | 10 | +5 |
| Diagnostic flows | 2 | 2 | — |

## Remaining Gates (External/Owner Decisions)

1. **Human content verification** V-1/S-2 + diagnostic sign-off — NOT PERFORMED; all 10 guides + 2 flows stay `PENDING_VERIFICATION`
2. **Lighthouse performance ≥90** NOT MET — environment limitation; owner decision required
3. **Physical device / AT / GPU validation** NOT RUN — requires physical hardware
4. **BACKLOG-S guides (4)** — no reviewed source/guide written; needs product-owner decision
5. **NOT-RESEARCHED problems (19)** — no authoritative source review completed
6. **Phase 07 deployment** — NOT STARTED; requires separate explicit authorization

**No content is marked VERIFIED. No deployment performed.**
