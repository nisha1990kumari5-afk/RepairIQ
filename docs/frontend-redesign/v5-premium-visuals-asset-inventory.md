# REPAIRIQ v5.0 — Visual Asset Inventory

**Date:** 2026-12-28  
**Build:** `dist/index.html` 154,328 B + lazy assets  
**Total visual assets:** ~782 KB raw / ~214 KB gzip

---

## 1. Device Photographs (5 acquired, 4 blocked)

| Asset | File | Size | Format | Device | Location |
|-------|------|------|--------|--------|----------|
| iPhone 13 hero | `assets/images/iphone13-hero.webp` | 59,190 B | WebP | iPhone 13 | dist/ |
| Galaxy S23 hero | `assets/images/galaxys23-hero.webp` | 22,280 B | WebP | Galaxy S23 | dist/ |
| Dell XPS 13 hero | `assets/images/xps13-hero.webp` | 32,688 B | WebP | Dell XPS 13 | dist/ |
| AirPods Pro 2 hero | `assets/images/airpods2-hero.webp` | 6,378 B | WebP | AirPods Pro 2 | dist/ |
| ThinkPad T14 hero | `assets/images/t14-hero.webp` | 38,864 B | WebP | ThinkPad T14 | dist/ |

**All photographs:**
- Source: Wikimedia Commons
- Optimized: Resized to max 800px width, WebP quality 80
- Size reduction: ~99% (13.4 MB → 159 KB)
- Lazy-loaded via ` loading="lazy"` in device cards

---

## 2. Device Photographs Blocked (4 devices)

| Device | Status | Reason |
|--------|--------|--------|
| Pixel 7 | Blocked | Only SVG vectors on Commons, no photographs |
| MacBook Air M1 | Blocked | No Commons category found |
| Sony WH-1000XM5 | Blocked | No Commons category found |
| Bose QC45 | Blocked | No Commons category found |

**Fallback:** These 4 devices use device-specific SVG illustrations (no photographs).

---

## 3. 3D Models (9 of 9 — procedural Three.js)

| Asset | File | Size | Device | Type |
|-------|------|------|--------|------|
| iPhone 13 model | `src/lib/models/iphone13.js` | ~2 KB | iPhone 13 | Procedural |
| Galaxy S23 model | `src/lib/models/galaxys23.js` | ~2 KB | Galaxy S23 | Procedural |
| Pixel 7 model | `src/lib/models/pixel7.js` | ~2 KB | Pixel 7 | Procedural |
| MacBook Air M1 model | `src/lib/models/mba-m1.js` | ~2 KB | MacBook Air M1 | Procedural |
| Dell XPS 13 model | `src/lib/models/xps13.js` | ~2 KB | Dell XPS 13 | Procedural |
| ThinkPad T14 model | `src/lib/models/t14.js` | ~2 KB | ThinkPad T14 | Procedural |
| AirPods Pro 2 model | `src/lib/models/airpods2.js` | ~2 KB | AirPods Pro 2 | Procedural |
| Sony WH-1000XM5 model | `src/lib/models/xm5.js` | ~2 KB | Sony WH-1000XM5 | Procedural |
| Bose QC45 model | `src/lib/models/qc45.js` | ~2 KB | Bose QC45 | Procedural |

**Total model code:** ~18 KB (all procedural, no binary GLB files)

---

## 4. JavaScript Modules

| Asset | File | Size | Purpose |
|-------|------|------|---------|
| Exploded view | `assets/exploded-view-*.js` | 25,255 B | Interactive 3D exploded view |
| Models registry | `src/lib/models/index.js` | ~1 KB | Model factory registry |
| Trigger | `src/lib/exploded-view-trigger.js` | ~0.5 KB | Lazy load trigger |

---

## 5. SVG Illustrations (device-specific, code-only)

All inline-SVG illustrations updated to be device-specific:

| Kind | Devices Affected | Change |
|------|-----------------|--------|
| Phone port | iPhone 13 vs others | Lightning vs USB-C |
| Case port | AirPods Pro 2 vs others | Lightning vs USB-C |
| Laptop | ThinkPad T14 | TrackPoint added |

**No new binary assets** — all changes are code-only in `src/lib/illustrations.js`.

---

## 6. Asset Loading Strategy

| Asset Type | Loading Method | When Loaded |
|------------|---------------|-------------|
| Entry (`index.html`) | Inline | Page load |
| Critical CSS | Inline | Page load |
| Device photos | ` loading="lazy"` | When device card enters viewport |
| 3D models | Procedural (in JS) | When exploded view activated |
| Exploded-view module | Dynamic `import()` | On user click |
| Three.js runtime | Dynamic `import()` | On user click |

**Initial page load:** ~200 KB compressed (entry + critical CSS only). All premium assets lazy-loaded.

---

## 7. Asset Storage Location

| Type | Location |
|------|----------|
| Entry HTML | `dist/index.html` |
| JS chunks | `dist/assets/*.js` |
| Device photos | `dist/assets/images/*.webp` |
| Source models | `src/lib/models/*.js` |
| Source exploded view | `src/lib/exploded-view.js` |
| Source illustrations | `src/lib/illustrations.js` |
