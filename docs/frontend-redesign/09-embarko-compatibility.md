# 09 — Embarko Compatibility

**Build:** v5.0 — multi-asset  
**Deployment:** NOT STARTED — separate authorization required

## 1. Asset Contract

| Asset | Type | Path | Size |
|---|---|---|---|
| Entry | HTML | `dist/index.html` | 152,679 B |
| Three.js runtime | JS | `assets/three-BYaWtiWN.js` | 541,242 B |
| World module | JS | `assets/world3d-FHnrgpee.js` | 4,679 B |

**Total:** 698,600 B raw / 190,757 B gzip

## 2. Compatibility Checks

| Requirement | Status | Evidence |
|---|---|---|
| Multi-asset support | PASS | index.html + two lazy assets |
| Relative paths | PASS | Assets reference each other relatively |
| Dynamic imports | PASS | `import('../lib/world3d.js')` behind gate |
| Static hosting | PASS | Pure HTML/JS/CSS, no server required |
| Multipart uploads | Required | Entry 152,679 B > 150,000 B preferred threshold |

## 3. Upload Path Decision

- Entry ≤150,000 B: single-call upload
- Entry >150,000 B but ≤153,600 B hard gate: multipart upload required
- Actual: 152,679 B → **multipart upload path required** (921 B headroom under hard gate)

This is an internal byte-budget decision, not an Embarko hard limit. Embarko accepts the multi-asset build regardless.

## 4. Not Done

- No live deployment, upload, publish, or submission
- Separate authorization required for Phase 07