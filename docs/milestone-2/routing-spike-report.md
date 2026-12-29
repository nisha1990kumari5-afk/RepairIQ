# Routing Spike Report (2026-12-20)

## Approach
Native hash routing (`window.location.hash` + `hashchange`). No server
routing, no framework, works from any static path / file context that
serves the single file. Chosen because HashRouter-equivalent behaviour
is the only scheme compatible with Embarko single-file deploy.

## Route contract
| Hash | View |
|---|---|
| `#/` or empty | Home |
| `#/<section-id>` (browse, how-it-works, safety, exploded, features, main) | Home + scroll to section |
| `#/devices/<category>/<device-id>` | Device view (problem list) |
| `#/.../problems/<problem-id>/guide` | Guide, step 1 |
| `#/.../guide/steps/<n>` | Guide, step n (clamped 1..total) |
| anything else / malformed / unknown id | Not-found view |

Validation: category must exist, device must exist in that category,
problem must belong to the device, guide must exist (else falls back to
device view). `decodeURIComponent` failures → not-found, never throws.

## Navigation state model
Single source of truth = URL hash. Step navigation uses real `<a>`
hash links (history entries, back/forward free). On route change the
view heading (`tabindex=-1`) receives focus and scroll resets to top
(section anchors scroll instead). `document.title` updates per route.

## Spike test results (CDP, headless Chrome, this session)
| Case | Result |
|---|---|
| Direct load device route | PASS — device view shown, home hidden, focus on heading |
| Device → guide click | PASS — `.../guide`, "Step 1 of 6" |
| Next step | PASS — `steps/2`, step title + progress update |
| Browser back / forward | PASS — steps restore exactly |
| Direct load final step | PASS — completion panel visible |
| Refresh nested route | PASS — step 3 restored after reload |
| Unknown route | PASS — not-found view |
| Malformed hash (`%E0%A4%A`) | PASS — not-found, no throw |
| Keyboard Enter on Next | PASS — navigates to step 4 |
| Search journey | PASS — device suggestion → device view; problem suggestion → guide |
| JS errors | none |

## Problems encountered
1. In-page anchors (`#browse` etc.) collide with hash routing — solved
   by treating known section ids as home+scroll routes.
2. Headless `--window-size` screenshots mislead on mobile (no
   emulation); CDP `setDeviceMetricsOverride` is the verified method.

## Decision
PROCEED. Routing is merged into the vertical slice (same code path);
no server, no dependency, ~0KB beyond the route module itself.
