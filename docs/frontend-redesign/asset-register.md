# REPAIRIQ v5.0 — Asset Register

**Purpose:** Track every premium visual asset: source, license, attribution requirements, device model, accuracy status, file size.

**Rules:**
- No AI-generated imagery presented as authentic manufacturer photographs or verified teardowns
- No unlicensed use — every asset needs verifiable license
- Publicly accessible ≠ free to redistribute
- ₹0 budget — no paid assets

---

## Asset Status Legend

| Status | Meaning |
|--------|---------|
| `pending` | Not yet researched |
| `acquired` | Asset downloaded, license verified |
| `blocked` | No suitable openly licensed asset found |
| `original` | Created in-house from manufacturer references |

---

## 3D Models (Procedural Three.js — Original)

All 3D models are created procedurally in Three.js using device-specific dimensions and features from manufacturer technical documentation. No GLB files downloaded — all models are original code-based geometry.

| Asset ID | File | Device | Source | License | Attribution | Accuracy | Size | Status |
|----------|------|--------|--------|---------|-------------|----------|------|--------|
| model-iphone13 | src/lib/models/iphone13.js | iPhone 13 | Apple tech specs + iFixit teardown | Original | N/A | Illustrative | ~2 KB | complete |
| model-galaxys23 | src/lib/models/galaxys23.js | Galaxy S23 | Samsung tech specs | Original | N/A | Illustrative | ~2 KB | complete |
| model-pixel7 | src/lib/models/pixel7.js | Pixel 7 | Google tech specs | Original | N/A | Illustrative | ~2 KB | complete |
| model-mba-m1 | src/lib/models/mba-m1.js | MacBook Air M1 | Apple tech specs | Original | N/A | Illustrative | ~2 KB | complete |
| model-xps13 | src/lib/models/xps13.js | Dell XPS 13 | Dell tech specs | Original | N/A | Illustrative | ~2 KB | complete |
| model-t14 | src/lib/models/t14.js | ThinkPad T14 | Lenovo tech specs | Original | N/A | Illustrative | ~2 KB | complete |
| model-airpods2 | src/lib/models/airpods2.js | AirPods Pro 2 | Apple tech specs | Original | N/A | Illustrative | ~2 KB | complete |
| model-xm5 | src/lib/models/xm5.js | Sony WH-1000XM5 | Sony tech specs | Original | N/A | Illustrative | ~2 KB | complete |
| model-qc45 | src/lib/models/qc45.js | Bose QC45 | Bose tech specs | Original | N/A | Illustrative | ~2 KB | complete |

**Note:** All 3D models are labelled as "illustrative" — they are original reconstructions based on public specifications, not exact manufacturer models.

---

## Device Photographs (Wikimedia Commons — Downloaded & Optimized)

| Asset ID | File | Device | Source | License | Attribution | Accuracy | Size (raw) | Size (WebP) | Status |
|----------|------|--------|--------|---------|-------------|----------|------------|-------------|--------|
| photo-iphone13-hero | assets/images/iphone13-hero.webp | iPhone 13 | https://commons.wikimedia.org/wiki/File:IPhone_13.jpg | CC BY-SA 4.0 | Kskhh, via Wikimedia Commons | Verified device | 3,777,155 B | 59,190 B | acquired |
| photo-galaxys23-hero | assets/images/galaxys23-hero.webp | Galaxy S23 | https://commons.wikimedia.org/wiki/File:Back_of_the_Samsung_Galaxy_S23.jpg | CC BY-SA 4.0 | Hajoon0102, via Wikimedia Commons | Verified device | 2,196,669 B | 22,280 B | acquired |
| photo-xps13-hero | assets/images/xps13-hero.webp | Dell XPS 13 | https://commons.wikimedia.org/wiki/File:Dell_XPS_13_9350.jpg | CC BY-SA 4.0 | Green-Curtain, via Wikimedia Commons | XPS 13 9350 (9310 series) | 1,528,289 B | 32,688 B | acquired |
| photo-airpods2-hero | assets/images/airpods2-hero.webp | AirPods Pro 2 | https://commons.wikimedia.org/wiki/File:AirPods_Pro_(2nd_generation).jpg | CC BY-SA 4.0 | Hajoon0102, via Wikimedia Commons | Verified 2nd gen | 2,095,297 B | 6,378 B | acquired |
| photo-t14-hero | assets/images/t14-hero.webp | ThinkPad T14 | https://commons.wikimedia.org/wiki/File:Lenovo_ThinkPad_T14_(50379777211).jpg | CC BY-SA 2.0 | Daniel Aleksandersen, via Wikimedia Commons | Verified T14 | 3,903,374 B | 38,864 B | acquired |
| photo-pixel7-hero | — | Pixel 7 | https://commons.wikimedia.org/wiki/Category:Google_Pixel_7 | CC BY-SA 4.0 | Per file page | SVG vector only | — | — | blocked (no photo) |
| photo-mba-m1-hero | — | MacBook Air M1 | — | — | — | — | — | — | blocked (no Commons category) |
| photo-xm5-hero | — | Sony WH-1000XM5 | — | — | — | — | — | — | blocked (no Commons category) |
| photo-qc45-hero | — | Bose QC45 | — | — | — | — | — | — | blocked (no Commons category) |

