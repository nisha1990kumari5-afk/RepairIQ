# E4 combo experiment evidence (preflight only — DO NOT APPLY TO PRODUCT)

This folder preserves the only tested under-gate experiment from Phase 04 preflight. It is **not**
approved implementation code and must not be copied into `src/` without owner authorization, fixes for
Council defects, and a new green regression run.

- Baseline: `dist/index.html = 153,255 B` (hard gate 153,600 B).
- E4 build: `dist/index.html = 153,358 B` (242 B headroom; 3,358 B over preferred 150,000 B).
- Changes applied to an isolated temp copy:
  1. Remove unreachable `<dialog>` markup from `index.html` (`index.diff`), dialog JS/cache/init from
     `src/lib/ui.js` and dialog CSS from `src/styles/cards.css`, keeping device-card click navigation
     (`cards.diff`, `ui.diff`). This removes a user-unreachable tested API and makes five `p2-dialog-*`
     checks fail/abort.
  2. Add the slim local-only photo prototype (`photo.prototype.js`, route/action diffs in `router.diff`,
     CSS in `guide.diff` / `guide.css`).
  3. Remove two unused CSS custom property declarations from `tokens.css` (three theme blocks each):
     `--color-success` and `--color-scrim`. `--color-success-ink` and `--color-accent` remain.
  4. Extend `scripts/inline-build.mjs` (`inline-build.diff`, `inline-build.mjs`) to omit optional `li` and
     `p` end tags in markup outside style/script only. This is experimental build-code; review before use.

## Reproduce from a fresh copy

1. Copy the baseline project (or real project) to a temp folder, excluding `node_modules`, `dist`, `docs`.
   Junction/copy `node_modules`.
2. Apply the removals/changes summarised above; the full prototype files and diffs in this folder are the
   reference (use line-ending-aware apply if needed). The two token removals (`--color-success`,
   `--color-scrim`) are described in this README only, not included as a diff; remove those exact
   declarations from all three theme blocks in `src/styles/tokens.css`.
3. Run `npm run build` in the temp copy; expect `153,358` B.
4. Run `node scripts/phase02-unit-test.mjs` (12/12), `node scripts/phase03-unit-test.mjs` (24/24), and
   `python -I -u scripts/phase03-journey-test.py` (87/0, console/network PASS) from the temp copy.
5. Phase 02 journey currently runs 36 checks then aborts waiting for `#device-dialog.open`; 54 checks are
   NOT RUN. A future authorization would need to update the five dialog checks and rerun all 90 green.
6. Run the strengthened prototype smoke against the temp copy:
   `python -I docs/phase-04/tools/photo_prototype_smoke.py <temp-copy>` (24/0 on the frozen E4 combo).
7. Logs: `docs/phase-04/logs/prototype-combo-*` and `size-experiments.log`.

## Known defects / non-negotiable fixes before any use

- Hazard stop advice and guided-questions fallback must be visible even when no photo loads or a file is
  rejected; the prototype hides them until `onload`.
- Route-leave cleanup must clear `<img src>`/hidden DOM and handlers, not only revoke the URL.
- Photo support must be gated by an explicit capability, not merely `getDiagnostic()` presence.
- The `/photo` route must preserve `#problem-view`'s `aria-labelledby`/skip-link heading contract.
- Errors need `aria-describedby`/`role="alert"` and repeat-announcement semantics; result context/body and
  heading level need proper associations; hazard label must include smoke/sparks/burning smell; forced-colors
  picker, short landscape and selected/group state remain unaddressed.
- No visual screenshots exist for this prototype; accessibility and real-device/browser checks are NOT RUN.
- Target A (≤150,000 B) is not reached; Phase 06 multi-part deployment remains required.
