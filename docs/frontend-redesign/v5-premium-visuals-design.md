# REPAIRIQ v5.0 — Premium Device Visuals Design Doc

**Date:** 2026-12-28  
**Approach:** A — Full Premium (user-selected)  
**Status:** PENDING HUMAN APPROVAL (design doc gate — nothing built yet)

---

## 1. Intent and Why

Every device-related visual in REPAIRIQ is currently generic: inline-SVG schematic diagrams that don't match specific device models, a CSS-3D hero stage with 4 colored boxes (not a real device), and a procedural Three.js world with abstract layers. The goal is to upgrade all device visuals to a premium, realistic, technically accurate standard — matching the quality of electronics product showcases — while preserving the Industrial Editorial design identity and never sacrificing repair safety or factual accuracy for photorealism.

---

## 2. Goals, Non-Goals, Anti-Goals

### Goals
1. Replace all generic device visuals with realistic, device-specific imagery across all 9 devices (3 phones, 3 laptops, 3 headphones)
2. Interactive 3D exploded views per device: touch/mouse 360° rotation, pinch/wheel zoom, explode/assemble controls, component selection + highlighting, component names/descriptions, reset view
3. Realistic repair guide illustrations per device model showing correct components, locations, arrows/highlights, accurate captions + alt text
4. Asset register: source, license, attribution requirements, device model, accuracy status, file size for every asset
5. Premium visual quality: PBR materials, studio lighting, realistic shadows/reflections, accurate proportions
6. Responsive portrait/landscape layouts, lightweight static fallbacks, reduced-motion support
7. Maintain existing build gates and ₹0 budget

### Non-Goals
- No deployment, upload, publish, or submission (Phase 07 separately authorized)
- No paid assets (₹0 budget)
- No AI-generated imagery presented as authentic manufacturer photographs or verified teardowns
- No assuming publicly accessible images/models are free to redistribute

### Anti-Goals
- Sacrificing factual accuracy or repair safety for photorealism
- Using unlicensed manufacturer imagery
- Depicting unsafe or unsupported repair actions (no battery puncture, no unauthorized disassembly)
- Breaking the existing build gates without explicit documentation

---

## 3. Constraints

| Constraint | Detail | Current State |
|---|---|---|
| Budget | ₹0 — no paid assets, no paid APIs | N/A |
| Entry hard gate | ≤153,600 B | 152,679 B (921 B headroom) |
| Entry preferred | ≤150,000 B | 152,679 B (2,679 B over → multipart path) |
| Per-asset gate | ≤800,000 B | three.js chunk: 541,242 B |
| Total gate | ≤2,000,000 B | 698,600 B |
| Three.js runtime | Already loaded (541KB chunk) | Lazy-loaded behind gate |
| No AI-as-authentic | AI images never presented as manufacturer photos | N/A |
| No unlicensed use | Every asset needs verifiable license | N/A |

**Critical constraint:** The entry (index.html) has only 921 B of headroom under the hard gate. Any images or models inlined into index.html would break it. All premium visual assets must be lazy-loaded under `dist/assets/` as separate files, similar to how three.js is handled.

---

## 4. Approach A — Full Premium (Selected)

### 4.1 Architecture

| Layer | Current | Target |
|---|---|---|
| Device cards | Text-only | Device card with hero image/thumbnail |
| Hero stage | CSS-3D colored boxes | Realistic device-specific 3D model |
| Exploded view | Static CSS-3D 4 layers | Interactive WebGL exploded view per device |
| Guide illustrations | Generic SVG | Device-specific realistic illustrations |
| Three.js world | Generic procedural layers | Device-specific models per device |

### 4.2 Asset Strategy

All premium assets lazy-loaded under `dist/assets/`:
- `assets/models/<device>-exploded.glb` — per-device exploded 3D model
- `assets/images/<device>-hero.<webp\|avif>` — device hero photograph (where licensed)
- `assets/images/<device>-thumbnail.<webp\|avif>` — device card thumbnail
- `assets/images/guide-<step>.<webp\|avif>` — guide step illustrations (where licensed)

Asset loading: dynamic `import()` for GLB models, `<img loading="lazy">` for images.

