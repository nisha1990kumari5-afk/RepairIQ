# Phase 03 Byte and Scope Decision (2026-12-23)

Status: recorded for Product Phase 03 and carried into Phase 06 deployment planning.

## Context
- The project's hard single-file build gate remains **153,600 bytes** (`150 * 1024`,
  enforced by `scripts/inline-build.mjs`); Phase 03 did not change or waive it.
- Phase 02 Council finding C-02-15 required an explicit check of Embarko's **150,000
  byte preferred single-call `deploy_app` threshold**, which Phase 02 met at 148,932 B.
- Product Phase 03 adds the requested interactive diagnostic engine, renderer, one
  evidence-backed flow and accessibility/safety fixes, plus the inline-build HTML
  markup compaction needed to keep the single-file output under the hard gate.
- Official Embarko connector documentation (`https://embarko.ai/docs/connectors.md`,
  fetched 2026-12-23) states that apps under 150 KB total use one-call `deploy_app`,
  while apps **over 150 KB total** (or long conversations) use `start_upload`,
  `add_upload_files` (with `"append": true` for chunks) and `deploy_upload`, finishing
  within 60 minutes from the same token. 150,000 B is therefore a transport boundary,
  not a hard application-size limit.

## Decision
- Accept the Phase 03 single-file output under the unchanged **153,600 B** gate:
  final frozen build is **153,255 B** (`docs/phase-03/build.log`), leaving **345 B**
  headroom. No change was made to the gate and no new guide/diagnostic content was
  added beyond the single evidence-backed flow already recorded.
- Because the output exceeds 150,000 B, **Phase 06 must deploy through Embarko's
  multi-part upload path** (`start_upload` + `add_upload_files` + `deploy_upload`)
  rather than a single-call `deploy_app`. The multi-part path has not been exercised
  yet; Phase 06 must test it before public submission and must not claim single-call
  deployment.
- `scripts/phase02-journey-test.py` keeps the hard gate assertion unchanged and
  replaces the Phase 02 single-call threshold assertion with a transport-path check
  that passes only if the output is ≤150,000 B **or** ≤153,600 B with this recorded
  decision present and naming the multi-part path and 153,600 B gate. This is an
  explicit, documented supersession of C-02-15's single-call assumption for Phase 03,
  not a silent test relaxation.
- No new dependency, backend, AI, photo upload, paid service, analytics or deployment
  is authorized by this decision.
- Connector caveat (same official docs): `start_upload`, `add_upload_files` and
  `deploy_upload` appear only in some versions of the Embarko connector; if the
  available tool list lacks them, the docs' fallback is to send the whole app in one
  `deploy_app` call or use the HTTP quickstart/upload page. Phase 06 must check its
  available Embarko tools and choose the supported path explicitly rather than
  assuming a single-call 150 KB deploy.

## Consequences / follow-up
- Phase 03 must remain under 153,600 B; headroom is narrow, so any further code or
  content change requires a new size review and updated decision.
- Phase 05 (`V-1`/`S-2` human verification, physical device/AT/Lighthouse/axe) is
  still required before content is described as verified.
- Phase 06 must be separately authorized and must verify the multi-part upload flow,
  live size and content honesty before submission.
