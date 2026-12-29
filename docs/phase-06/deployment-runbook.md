# REPAIRIQ Phase 07 — Deployment Runbook (Prepared in Phase 06, NOT Executed)

Date: 2026-12-24/25. **This runbook is preparation only.** No upload, deploy, publish,
claim, post or competition submission was performed in Phase 06. Phase 07 requires its
own explicit authorization and Maestro work item.

## 1. Official sources checked in Phase 06 (2026-12-24/25)

Fetched fresh from the live site (content saved as notes in
`docs/phase-06/evidence/embarko/embarko-docs-check.md`):

- https://embarko.ai/docs/connectors.md — connector tools and limits
- https://embarko.ai/docs/prerequisites.md — routes, hosts, app naming, claim, upload page
- https://embarko.ai/docs/deploy.md — requirements, JSON/connector/HTTP shapes, large apps, errors
- https://embarko.ai/docs/errors.md — error codes and retry rules
- https://embarko.ai/docs/quickstart.md — deploy and claim steps
- https://embarko.ai/docs/status.md — statuses, polling, cancel
- https://embarko.ai/docs/rollback.md — rollback behaviour/limits
- https://embarko.ai/challenge/rules — competition rules and deadlines

**Current tool availability in this environment:** no Embarko connector/MCP tools are
present in the active tool catalog (a search for Embarko/deploy/upload tools returned
none). The Embarko connector is a remote MCP server at `https://mcp.embarko.ai/mcp`
that the **person** must add and sign in to; a coding agent can write the MCP setup but
only the person can sign in. If tools are present in Phase 07, the live tool schema is
authoritative over this document.

## 2. Current build facts for Phase 07

> Updated 2026-12-26 after the 7-step iPhone guide + content-library Council
> remediation (supersedes the Phase 06 149,230 B facts below where they differ).

- Artifact: current `dist/index.html` from `npm run build`. The Phase 06
  `docs/phase-06/release-candidate/index.html` is a historical **149,230 B** snapshot
  and must not be deployed in its place.
- Size: **153,288 bytes** (149.70 KiB). SHA-256:
  `006c222184d41a0c2f0a230a8c4b04bd2e1aa455923331b9eb14ddfe57c6416b`
  (deterministic rebuild, 2026-12-26).
- Single file, static plain HTML (all CSS/JS inline; content blob decoded in-browser
  via native DecompressionStream), no build step needed on Embarko, no Dockerfile, no
  external network requests at runtime, system fonts only.
- Gates: 153,600 B hard gate → **312 B headroom**; 150,000 B preferred single-call
  threshold → **3,288 B over**.
- **Route decision:** because the artifact is **over 150,000 B**, current official
  connector docs say use the **multi-part upload path in §4** (`start_upload` →
  `add_upload_files` with `"append": true` → `deploy_upload`). One-call `deploy_app`
  (§3) applies only if a future build is ≤150,000 B. If the build exceeds 153,600 B,
  stop — it fails the project gate and is not release-ready.
- Re-run `npm run build` in Phase 07 and compare size + SHA-256 with the release
  candidate before deploying; redeploy only if identical or after re-running the test
  suite and recording the new hash. Current content: 5 guides + 2 diagnostic flows
  (all `PENDING_VERIFICATION`), 28 problems unguided; see
  `docs/content/content-coverage-report.md` and `docs/content/test-report.md`.

### Preconditions for Phase 07 authorization (must be explicit)

1. Product owner accepts that all 5 guides and 2 diagnostic flows remain
   **PENDING_VERIFICATION** (human V-1/S-2 + diagnostic sign-off not performed) and
   approves deploying with the app's prominent pending-verification disclosure; or
   completes human verification first and records it in both registers.
2. Product owner accepts the measured Lighthouse performance limitation (mobile
   64–70, desktop 87; target ≥90 unmet) and the physical-device/AT/axe-incomplete gaps
   in `accessibility-and-device-validation.md`. No competition claim of ≥90 performance
   or verified diagnosis may be made.
