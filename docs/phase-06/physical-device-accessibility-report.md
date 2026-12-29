# REPAIRIQ — Physical Device & Accessibility Verification Report

**Date:** 2026-12-27
**Build:** 142,465 bytes (SHA-256 `f6950e63...`)
**Hard gate:** 153,600 B (11,135 B headroom)

## Environment Discovery

### Available Tools
| Tool | Available | Notes |
|------|-----------|-------|
| Chrome DevTools Protocol (CDP) | Yes | Used for emulated accessibility testing |
| axe-core 4.10.2 | Yes | Standalone, not shipped |
| Playwright | No | Not installed |
| Selenium | No | Not installed |
| Appium | No | Not installed |
| Android ADB | No | No Android devices connected |
| iOS Simulator | No | Not available |
| Android Emulator | No | Not available |
| Windows Accessibility Tools | Partial | CDP forced-colors emulation only |
| NVDA | No | Not installed |
| TalkBack | No | Not available |
| VoiceOver | No | Not available |
| Mobile-MCP (remote devices) | Not authenticated | Requires `mobilecli auth login` |

### Physical Hardware
| Device | Available | Reason |
|--------|-----------|--------|
| Physical Android | No | No Android device attached to this machine |
| Physical iOS | No | No iOS device available |
| Physical Windows | Yes | This machine runs Windows |
| Real Windows High Contrast | No | CDP emulation only; no OS-level High Contrast testing |
| Physical GPU | No | Headless Chrome uses SwiftShader software GL |

## Testing Performed

### Automated Accessibility (axe-core 4.10.2)
- 11 Phase 06 route/theme states: **0 violations**, 104 rules
- 16 content states: **0 violations**, 104 rules
- `color-contrast`: incomplete on SVG `<text>` nodes (axe cannot compute composited backgrounds)

### SVG Contrast Manual Verification
- All 64 SVG-text nodes across 13 guide route/theme states: **PASS**
- Minimum contrast ratio: 7.31:1 (light theme marker text), 63% above the 4.5:1 requirement
- Both light and dark themes verified numerically using WCAG relative luminance formula
- See `docs/phase-06/svg-contrast-verification.md` for node-by-node evidence

### Responsive Design (CDP emulation)
- Viewports tested: 320, 390, 768, 844×390 (landscape), 1024, 1440
- No clipping, overflow, or hierarchy issues at any viewport
- Landscape phones forced to single column via media query
- DOM order matches visual order (no flex reordering)

### Forced Colors (CDP emulation)
- `forced-colors: active` emulated via CDP
- Focus outlines, field borders, submit borders, clear borders all render correctly

### Reduced Motion (CDP emulation)
- `prefers-reduced-motion: reduce` emulated
- All animations disabled, static fallbacks shown

### Keyboard Navigation (CDP)
- All interactive elements keyboard-accessible
- Focus visible on all interactive elements
- Skip link present and functional

## What Was NOT Performed (External Limitations)

| Test | Reason | Evidence Required |
|------|--------|-------------------|
| Physical Android browser testing | No Android device available | Physical Android phone/tablet + Chrome |
| Physical iOS browser testing | No iOS device available | Physical iPhone/iPad + Safari |
| Physical screen reader (TalkBack) | No Android with TalkBack available | Physical Android + TalkBack enabled |
| Physical screen reader (NVDA) | NVDA not installed | Windows + NVDA |
| Physical screen reader (VoiceOver) | No macOS/iOS available | macOS + VoiceOver |
| Real browser 200%/400% zoom | No physical browser zoom testing | Physical browser with zoom controls |
| Real Windows High Contrast | No OS-level High Contrast | Windows High Contrast mode enabled |
| Physical GPU pixels/orientation/FPS | Headless Chrome uses SwiftShader | Physical GPU + real browser |
| Real screen-reader live-region announcements | No AT available | Physical device + screen reader |
| Physical rotation while active | No physical device | Physical device with rotation sensors |
| Touch navigation testing | No touch device | Physical touchscreen device |

## Honest Disposition

| Test Category | Disposition | Justification |
|---------------|-------------|---------------|
| Automated accessibility (axe-core) | **COMPLETE** | 0 violations across 27 route/theme states |
| SVG contrast (manual numerical) | **COMPLETE** | All 64 nodes pass 4.5:1 in both themes |
| Responsive design (CDP emulation) | **COMPLETE (emulated)** | 6 viewports tested via CDP |
| Forced colors (CDP emulation) | **COMPLETE (emulated)** | Forced-colors emulation via CDP |
| Reduced motion (CDP emulation) | **COMPLETE (emulated)** | Reduced-motion emulation via CDP |
| Keyboard navigation (CDP) | **COMPLETE** | All interactive elements keyboard-accessible |
| Physical Android/iOS | **EXTERNAL VERIFICATION REQUIRED** | No physical devices available |
| Screen readers (TalkBack/NVDA/VoiceOver) | **EXTERNAL VERIFICATION REQUIRED** | No AT software available |
| Real browser zoom | **EXTERNAL VERIFICATION REQUIRED** | No physical browser zoom testing |
| Real Windows High Contrast | **EXTERNAL VERIFICATION REQUIRED** | No OS-level High Contrast |
| Physical GPU/WebGL | **EXTERNAL VERIFICATION REQUIRED** | Headless Chrome uses SwiftShader |

## Recommendation for Phase 07

Before deployment, physical-device and assistive-technology testing should be performed on:
1. Physical Android device with Chrome + TalkBack
2. Physical iOS device with Safari + VoiceOver
3. Windows machine with NVDA and High Contrast mode enabled
4. Physical GPU for WebGL rendering verification

These tests cannot be performed in this environment and must be completed by the product owner or a QA team with access to the required hardware.