### 4.3 Per-Device Plan

| Device | Category | 3D Model | Hero Photo | Guide Illustrations |
|---|---|---|---|---|
| iPhone 13 | Phone | Yes (exploded) | TBD (license check) | Yes |
| Galaxy S23 | Phone | Yes (exploded) | TBD (license check) | Yes |
| Pixel 7 | Phone | Yes (exploded) | TBD (license check) | Yes |
| MacBook Air M1 | Laptop | Yes (exploded) | TBD (license check) | Yes |
| Dell XPS 13 | Laptop | Yes (exploded) | TBD (license check) | Yes |
| ThinkPad T14 | Laptop | Yes (exploded) | TBD (license check) | Yes |
| AirPods Pro 2 | Headphones | Yes (exploded) | TBD (license check) | Yes |
| Sony WH-1000XM5 | Headphones | Yes (exploded) | TBD (license check) | Yes |
| Bose QC45 | Headphones | Yes (exploded) | TBD (license check) | Yes |

### 4.4 Interactive 3D Exploded View Features

- **Controls:** OrbitControls (mouse/touch 360° rotation), pinch-to-zoom, mouse-wheel zoom
- **Explode/assemble:** Toggle button + scroll-driven animation
- **Component selection:** Click component → highlight + show name/description
- **Reset view:** Button to return to default camera position
- **Responsive:** Portrait/landscape layouts, CSS-3D fallback on unsupported devices
- **Reduced motion:** Static assembled view, no animation

### 4.5 Asset Register Framework

`docs/frontend-redesign/asset-register.md` — one entry per asset:

| Field | Example |
|---|---|
| Asset ID | `model-iphone13-exploded` |
| File | `assets/models/iphone13-exploded.glb` |
| Device | Apple iPhone 13 |
| Source | [URL or "original"] |
| License | [CC BY / CC0 / proprietary / etc.] |
| Attribution | Required text |
| Accuracy | Verified / Approximate / Blocked |
| Size (raw/gzip) | Bytes |
| Status | Pending / Acquired / Blocked |

---

## 5. Implementation Plan (Phased)

### Phase 1: Asset Research & Register (no code changes)
- Research openly licensed 3D models and device photographs for all 9 devices
- Verify licenses (CC BY, CC0, etc.) — do not assume public access = free to redistribute
- Populate asset register with source, license, attribution, accuracy status
- Document any devices where no suitable asset exists (blocked)

### Phase 2: Infrastructure
- Add GLB model loader to world3d.js (or new module)
- Add image loading with WebP/AVIF fallback
- Add exploded-view UI controls (toggle, reset, component highlight)
- Update asset register with actual file sizes

### Phase 3: Device-Specific Visuals
- Per-device 3D exploded models (where acquired/licensed)
- Device-specific guide illustrations (SVG or image)
- Device card thumbnails
- Hero stage upgrade

### Phase 4: Verification
- Test every interaction across mobile/desktop
- Independent review: visual realism, technical accuracy, repair safety, licensing, accessibility, performance, build size
- Council verdict

---

## 6. What's Left to the Builder

1. **Asset acquisition:** Research and download openly licensed 3D models and photos. Verify each license.
2. **3D model optimization:** Compress GLB/glTF, compress textures (WebP/AVIF), ensure each model is under per-asset gate.
3. **Code implementation:** GLB loader, exploded-view controls, component selection, device-specific illustrations.
4. **Asset register:** Populate `docs/frontend-redesign/asset-register.md`.
5. **Verification testing:** All interactions, all devices, mobile + desktop.
6. **Documentation updates:** AGENTS.md, README.md, Memory.md, Phases.md.

---

## 7. Open Questions (May Change What Gets Built)

1. **Asset availability:** If openly licensed, device-accurate 3D models cannot be found for some devices within ₹0, should we fall back to Approach B/C for those devices?
2. **Build budget impact:** If 9 GLB models + photos exceed the total 2,000,000 B gate, should we prioritize a subset of devices?
3. **Hero photograph source:** Where can we find device photographs with suitable redistribution rights within ₹0?

---

**This design doc is pending human approval. No product code, assets, or scaffolding will be created until approved. Please confirm or correct.**
