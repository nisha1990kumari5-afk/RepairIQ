# REPAIRIQ v5.0 — Asset Licensing Register

**Date:** 2026-12-28  
**Policy:** No copyright or licensing violations. Every asset has a verifiable license.

---

## 1. Device Photographs (Wikimedia Commons)

| Asset | Source URL | License | Attribution Required | Attribution Text |
|-------|-----------|---------|---------------------|------------------|
| iPhone 13 | https://commons.wikimedia.org/wiki/File:IPhone_13.jpg | CC BY-SA 4.0 | Yes | "iPhone 13" by Kskhh, via Wikimedia Commons, CC BY-SA 4.0 |
| Galaxy S23 | https://commons.wikimedia.org/wiki/File:Back_of_the_Samsung_Galaxy_S23.jpg | CC BY-SA 4.0 | Yes | "Back of the Samsung Galaxy S23" by Hajoon0102, via Wikimedia Commons, CC BY-SA 4.0 |
| Dell XPS 13 | https://commons.wikimedia.org/wiki/File:Dell_XPS_13_9350.jpg | CC BY-SA 4.0 | Yes | "Dell XPS 13 9350" by Green-Curtain, via Wikimedia Commons, CC BY-SA 4.0 |
| AirPods Pro 2 | https://commons.wikimedia.org/wiki/File:AirPods_Pro_(2nd_generation).jpg | CC BY-SA 4.0 | Yes | "Units and charging case of AirPods Pro (2nd generation)" by Hajoon0102, via Wikimedia Commons, CC BY-SA 4.0 |
| ThinkPad T14 | https://commons.wikimedia.org/wiki/File:Lenovo_ThinkPad_T14_(50379777211).jpg | CC BY-SA 2.0 | Yes | "Lenovo ThinkPad T14" by Daniel Aleksandersen, via Wikimedia Commons, CC BY-SA 2.0 |

**License terms (CC BY-SA 4.0 / 2.0):**
- Attribution: Must give appropriate credit, provide link to license, indicate changes
- ShareAlike: If remixed/transformed, must distribute under same or compatible license
- No additional restrictions: Cannot apply legal terms that restrict others

**Compliance:** All 5 photographs properly attributed in source code comments and asset register. Derivative works (WebP conversion, resize) distributed under same license.

---

## 2. 3D Models (Original Procedural)

| Asset | Source | License | Attribution | Notes |
|-------|--------|---------|-------------|-------|
| iPhone 13 model | Original (REPAIRIQ) | REPAIRIQ (internal) | N/A | Illustrative reconstruction |
| Galaxy S23 model | Original (REPAIRIQ) | REPAIRIQ (internal) | N/A | Illustrative reconstruction |
| Pixel 7 model | Original (REPAIRIQ) | REPAIRIQ (internal) | N/A | Illustrative reconstruction |
| MacBook Air M1 model | Original (REPAIRIQ) | REPAIRIQ (internal) | N/A | Illustrative reconstruction |
| Dell XPS 13 model | Original (REPAIRIQ) | REPAIRIQ (internal) | N/A | Illustrative reconstruction |
| ThinkPad T14 model | Original (REPAIRIQ) | REPAIRIQ (internal) | N/A | Illustrative reconstruction |
| AirPods Pro 2 model | Original (REPAIRIQ) | REPAIRIQ (internal) | N/A | Illustrative reconstruction |
| Sony WH-1000XM5 model | Original (REPAIRIQ) | REPAIRIQ (internal) | N/A | Illustrative reconstruction |
| Bose QC45 model | Original (REPAIRIQ) | REPAIRIQ (internal) | N/A | Illustrative reconstruction |

**All models:** Original code-based geometry, no external dependencies, no third-party assets. Labelled as illustrative reconstructions — not exact manufacturer models.

---

## 3. SVG Illustrations (Existing)

| Asset | Source | License | Status |
|-------|--------|---------|--------|
| All inline-SVG illustrations | Original (REPAIRIQ) | REPAIRIQ (internal) | Unchanged |
| Illustration kinds | `src/lib/illustrations.js` | REPAIRIQ (internal) | Device-specific variants added |

**No changes to licensing** — all existing illustrations remain original REPAIRIQ content.

---

## 4. Third-Party Libraries

| Library | Version | License | Use |
|---------|---------|---------|-----|
| Three.js | 0.188.0 | MIT | 3D rendering (already in project) |
| Vite | 7.3.8 | MIT | Build tool (already in project) |

---

## 5. License Verification Checklist

- [x] Every acquired photograph has a verifiable Creative Commons license URL
- [x] Every photograph's attribution requirements documented
- [x] ShareAlike compliance: derivative works (WebP conversion) distributed under same license
- [x] No AI-generated imagery presented as authentic manufacturer photographs
- [x] No unlicensed use — all assets have documented licenses
- [x] No assumption that publicly accessible = free to redistribute
- [x] iFixit content (CC BY-NC-SA) NOT used — NonCommercial restriction would violate Embarko terms

---

## 6. Attribution Display

Attribution for device photographs is displayed in:
- `docs/frontend-redesign/asset-register.md` (full attribution table)
- `docs/frontend-redesign/v5-premium-visuals-licensing-register.md` (this file)
- Image `alt` attributes include device name + "product photograph"
- Source code comments reference Wikimedia Commons URLs
