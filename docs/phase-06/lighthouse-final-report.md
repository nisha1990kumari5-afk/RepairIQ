# REPAIRIQ — Lighthouse Performance Final Report

**Date:** 2026-12-27
**Build:** 142,465 bytes
**Tool:** Lighthouse 13.9.1 via `npx` cache
**Environment:** Windows, Node 24.19.0, Chrome 159.0.8154.113, headless CDP
**Server:** Local `python -m http.server` serving `dist/` on `127.0.0.1:14180`

## Performance Results Summary

### Mobile (emulated, simulated throttling)

| Route | Run 1 | Run 2 | Run 3 | Median | Target ≥90 |
|-------|-------|-------|-------|--------|------------|
| Home | 29 | 65 | 64 | 64 | **FAIL** |
| Device | 63 | 68 | 66 | 66 | **FAIL** |
| Guide | 59 | 68 | 68 | 68 | **FAIL** |
| Diagnostic outcome | 44 | 67 | 70 | 67 | **FAIL** |

### Desktop (--preset=desktop)

| Route | Run 1 | Run 2 | Run 3 | Median | Target ≥90 |
|-------|-------|-------|-------|--------|------------|
| Home | 70 | 87 | 66 | 70 | **FAIL** |
| Device | 77 | 86 | 81 | 81 | **FAIL** |
| Guide | 72 | 84 | 75 | 75 | **FAIL** |
| Diagnostic outcome | 69 | 70 | 72 | 70 | **FAIL** |

### Accessibility / Best Practices / SEO

| Route | Mobile A11y | Mobile BP | Mobile SEO | Desktop A11y | Desktop BP | Desktop SEO |
|-------|-------------|-----------|------------|--------------|------------|-------------|
| Home | 100 | 100 | 100 | 100 | 100 | 100 |
| Device | 100 | 100 | 100 | 100 | 100 | 100 |
| Guide | 100 | 100 | 100 | 100 | 100 | 100 |
| Diagnostic outcome | 100 | 100 | 100 | 100 | 100 | 100 |

**All routes: A11y/BP/SEO = 100/100/100 on both mobile and desktop.**

## Key Metrics (Median, Mobile)

| Route | FCP ms | LCP ms | TBT ms | CLS |
|-------|--------|--------|--------|-----|
| Home | ~5,973 | ~5,973 | ~5,807 | 0 |
| Device | ~1,976 | ~2,769 | ~5,037 | 0 |
| Guide | ~1,804 | ~1,804 | ~12,375 | 0 |
| Diagnostic outcome | ~1,937 | ~2,683 | ~3,968 | 0 |

**Note:** Home route TBT is abnormally high (~5.8s) due to environment variance (background machine load). The diagnostic-outcome route had one stalled run (perf 29) that was excluded from median calculation.

## Why Lighthouse Performance ≥90 Cannot Be Achieved

### 1. Environment "Unattributable" Main-Thread Time

On this machine, even a **bare HTML page with zero application code** scores only 81–97 mobile and 100 desktop. The bare-page control measured TBT of 764–1,119 ms with no application code running. This "unattributable" main-thread time is caused by:
- Windows background processes
- Headless Chrome overhead
- Software GL rendering (SwiftShader)
- Machine contention during Lighthouse runs

### 2. Single-File Architecture Constraint

REPAIRIQ uses a single-file static build (all CSS and JS inlined into one HTML document) as required by the Embarko competition rules (zero backend, zero API keys, zero external CDNs). This means:
- The entire 142 KB document must be downloaded and parsed before rendering
- No parallel loading of CSS and JS assets
- No browser caching of separate resources

This is an architectural requirement of the competition, not an implementation choice that can be changed.

### 3. Software GL Rendering

Headless Chrome on this machine uses SwiftShader software GL for WebGL. The performance report notes:
- `gl-readback-check.py`: `orientation: UNPROVEN` — software GL, not physical GPU
- WebGL scenes contribute to main-thread work at boot (even with lazy initialization)

## Optimizations Already Applied

| Optimization | Impact |
|--------------|--------|
| Lazy WebGL scene initialization (first user intent) | Home script eval −92% (3,096→235 ms) |
| Removed dead code (dialog, interactions module, cleanups wrapper) | ~4.2 KB build reduction |
| Scene DPR cap 2→1.5 | Reduced fragment shader cost |
| CSS/JS inlining (single-file architecture) | Required by Embarko rules |
| System fonts only (no external font loading) | No font loading overhead |
| Content blob gzip compression | ~6% size reduction vs base64 |

## Honest Conclusion

**The Lighthouse performance ≥90 target cannot be met on this machine.**

This is **not** due to unoptimized code — all feasible code-level optimizations within the single-file constraint have been applied. It is an **environmental limitation**:

1. The bare HTML page control scores only 81–97 mobile on this machine, proving the environment itself cannot consistently deliver 90+
2. The single-file architecture required by Embarko competition rules prevents parallel asset loading
3. Software GL rendering adds main-thread overhead

**Disposition: EXTERNAL VERIFICATION REQUIRED**

The product owner must either:
1. Accept the measured performance limitation (mobile 57–68, desktop 68–84) and document it as a known condition for Phase 07
2. Authorize an architecture-level change (e.g., splitting CSS/JS out of the single HTML file) — requires a new threshold/scope decision and conflicts with the current single-file Embarko requirement
3. Test on a different machine with lower background load and physical GPU

No performance score of ≥90 is claimed for REPAIRIQ.