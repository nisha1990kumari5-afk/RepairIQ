# Embarko Documentation Check — Phase 06 (preparation only)

Fetched: 2026-12-24/25 (UTC) from live official pages. No Embarko deploy/upload tool was
available in the session tool catalog and **no deploy/upload/publish/submission call was
made**. These notes are the basis for `docs/phase-06/deployment-runbook.md`; Phase 07
must re-check the live docs and the live connector tool schema before deploying.

## Sources read

- https://embarko.ai/docs/connectors.md
- https://embarko.ai/docs/prerequisites.md
- https://embarko.ai/docs/deploy.md
- https://embarko.ai/docs/errors.md
- https://embarko.ai/docs/quickstart.md
- https://embarko.ai/docs/status.md
- https://embarko.ai/docs/rollback.md
- https://embarko.ai/challenge/rules

## Verified current requirements (summarised)

- **Threshold**: apps **under 150 KB total** → one-call `deploy_app`; **over 150 KB total
  or long conversations** → multi-part `start_upload` → `add_upload_files` →
  `deploy_upload`; do **not** use `start_upload` for small apps. Our build is
  149,230 bytes, under both 150,000 B and 153,600 B interpretations.
- **Connector tools named in current docs**: `deploy_app`, `start_upload`,
  `add_upload_files`, `deploy_upload`, `read_app`, `update_app`, `app_danger_zone`,
  `get_app_context`, `download_app_code`, `read_app_files`, `find_app_by_address`,
  `cancel_deploy`, `showcase_app`, plus API helpers. Docs warn
  `start_upload`/`add_upload_files`/`deploy_upload` appear only in some connector
  versions; if absent, fallback is one-call `deploy_app` if it fits, or HTTP/upload page.
  A connector's live tool list is authoritative.
- **Schemas (docs)**: `deploy_app { appName, files: [{path, content, encoding?}],
  appType?, appSummary?, deployNote?, version? }`;
  `start_upload { appName, files } -> uploadId`;
  `add_upload_files { uploadId, files }` (`"append": true` continues a file);
  `deploy_upload { appName, uploadId }`; `read_app { action, appName }` with action
  `status|logs|deployments|env_vars|domains|analytics`; `update_app { action, appName }`
  with rollback etc.
- **Upload limits/expiry/retry**: 25 MB / 2,000 files per upload (JSON/connector);
  upload session expires **60 minutes after its last call** (unused) or when deployed;
  max 5 open uploads per token; `404 upload_not_found` = expired/already deployed/other
  token → start a new upload; an `add_upload_files` call with no reply must not resend an
  `"append"` piece (duplicate append breaks the file) → restart upload with smaller
  parts; 4xx refused adds nothing; 5xx retry once after 2 s after checking status; 429
  wait `retryAfterMs`; timeout on deploy → check `status` first.
- **Errors**: `app_name_taken` 409 pick variant; `workspace_required` 400 ask person which
  workspace then resend with `X-Company-Id`; `permission_denied` 403 needs Editor/Owner
  (`app.deploy`/`app.create`); `host_not_allowed` 403 from sandbox; `app_name_reserved`;
  `live_has_newer_code`/`live_may_be_newer` 409 safety guards; `deploy_limit_reached` 429.
- **HTTP route**: `POST https://ship.embarko.ai/apps` multipart `source=@app.tar.gz`
  (`.tar.gz`, not `.zip`) with `X-App-Name`, `X-Agent-Name` headers; or JSON body
  `{appName, agentName, files}`; or upload endpoints
  `POST /uploads` → `POST /uploads/{id}/files` → `POST /apps {appName, uploadId}`.
  Anonymous deploy creates a temporary app deleted after 24 h unless claimed via
  `links.claim`; connector deploys go permanently into the person's account.
- **Static site / one HTML page**: plain HTML needs no start command; one HTML file can
  be sent as `index.html`. Embarko sends its own CSP. Vite/React projects normally send
  source not `dist`, but our artifact is pure static single-file HTML (no build needed).
- **Status**: `read_app {action:"status"}`; statuses `building|publishing|starting|live|
  failed|crashed|not_deployed|unknown`; static sites usually live in reply; poll every 2 s
  for static (10 s server), final at `live/failed/crashed/not_deployed`; give up after
  15 minutes; cancel via `POST /apps/{name}/cancel` / `cancel_deploy`.
- **Verification**: "Done when you opened the link and its main feature works" — 200 alone
  is not enough.
- **Rollback**: `update_app {action:"rollback", appName}` or
  `POST https://ship.embarko.ai/api/apps/{app-name}/rollback` with `{}` or
  `{deploymentId}`; keeps last **5 builds**; keeps env vars/domains; DATA_DIR not rolled
  back (not applicable to static app); `no_rollback_target` 422 if no earlier good deploy.
- **Auth/permissions**: connector requires person sign-in once; no token handling; app
  permanent in their account. HTTP anonymous temporary 24 h + claim, or Bearer deploy
  token; claimed app requires token on status/management; never show/log tokens.
- **Competition rules (challenge/rules)**: entry deadline 11:59 PM IST Dec 31, 2026;
  individual only; register at embarko.ai/challenge; app must stay live and public posts
  with #DeployWithEmbarko stay public until winners announced on/about Jan 9, 2027; video
  40 s–3 min public on at least one of Instagram/X/YouTube with #DeployWithEmbarko and app
  link; submit app link and every post link via entry form before deadline; own work, no
  copyright infringement; student status proof if winner; judges score Work 400, Video
  300, Reach 300 (+ points for submission/post platforms).

## Local dry-run performed in Phase 06 (no network deploy)

- Packaged RC artifact locally: `docs/phase-06/release-candidate/index.html` (149,230 B,
  SHA-256 `d306c374…`), validated one-file package, zero local asset refs, only SVG
  namespace + Apple Support URL strings, deterministic rebuild matches; see
  `docs/phase-06/logs/release-candidate-validation.log` and
  `docs/phase-06/release-candidate/package-validation.json`.