3. Competition entry is individual, student status can be proven if selected, and the
   owner has an Embarko account (connector sign-in) or accepts the temporary 24-hour
   anonymous HTTP deploy + claim flow.
4. App name chosen and available: pattern `^[a-z0-9-]+$`, 3–63 chars, no leading/trailing
   dash, no `--`, not reserved. Suggested: `repairiq` (fallback `repairiq-app`, add a
   short suffix on 409 `app_name_taken`; mention the final name and link).

## 3. One-call deploy_app path (only when build ≤ 150,000 B — superseded for the current 153,288 B build by §4)

1. Person adds connector once and signs in (`https://mcp.embarko.ai/mcp`; tool-specific
   setup in connectors docs). Verify Embarko tools are in the live tool list.
2. Read the live tool schema for the exact `deploy_app` argument shape. Current docs
   shape: `deploy_app { appName, files: [{ path, content, encoding? }], appType?,
   appSummary?, deployNote?, version? }`.
   - `files`: one entry `{ path: "index.html", content: <exact current dist/index.html> }`.
   - `appType`: `Education` (or `Productivity`/`Developer Tool` if judged closer).
   - `appSummary`: one/two plain sentences, accurate: e.g. “RepairIQ is a static
     safety-first device repair guidance demo: search 9 catalogue devices and 33 listed
     problems, read 5 illustrated repair guides and 2 branching charging diagnostics,
     all clearly marked pending human verification. No accounts, no AI, no uploads, no
     tracking; only the theme preference is stored locally.”
   - `deployNote`: one plain sentence, e.g. “Content-library release candidate:
     single-file static build, 153,288 bytes, 5 guides and 2 diagnostics marked
     PENDING_VERIFICATION.”
   - Do not include secrets; none exist.
3. Call `deploy_app` **once**. The app goes into the person's account permanently.
4. Poll `read_app { action: "status", appName }` until final (`live` / `failed` /
   `crashed` / `not_deployed`); static sites usually return `live` immediately. Poll no
   more than every 2 s for static, give up after 15 minutes and read logs if needed.
5. Open `https://{app-name}.embarko.app` and run §6 verification. Then give the person
   the live link and manage link; ask once about access (public vs workspace) only if
   needed for competition judging (competition requires a public app link; if the app
   defaults to private workspace access, make it public with the person's explicit yes).

## 4. Primary path for the current build — multi-part upload (build >150,000 B; fallback below 150,000 B or if connector lacks deploy_app)

Current official docs (2026-12-24/25) confirm the tool names and workflow:

- `start_upload { appName, files }` — first part; returns `uploadId`.
- `add_upload_files { uploadId, files }` — each next part; to split one large file, send
  the same `path` with `"append": true`; pieces concatenate in sent order; each base64
  piece must be independently valid base64. About 120 KB of content per call is advised.
- `deploy_upload { appName, uploadId }` — deploy; finish within **60 minutes** of the
  last upload call from the same token or the upload expires; 25 MB and 2,000 files max;
  max 5 open uploads per token (`too_many_uploads` 429).
- Then poll `read_app { action: "status", appName }` and verify as §6.
- If the live connector tool list lacks these operations: current docs say older/newer
  connector versions may not include them; fallback is to send the whole app in one
  `deploy_app` call (if size allows) or use the HTTP route (§5) or the sign-in upload
  page at `https://embarko.ai/app` → Put something online → Upload a file (the upload
  page requires a free account and creates a permanent app).
- Error/retry rules (all routes, from official errors doc): 400/401/403/404/409/422 =
  do not retry, fix code; 500/502/503/504 = check status first, then retry once after
  2 s only if not accepted; 429 = wait `retryAfterMs` (or a few minutes), retry once;
  timeout/no reply on deploy = check status first (avoid double deploy); never loop or
  retry more than once. Code-specific rows override: `app_name_check_failed` 502 =
  wait 2 s and resend identical once (nothing accepted); `builds_paused` 503 = wait
  `retryAfterSeconds` (~10 min) and resend once; `deploy_limit_reached` 429 = wait
  `resetsAt` (never retry before; do not work around with a new name).
  `add_upload_files` with no reply: do not resend an `append` piece (duplicate append
  corrupts the file) — start a new upload and resend everything in smaller parts.
  `upload_not_found` 404 = expired/already deployed/other token: start new upload with
  `appName` first in the body (or `X-App-Name` header).
- **Redeploy safety guards (if Phase 07 updates an existing app):** official docs
  require saying which live version your code is based on — send `X-Base-Deployment:
  {deploymentId}` with `.embarko-base` kept next to the app for HTTP, or
  `baseDeployment` in a JSON body (connector JSON deploys cannot keep the file). Without
  a base, a redeploy is refused `409 live_may_be_newer` if someone else deployed a newer
  version in the last 7 days; a stale base is refused `409 live_has_newer_code` and
  nothing deploys. Fix by getting the latest code, or replace only when the person
  explicitly says so using `overwriteLive: true` (header `X-Overwrite-Live: true`).
  A server build finishing after someone else's newer deploy is not put live (status
  `failed`). First release of REPAIRIQ has no existing app, so these guards apply only
  to later updates.

