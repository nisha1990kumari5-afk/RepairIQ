# Findings — REPAIRIQ v5.0 Premium Device Visuals (Full Implementation)

## Build State (baseline)
- Entry: 153,271 B (329 B margin under 153,600 B hard gate)
- Total dist: 699,192 B
- Per-asset gate: 800,000 B; Total gate: 2,000,000 B
- three.js chunk: 541,242 B raw / 133,363 B gzip
- world3d chunk: 4,679 B raw / 2,152 B gzip

## Phase 1 — Embarko Platform Research (in_progress)
NEED TO RESEARCH:
- Multipart upload support and max payload
- Max deployed application size
- Max individual asset size
- Multiple static files/directories support
- JS dynamic imports and lazy-loaded chunks
- GLB/glTF, textures, WebP, AVIF, binary assets
- Relative asset paths and runtime loading

## Device Photographs Research (from previous session)
| Device | Wikimedia Commons files | Status |
|--------|------------------------|--------|
| iPhone 13 | 20 files | pending download |
| Galaxy S23 | 19 files | pending download |
| Pixel 7 | 4 SVG vectors only | pending |
| Dell XPS 13 | 15 files | pending download |
| AirPods Pro | 20 files | pending download |
| MacBook Air M1 | No category found | blocked |
| ThinkPad T14 | Not researched | pending |
| Sony WH-1000XM5 | No category found | blocked |
| Bose QC45 | Not researched | pending |

## Code Changes (done)
- src/lib/exploded-view.js — Three.js GLB loader + interactive exploded view (NOT wired)
- src/lib/illustrations.js — device-specific SVG (Lightning vs USB-C ports, ThinkPad TrackPoint)
- src/lib/guide.js — passes device.id to buildIllustration
- src/lib/motion.js — initExplodedViewGate() REMOVED (byte budget)
- src/main.js — exploded view NOT imported

## Build Constraints
Entry has only 329 B headroom. Need to revise budget based on Embarko multipart research.
