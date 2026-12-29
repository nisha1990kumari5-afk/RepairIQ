# REPAIRIQ — Competition Submission Checklist (Phase 07 only)

Source of rules: https://embarko.ai/challenge and https://embarko.ai/challenge/rules
(checked 2026-12-24; re-check live before submitting). **Nothing below has been done in
Phase 06** except preparation artifacts.

## Phase 07 authorization prerequisites
- [ ] Explicit Phase 07 authorization recorded; Phase 07 Maestro work item started
      (Phase 06 item archived).
- [ ] Owner accepts pending-verification content status and performance/validation
      limitations, or human review completed and registers updated first.
- [ ] Embarko connector added/signed in by owner, or HTTP/upload-page route chosen.
- [ ] App name chosen (3–63 lowercase letters/digits/dashes) and live URL recorded.

## Deployment and claim
- [ ] `npm run build` rerun; `dist/index.html` matches release candidate size 149,230 B
      and SHA-256 `d306c374…` (or new Phase 07 recorded hash + tests rerun).
- [ ] Deploy via current docs route: one-call `deploy_app` (under 150 KB) with
      `{path:"index.html", content}`; fallback multi-part `start_upload` →
      `add_upload_files` → `deploy_upload` within 60 min; or HTTP tar.gz / upload page.
- [ ] Status final **live** via `read_app`/status polling; open live URL and verify all
      core features + pending disclosure + no console/network errors (runbook §6).
- [ ] Claim the app within 24 h if deployed anonymously (link `links.claim`, sign in) so
      `claimed: true` and it stays live.
- [ ] Confirm app access is public enough for judges (competition requires a public app
      link/post; `embarko.json` `"lock": false` or dashboard Public, with owner yes).
- [ ] App stays live until winners announced **Jan 9, 2027**; no trash/delete.

## Video
- [ ] Recorded from live app (phone/screen), 40 s–3 min (target ~110 s), shows app and
      Embarko context/live URL.
- [ ] Accurate narration/captions: pending verification, 1 guide/1 flow, 32 honest
      unavailable, no AI/photo/backend/analytics, ₹0.
- [ ] Original/own work; licensed or no music; no third-party logos/copyright issues.
- [ ] Exported, played back on phone, no private tokens/personal data shown.

## Public posts (at least one; more platforms give bonus per rules)
- [ ] Post video publicly on Instagram, X and/or YouTube (one link per platform counts).
- [ ] Include **#DeployWithEmbarko** and the live app link in post text/description.
- [ ] Keep posts public until winners announced Jan 9, 2027; no bots/paid promotion/
      purchased followers; no fake registrations/engagement.
- [ ] Save post URLs; only this entry's own posts; one post cannot be reused by another
      entry.

## Entry form
- [ ] Register at `https://embarko.ai/challenge` (individual entry only; no teams).
- [ ] Submit app link + every post link before **11:59 PM IST Dec 31, 2026**.
- [ ] Confirm email/phone entry details; one entry per person (latest replaces earlier).
- [ ] If selected as winner: proof of age/student status ready (reply within 7 days).
- [ ] Record submission confirmation, timestamp, links and screenshots in `docs/phase-07/`.

## Post-submission
- [ ] Do not change/delete app, posts or domain until after Jan 9, 2027 announcement.
- [ ] Monitor app uptime; if issue, rollback/fix forward (runbook §7) and re-verify.
- [ ] No claims of winning/results/testimonials until officially announced.