## 5. HTTP / upload-page fallbacks (if no connector tools)

**Coding agent with terminal and network (anonymous temporary deploy, row 4):**

```bash
mkdir -p /tmp/repairiq-site && cp dist/index.html /tmp/repairiq-site/index.html
tar -czf /tmp/repairiq-app.tar.gz -C /tmp/repairiq-site .
curl -sS -X POST 'https://ship.embarko.ai/apps' \
  -H 'X-App-Name: repairiq' -H 'X-Agent-Name: codex' \
  -H 'X-App-Type: Education' \
  -H 'X-App-Summary: Static safety-first device repair guidance demo with 5 pending-verification repair guides and 2 charging diagnostic flows.' \
  -H 'X-Deploy-Note: Content-library release: single-file static build, 153,288 bytes.' \
  -F 'source=@/tmp/repairiq-app.tar.gz'
```

- Reply contains `links.app`, `links.claim`, `app.expiresAt` (temporary apps are deleted
  after 24 hours unless claimed). **Claim within 24 hours** via `links.claim` (sign in,
  free) so the app stays live for judging (rules require live until Jan 9, 2027;
  competition requires a kept/permanent app).
- If the reply says `400 workspace_required`, ask the person which workspace and resend
  the identical deploy with `X-Company-Id: {id}`; never choose for them.
- Optional `embarko.json` with `appId` can be added after the first deploy per docs if
  updates are needed; not required for the first release.
- JSON alternative / upload endpoints (per docs): `POST https://ship.embarko.ai/apps`
  with `Content-Type: application/json` body `{ appName, agentName, files, baseDeployment?,
  overwriteLive? }`; or too-big JSON upload:
  `POST /uploads { appName, files }` → `POST /uploads/{uploadId}/files { files }`
  (`"append": true` to continue a file) → `POST /apps { appName, agentName, uploadId }`.
  Same token on every call; 25 MB / 2,000 files; expires 60 min after last call.
- **No-tools / upload page fallback:** person signs in at `https://embarko.ai/app`,
  chooses Put something online → Upload a file, picks the freshly built
  `dist/index.html`, types an app name, and pastes the live link back; then verify §6.

## 6. Deployment verification procedure (Phase 07, after deploy)

