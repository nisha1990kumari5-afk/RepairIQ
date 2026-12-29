# 07 — Performance & Build Integrity

**Tool:** `scripts/inline-build.mjs`  
**Build:** v5.0 — multi-asset

## 1. Byte Budget (Internal Gates)

| Gate | Limit | Actual | Status |
|---|---|---|---|
| Entry (`dist/index.html`) hard | ≤153,600 B | 152,679 B | PASS |
| Entry preferred | ≤150,000 B | 152,679 B | 2,679 B over |
| Per-asset limit | ≤800,000 B | 541,242 B (three) | PASS |
| Per-asset limit | ≤800,000 B | 4,679 B (world3d) | PASS |
| Total | ≤2,000,000 B | 698,600 B | PASS |

| File | Raw | Gzip | Hash |
|---|---|---|---|
| `dist/index.html` | 152,679 B | 55,242 B | `4d7e0a31…6de2b4` |
| `assets/three-BYaWtiWN.js` | 541,242 B | 133,363 B | captured |
| `assets/world3d-FHnrgpee.js` | 4,679 B | 2,152 B | captured |
| **Total** | **698,600 B** | **190,757 B** | — |

**Note:** The entry is 2,679 B over the preferred 150,000 B single-call threshold. Embarko multi-part upload path is required (not an Embarko hard limit). See `09-embarko-compatibility.md`.

## 2. Content Security Policy

index.html declares `script-src 'self'` + hash for inline scripts; `object-src 'none'`; `base-uri 'self'`; `form-action 'none'`; `upgrade-insecure-requests`. Lazy assets load from the same origin.

## 3. Build Verification

- `content-library-unit-test.mjs` recursively enforces multi-asset gates: entry ≤153,600 B; non-index `.js` ≤800,000 B; total ≤2,000,000 B
- Journey tests assert exact expected asset set (`index.html` + `assets/three-*.js` + `assets/world3d-*.js`, no stray files)

## 4. Runtime Performance

| Metric | Method | Result |
|---|---|---|
| WebGL context creation | `gl-readback-check.py` | WebKit WebGL / SwiftShader fallback; 0 GL errors |
| Draw calls | Hooked WebGL2 reads | ≤21 per frame |
| Context loss fallback | `cdp-evidence-check.py` | CSS-3D hero returns; canvas removed |
| Console/network errors | All journeys | 0 |

## 5. Not Measured

- Lighthouse (target ≥90 not met: mobile 64–70, desktop 61–86; owner accepted exception)
- Physical device FPS / orientation
- Network throttle on real connections