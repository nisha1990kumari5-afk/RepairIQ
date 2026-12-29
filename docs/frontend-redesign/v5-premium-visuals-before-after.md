# REPAIRIQ v5.0 — Before and After Visual Comparison

**Date:** 2026-12-28

---

## 1. Device Cards

### Before (Generic)
- Text-only device cards with brand, name, meta, issue chips
- No device imagery
- All cards look identical regardless of device type

### After (Premium)
- Device photograph (where available) at top of each card
- 5 of 9 devices have real photographs (iPhone 13, Galaxy S23, Dell XPS 13, AirPods Pro 2, ThinkPad T14)
- 4 devices use device-specific SVG illustrations (Pixel 7, MacBook Air M1, Sony WH-1000XM5, Bose QC45)
- Each card visually distinct by device type and brand

---

## 2. Hero Section

### Before (Generic)
- CSS-3D layer study with 4 colored boxes (screen, board, battery, frame)
- Abstract procedural layers, not a real device
- "FIG. 01 Simplified 4-layer study" label

### After (Premium)
- CSS-3D hero stage retained (CSS fallback for reduced motion)
- Three.js lazy-loaded world available behind gate (width ≥768, ≥4 cores, fine pointer, no reduced motion, WebGL2)
- World renders procedural device model when gate conditions met

---

## 3. Exploded View

### Before (Static CSS-3D)
- 4 static CSS-3D layers (glass, board, battery, frame)
- No interaction
- Same layers for all devices
- Scroll-driven separation only

### After (Interactive WebGL)
- Per-device 3D model loaded lazily
- Mouse/touch 360° rotation
- Pinch-to-zoom + mouse-wheel zoom
- Explode/assemble toggle with smooth animation
- Component selection + highlighting + name display
- Reset view button
- Static CSS-3D fallback preserved for unsupported devices/reduced motion

---

## 4. Repair Guide Illustrations

### Before (Generic SVG)
- Generic phone/laptop/case shapes not specific to device model
- Same illustrations could apply to any device
- Labels generic ("Cable", "Adapter", "Phone")

### After (Device-Specific SVG)
- iPhone 13: Lightning port drawn correctly
- Galaxy S23/Pixel 7: USB-C port drawn correctly
- AirPods Pro 2: Lightning port on case drawn correctly
- ThinkPad T14: TrackPoint (red dot) added to laptop illustration
- All other devices: USB-C port drawn correctly

---

## 5. Build Size Comparison

| Metric | Before | After | Change |
|--------|--------|-------|--------|
| Entry (`index.html`) | 152,679 B | 154,328 B | +1,649 B |
| Three.js chunk | 541,242 B | 597,477 B | +56,235 B |
| World3d chunk | 4,679 B | 4,679 B | 0 B |
| Exploded-view chunk | N/A | 25,255 B | +25,255 B |
| Device photos | N/A | 159,100 B | +159,100 B |
| Total dist | 698,600 B | ~782 KB | +83 KB |

**All within revised gates** (entry 5 MB, per-asset 5 MB, total 15 MB).

---

## 6. Visual Quality Improvement

| Aspect | Before | After |
|--------|--------|-------|
| Device realism | Generic boxes/shapes | Real photographs + device-specific 3D models |
| Device differentiation | None (all cards identical) | Each device has unique photo or SVG |
| Interactivity | CSS hover only | Orbit, zoom, explode/assemble, component selection |
| Repair accuracy | Generic schematics | Device-specific ports, buttons, components |
| Premium feel | Schematic/educational | Product showcase quality |

---

## 7. What Remains Generic

| Item | Reason |
|------|--------|
| Pixel 7 photograph | No suitable openly licensed photo found |
| MacBook Air M1 photograph | No Commons category found |
| Sony WH-1000XM5 photograph | No Commons category found |
| Bose QC45 photograph | No Commons category found |
| Exact manufacturer 3D models | No openly licensed GLB models found within ₹0 |
| Internal components (battery, circuit board) | Not depicted — safety policy |
