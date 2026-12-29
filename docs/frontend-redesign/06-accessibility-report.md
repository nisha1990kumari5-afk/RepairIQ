# 06 — Accessibility Report

**Tooling:** axe-core (`phase06-axe-check.py`, `content-library-axe-check.py`, `v5-axe-check.py`), contrast checker (`v5-contrast-check.py`)  
**Build:** v5.0 — headless emulation only, not physical-device or AT proof

## 1. axe-core Results

| Suite | Routes | Violations | Incomplete | Passes | Log |
|---|---|---|---|---|---|
| Phase 06 | 11 | 0 | 0 | see report | `docs/phase-06/evidence/axe/axe-report.json` |
| Content library | 16 | 0 | 0 | see report | `docs/content/evidence/axe-content-report.json` |
| v5 | 5 states | 0 | 0 | see report | `docs/ui-overhaul/evidence/v5-axe-report.json` |

## 2. Contrast Results (WCAG 2.1 AA)

| Theme | Text elements checked | Below 4.5:1 | Below 3:1 (large) | Report |
|---|---|---|---|---|
| Dark | 22 | 0 | 0 | `docs/ui-overhaul/evidence/v5-contrast-report.json` |
| Light | 22 | 0 | 0 | same |

**Fix applied:** Headless theme changes only advance CSS transitions when a frame renders — the checker now forces `Page.captureScreenshot` after `Emulation.setEmulatedMedia`, finishes pending animations, then samples gradient endpoints. Prior false failure (light theme, ~1.38 ratio) resolved — dark and light pass with 0 below-AA elements.

## 3. Keyboard Navigation

| Surface | Status | Coverage |
|---|---|---|
| Skip link | PASS | Focuses active view heading; no hash change |
| Theme toggle | PASS | `aria-pressed`, Enter/Space, persists |
| Mobile drawer | PASS | Escape closes + focus returns; outside click closes |
| Category tabs | PASS | Arrow/Home/End roving, `aria-selected`, `tabindex` roving |
| Search combobox | PASS | ArrowDown/ArrowUp wrap, Enter navigation, Escape close |
| Guide navigation | PASS | Prev/Next/Finish links; step heading focused under sticky header |
| Diagnostic radios | PASS | Native radios; Continue validates empty selection |
| Focus-visible ring | PASS | 2px `--color-focus` outline, 3px offset; forced-colors fallback |

## 4. Reduced Motion

| Item | Handling | Evidence |
|---|---|---|
| Hero word/enter animation | `animation: none; opacity: 1; transform: none` | `interactions.css`, cdp-evidence-check.py |
| Route/suggestion animations | Disabled under `prefers-reduced-motion: reduce` | `interactions.css` |
| Magnetic pull/orbit | Cleared on live toggle; bail out under reduce | `micro.js` |
| Reveals | Show immediately under reduced motion / no IntersectionObserver | `guide.js`, `motion.js` |
| CSS-3D explode | Pinned to 1 under reduced motion | `motion.js` |
| WebGL world | Never loads; runs no animation | `world3d.js`, Playwright `world3d.spec.js` |

## 5. Forced Colors / High Contrast

| Check | Result | Evidence |
|---|---|---|
| Forced-colors active tab | `2px|underline|1px|none` | `phase02-journey-test.py` `p2-forced-colors-active-tab` |
| Focus ring in forced colors | System colors fallback | `interactions.css`, `cdp-evidence-check.py` |

## 6. Screen Reader / ARIA

- All buttons have accessible names (no reliance on icons alone)
- Radios use native `<fieldset>`/`<legend>` with `aria-describedby` for errors
- Tablist uses `role=tablist`, `aria-selected`, roving `tabindex`
- Combobox uses `role=listbox`, `aria-expanded`, `aria-autocomplete`, `aria-activedescendant`
- Live regions: `#diag-live` (`role=status`, `aria-live=polite`, `aria-atomic=true`), `#browse-status` (`role=status`, `aria-live=polite`)
- Skip link: first focusable element
- `aria-hidden` on decorative CSS-3D stage, WebGL canvas, Three.js world

## 7. Not Covered (External Verification Required)

- Real screen readers (VoiceOver, TalkBack, NVDA, JAWS)
- Real Windows High Contrast mode (forced-colors emulated only)
- Physical keyboard testing on actual devices
- Real 200%/400% browser zoom (emulated media only)

## 8. Disclaimer

axe-core catches only automatable WCAG issues. Keyboard, screen-reader, and high-contrast claims are based on emulation and DOM inspection, not real AT testing.