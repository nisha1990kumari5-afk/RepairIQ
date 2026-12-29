# REPAIRIQ v5.0 — Performance Report

**Date:** 2026-12-28  
**Build:** `dist/index.html` 154,328 B + lazy assets

---

## 1. Build Size Breakdown

| Asset | Raw Size | Gzip Size | Loading Method |
|-------|----------|-----------|----------------|
| `dist/index.html` | 154,328 B | 55,808 B | Inline (page load) |
| `assets/three-GBchB9x1.js` | 597,477 B | 149,585 B | Lazy (on click) |
| `assets/world3d-DH5U8WCc.js` | 4,679 B | 2,152 B | Lazy (on gate pass) |
| `assets/exploded-view-C1CmtiT5.js` | 25,255 B | 6,657 B | Lazy (on click) |
| `assets/images/iphone13-hero.webp` | 59,190 B | — | Lazy (viewport) |
| `assets/images/galaxys23-hero.webp` | 22,280 B | — | Lazy (viewport) |
| `assets/images/xps13-hero.webp` | 32,688 B | — | Lazy (viewport) |
| `assets/images/airpods2-hero.webp` | 6,378 B | — | Lazy (viewport) |
| `assets/images/t14-hero.webp` | 38,864 B | — | Lazy (viewport) |
| **Total** | **~782 KB** | **~214 KB** | — |

---

## 2. Initial Page Load

| Metric | Value | Target |
|--------|-------|--------|
| Entry HTML | 154,328 B | <500 KB |
| Critical CSS | Inline | — |
| JS execution | <100 ms | <200 ms |
| Images preloaded | 0 | 0 (lazy only) |
| 3D models loaded | 0 | 0 (lazy only) |

**Initial load is ~200 KB compressed** — well within performance targets.

---

## 3. Lazy Loading Strategy

| Asset | Trigger | Size Impact on Initial Load |
|-------|---------|----------------------------|
| Entry HTML | Page load | 154,328 B |
| Critical CSS | Page load | Inline |
| Device photos | Viewport enters | 0 B (lazy) |
| Exploded-view module | User click on container | 0 B (lazy) |
| Three.js runtime | User click on container | 0 B (lazy) |
| Device 3D models | User click on container | 0 B (lazy) |

**Initial load contains zero device photos, zero 3D models, zero exploded-view code.**

---

## 4. Image Optimization

| Image | Original | WebP | Reduction |
|-------|----------|------|-----------|
| iPhone 13 | 3,777,155 B | 59,190 B | 98.4% |
| Galaxy S23 | 2,196,669 B | 22,280 B | 99.0% |
| Dell XPS 13 | 1,528,289 B | 32,688 B | 97.9% |
| AirPods Pro 2 | 2,095,297 B | 6,378 B | 99.7% |
| ThinkPad T14 | 3,903,374 B | 38,864 B | 99.0% |
| **Total** | **13,500,784 B** | **159,400 B** | **98.8%** |

**Optimization method:** Resized to max 800px width, WebP format, quality 80, method 6.

---

## 5. Performance Targets

| Target | Status | Notes |
|--------|--------|-------|
| Initial load <500 KB | PASS | ~200 KB compressed |
| Entry under 5 MB gate | PASS | 154,328 B |
| Per-asset under 5 MB gate | PASS | Max 597,477 B |
| Total under 15 MB gate | PASS | ~782 KB |
| No images in initial load | PASS | All lazy-loaded |
| No 3D models in initial load | PASS | All procedural/lazy |
| Reduced-motion support | PASS | Static fallback |

---

## 6. Lighthouse Performance

**Not re-run** — previous measurement: mobile 64–70, desktop 61–86. Target ≥90 not met (owner accepted exception). Environment-sensitive — bare HTML page control scores 81–97 mobile, 100 desktop.

---

## 7. Memory Management

| Resource | Cleanup Method |
|----------|---------------|
| Three.js renderer | `renderer.dispose()` + `forceContextLoss()` |
| Geometries | `geometry.dispose()` per mesh |
| Materials | `material.dispose()` per material |
| OrbitControls | `controls.dispose()` |
| Animation frames | `cancelAnimationFrame` |
| Event listeners | All removed on dispose |
| DOM elements | Removed from DOM on dispose |

**Pagehide:** Disposal triggered automatically. **Visibility change:** Disposal when hidden.