**Photos downloaded:** 5 of 9 devices
**Photos blocked:** 4 devices (no suitable Commons files found)

---

## iFixit Repair Guides (CC BY-NC-SA)

| Device | Source | License | Notes |
|--------|--------|---------|-------|
| iPhone 13 | ifixit.com/Device/iPhone_13 | CC BY-NC-SA | Has detailed step-by-step repair guides with photos |
| Other 8 devices | TBD | TBD | Not yet researched |

**Note:** iFixit's CC BY-NC-SA license includes NonCommercial restriction — may not be suitable for Embarko Student Challenge public submission. Needs legal review.

---

## Guide Illustrations (per step)

| Asset ID | File | Device | Guide | Step | Source | License | Attribution | Accuracy | Size | Status |
|----------|------|--------|-------|------|--------|---------|-------------|----------|------|--------|
| — | — | — | — | — | inline-SVG | original | N/A | device-specific | code-only | complete |

**Illustrations:** All inline-SVG illustrations are now device-specific (accurate ports per device model). No new binary assets — code-only changes in `src/lib/illustrations.js`.

---

## Device Card Thumbnails

| Asset ID | File | Device | Source | License | Attribution | Accuracy | Size | Status |
|----------|------|--------|--------|---------|-------------|----------|------|--------|
| thumb-iphone13 | assets/images/iphone13-hero.webp | iPhone 13 | Same as hero photo | CC BY-SA 4.0 | Kskhh | Verified | 59,190 B | acquired |
| thumb-galaxys23 | assets/images/galaxys23-hero.webp | Galaxy S23 | Same as hero photo | CC BY-SA 4.0 | Hajoon0102 | Verified | 22,280 B | acquired |
| thumb-xps13 | assets/images/xps13-hero.webp | Dell XPS 13 | Same as hero photo | CC BY-SA 4.0 | Green-Curtain | Verified | 32,688 B | acquired |
| thumb-airpods2 | assets/images/airpods2-hero.webp | AirPods Pro 2 | Same as hero photo | CC BY-SA 4.0 | Hajoon0102 | Verified | 6,378 B | acquired |
| thumb-t14 | assets/images/t14-hero.webp | ThinkPad T14 | Same as hero photo | CC BY-SA 2.0 | D. Aleksandersen | Verified | 38,864 B | acquired |
| thumb-pixel7 | — | Pixel 7 | — | — | — | — | — | blocked |
| thumb-mba-m1 | — | MacBook Air M1 | — | — | — | — | — | blocked |
| thumb-xm5 | — | Sony WH-1000XM5 | — | — | — | — | — | blocked |
| thumb-qc45 | — | Bose QC45 | — | — | — | — | — | blocked |

---

## License Verification Notes

- Publicly accessible images/models are NOT assumed free to redistribute
- Every acquired asset has a verifiable license URL or statement
- Attribution requirements are documented and followed
- CC BY-SA 4.0 / CC BY-SA 2.0 licenses require attribution + share-alike
- iFixit CC BY-NC-SA may not be suitable for public submission — needs review

---

## Build Budget Impact

| Category | Count | Est. Size Each | Est. Total |
|----------|-------|----------------|------------|
| GLB models | 0 | N/A (procedural JS) | ~18 KB total |
| Hero photos | 5 | ~30 KB avg (WebP) | ~159 KB |
| Guide illustrations | 0 | SVG (existing) | 0 B |
| Thumbnails | 5 | Same as hero photos | (shared) |

**Total new binary assets:** ~159 KB (well under revised 15 MB total gate)

**Entry constraint:** 153,271 B (329 B margin under 153,600 B hard gate). No room for additional inlined code or assets. All premium visual assets lazy-loaded under `dist/assets/`.