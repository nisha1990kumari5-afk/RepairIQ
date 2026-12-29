# REPAIRIQ Phase 05 — Accessibility Report

Date: 2026-12-24. Automated/headless evidence only unless stated. Real screen-reader
and real-device testing: **NOT RUN** (see limitations).

## What was run

| Check | Result | Evidence |
|---|---|---|
| Phase 05 heading-order (no skipped levels, first heading h1, exactly one h1) on home/device/problem/unguided/guide step1/step6/desktop-guide/diagnostic-question/diagnostic-stop/404 routes | PASS (all) — **P5-01 fixed this phase** (was h1→h3 skips); empty-guide branch also h1 (P5-15, unreachable today) | `docs/phase-05/logs/phase05-journey.log` (`p5-*-heading-order`), `scripts/phase05-journey-test.py` |
| Keyboard/focus/semantics regression (phase02 90, phase03 87, legacy 86 checks: combobox keys, roving tabs, fieldset/legend/radios, focus-to-heading on route/question change, persistent `#diag-live`, error role=alert association, outcome aria-describedby, dialog native open/Escape/focus-return, skip link) | PASS 263 checks total, 0 FAIL | `logs/final-*.log` |
| Forced-colors emulation (selected tab 2px Highlight+underline; ButtonText borders) | PASS (phase02 journey) | `final-phase02-journey.log` |
| Reduced-motion + live toggle (headless software GL) | PASS (evidence check 12/12) | `final-evidence.log` |
| Touch targets / focus-visible / contrast (computed-style guards in journeys; contrast tokens measured in redesign docs) | PASS in journeys | `final-*.log` |
| Lighthouse accessibility category (automated rules subset, Chrome headless, **home route only**) | **100** (mobile-simulated and desktop configs) | `docs/phase-05/lighthouse-final.json`, `lighthouse-desktop.json` |
| Width-breakpoint sweeps: 640/320 CSS px (the widths a 1280 px window yields at 200%/400% zoom), 320×200 short-height case, plus 360/430/820/1024/1440 on guide+problem routes; element-level overflow scan at 360/430 | PASS scrollWidth ≤ innerWidth at all combos; element scan clean | `docs/phase-05/logs/phase05-journey.log` (`p5-*-overflow-*`, `p5-*-element-overflow-*`) |
| Safety text visibility (not inside closed details; rendered height > 0) | PASS | `p5-guide-safety-visible`, `p5-guide-stop-visible` |

## Finding fixed

- **P5-01 heading order:** device page, problem guidance panel, other-guides section,
  guide prep/safety/step/completion headings skipped from h1 to h3 (children h4).
  Promoted to h1→h2→h3 hierarchy in `src/lib/guide.js` + `src/lib/router.js`, with
  `src/styles/guide.css` extended so visual size/font are preserved (verified in fresh
  screenshots `evidence/problem-390.png`, `evidence/guide-step1-390.png`).

## Not run / limitations (never claim as passed)

- **Real screen readers NOT RUN:** TalkBack, NVDA, VoiceOver untested. Live-region
  announcements (search status, route headings, diagnostic questions/outcomes, errors)
  are DOM/CDP-verified only; announcement behaviour with a real AT is unproven.
- **Standalone axe-core NOT RUN:** not installed (Vite-only dependency policy).
  Lighthouse's accessibility category covers an automated subset only.
- **Real browser zoom NOT RUN:** 200%/400% assessed via CSS-width breakpoint
  coverage (above, incl. proportional 320×200 case), not via actual browser zoom UI;
  the emulation also cannot reproduce desktop-scrollbar/zoom-compounded behaviour.
- **Real Windows High Contrast NOT RUN:** CDP forced-colors emulation only.
- **Physical Android/iOS NOT RUN:** `adb` unavailable, no device attached; desktop
  CDP emulation only (360 px and 430 px widths included).
- **Dialog fallback Tab trap (A5)** accepted minor: no-`showModal` fallback (outside
  latest-2 browser target; dialog unreachable in normal flow) lacks a Tab trap.
  Native modal path (all target browsers) traps natively and passes journey checks.

## Manual procedures for the human tester (closes the NOT RUN items)

1. TalkBack (Android Chrome): complete search → device → problem → guide steps 1–6 →
   Finish; then diagnostic entry → answer to a stop outcome. Confirm: headings announced
   in order, question text + checked state announced, error association on Continue
   without selection, outcome body announced, focus lands on state heading each change.
2. NVDA/VoiceOver (desktop): same journey + dialog open/Escape focus return.
3. Browser zoom 200% and 400% at 1280 px window: check no horizontal scroll, no clipped
   sticky nav, safety text visible without opening disclosures.
4. Windows High Contrast theme: check selected tab, focus rings, diagnostic stop tint,
   and search outline remain distinguishable (not colour-only).
5. Physical Android (any low-end device, Chrome): cold load from `dist/index.html`,
   full guide + diagnostic traversal in portrait and landscape, hardware back + refresh
   on a diagnostic route (state must not strand the user).