1. Confirm status is final **live** (a 202 is not live).
2. Open `https://{app-name}.embarko.app` in a fresh browser context; check:
   - home renders with hero/search/categories, no console errors, no external requests
     beyond same-origin document (single file), theme toggle works;
   - search “iPhone 13” and “charging port” returns correct suggestions; category tabs
     work; device page lists 3 problems; unguided problem shows “No guide available yet”;
   - guided problem shows PENDING VERIFICATION disclosure + Open guide + Start
     troubleshooting; guide step 1 has safety warnings visible; the iPhone 13 guide
     has 7 steps and its final step (7 of 7) shows completion; all 5 guides render and
     the catalogue notice reads "Guides are pending human verification";
   - diagnostic Q1 stop answer (`Yes, or not sure it is safe`) shows stop outcome with no
     guide push; Q1 no → answer through to service outcome shows service escalation;
   - no console/network errors on any route; no Photo Assistance input present;
   - hero WebGL upgrades after pointer/scroll/touch and falls back cleanly if WebGL
     blocked.
3. **Embarko CSP check (Phase 07 live-only risk):** Embarko replaces app CSP with its
   own. Confirm the single-file inline `<script type="module">` executes under the live
   CSP (hero/search/catalog render, no CSP console error). If Embarko's CSP blocks inline
   script, STOP and escalate to the owner: do not claim the live app works; options are
   an owner-approved change to serve external built assets from a Vite project upload
   (which changes the single-file deployment assumption) or an Embarko CSP exception.
4. Confirm HTTPS/live link, record deployment id/time, claim status (claimed: true) and
   expiry (if temporary) in the Phase 07 report.
5. Record evidence (screenshots/logs) in `docs/phase-07/` (Phase 07 owns this).

## 7. Rollback / recovery

- Connector: `update_app { action: "rollback", appName }` reverts to previous successful
  deploy; `read_app { action: "deployments", appName }` lists deploys (last 5 builds
  retained). HTTP: `POST https://ship.embarko.ai/api/apps/{app-name}/rollback` with `{}`
  or `{"deploymentId":"..."}` and the deploy token; poll `statusUrl` until terminal.
- Static rollback keeps env vars/domains; static app has no DATA_DIR data loss concern.
- No rollback target exists on a first deploy (`no_rollback_target` 422): fix forward or
  deploy under a new name only with owner approval.
- A deploy left building >45 min ends failed on its own; cancel a bad build via
  `POST https://ship.embarko.ai/apps/{app-name}/cancel` (connector: `cancel_deploy`).
  Trash/delete actions require explicit owner confirmation and are not part of normal
  rollback.

## 8. Authentication, permissions and competition duties

- Connector: person signs in once to Embarko; the connector acts as them; no token is
  handled or shown. The app lands in their account permanently (`nothing to claim`).
- HTTP anonymous: no account needed; temporary 24 h; claim via `links.claim` (keeps app
  in chosen workspace). After claim, management/status needs `Authorization: Bearer`
  deploy token; never print/log tokens.
- Permissions: publishing needs Editor/Owner access with `app.deploy`; creating needs
  `app.create`; `permission_denied`/`no_access` = stop and tell the owner, never work
  around with another app name.
- Competition (official rules checked 2026-12-24): entry deadline **11:59 PM IST
  Dec 31, 2026**; individual entry; register on `embarko.ai/challenge`; app must stay
  live and public posts with `#DeployWithEmbarko` and app link must stay public until
  winners announced **Jan 9, 2027**; video **40 s–3 min** posted publicly on at least one
  of Instagram/X/YouTube with `#DeployWithEmbarko` and app link; submit app link + every
  post link in the entry form before deadline; own work, no copyright-infringing
  music/images/logos; student status proof if winner.

## 9. Phase 06 boundary confirmation

- No Embarko tool was called (none present); no HTTP request was made to
  `ship.embarko.ai`; no upload, deploy, claim, publish, post or submission occurred.
- Only official docs were fetched/read, local package contents/checksums validated, and
  this runbook + local release candidate written.
- End-to-end deployment-path verification belongs to Phase 07 under separate explicit
  authorization.
