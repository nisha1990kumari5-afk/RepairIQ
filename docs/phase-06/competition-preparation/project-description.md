# REPAIRIQ — Project Description (competition-ready, accurate)

## Short description (one/two plain sentences)

RepairIQ is a free, privacy-first repair-guidance web app for everyday device problems.
You can search 9 preview devices across phones, laptops and headphones, browse 33 listed
issues, and open the one available illustrated iPhone 13 charging guide or its
safety-first interactive diagnostic flow — both clearly labelled as pending human
verification. No account, no AI, no photo upload, no tracking; everything is a single
static page.

## Problem it addresses

People with a phone, laptop or headphone issue often do not know where to start, which
checks are safe to try, or when to stop and seek professional service. Generic search
results can mix advice for different models and skip safety limits. RepairIQ shows a
clear, honest path: find your device → pick the issue → see whether reviewed guidance
exists → follow safety warnings and stop/escalation conditions when it does.

## Target users

- Everyday users in India and elsewhere with a charging or basic device issue who want
  plain-language, no-account guidance on a phone.
- Students/DIY beginners who want to know which checks are safe without opening a
  device or inserting tools into ports.
- Anyone who values privacy and works on low bandwidth or free tools (₹0, one static
  file, system fonts, works offline after load).

## How device search works

A keyboard-accessible search combobox matches catalogue-wide across device names,
brands, aliases (e.g. “iphone13”, “pixel”), problem titles and synonyms; cross-category
results use an “All categories” tab, category tabs switch scope, suggestions rank
devices before problems and navigate to the device/problem/guide page. No results shows
an honest recovery state, not fake cards.

## How problem discovery works

The home page shows Phones / Laptops / Headphones categories and device cards with real
listed-issue counts. A device page lists its problems with severity labels and truthful
guide status (or “No guide available yet”). Opening a problem shows either the one
available guide + diagnostic entry, or an honest unavailable state with recovery links
(no invented instructions for the 32 uncovered problems).

## The illustrated troubleshooting guide

One guide exists: **iPhone 13 won't charge or charges slowly**
(`guide-iphone13-wont-charge`, 6 steps, inline SVG illustrations, captions/alt text,
risk labels, visible safety warnings, stop conditions, completion/escalation, source
traceability to Apple Support 108805). It is marked **PENDING_VERIFICATION** — the app
says it has not yet been checked/approved by a human reviewer and treats it as a draft.

## Interactive diagnostic paths

One branching flow exists: **iPhone 13 charging checks** (`diag-iphone13-charging`):
6 questions, 8 outcomes, 22 terminal paths, no cycles. One question at a time, native
radios, progress, Back/Change/Restart, safe “not sure” routes, URL-hash state only (no
storage/network), and outcomes for stop / damaged accessory / port service / stops at
80% / charging normally / limited / next safe checks / professional service. It is also
marked **PENDING_VERIFICATION** and never claims a confirmed diagnosis.

## Safety warnings and escalation

Safety screen is question 1 (heat, swelling, smoke, sparks, burning smell, liquid).
Hazard or uncertain answers route to stop/service; stop notes are visible on relevant
questions; the guide shows warnings and stop conditions expanded before Step 1 and
per-step; service escalation is explicit; no disassembly, no tools/liquids in ports.

## Honest unavailable-content states

32 of 33 problems show “No guide available yet” and “No guided diagnostic questions
yet.” The catalogue notice states 9 devices / 33 listed problems, 1 guide pending human
verification, no other problem has a guide. No fake guides, counts, reviewers or
verified labels.

## Privacy-first static architecture

Single static HTML file (149,230 bytes) produced by Vite + a small inliner; vanilla
JS/HTML/CSS; hash routing; no backend, accounts, cookies, analytics, network calls,
external fonts or CDNs; theme preference only in localStorage; no photo input or file
handling; no AI/paid APIs; ₹0 to run and host on Embarko free tier (deployment is
Phase 07, not yet performed).

## ₹0 operating constraint

No paid API/model/service/subscription/infrastructure. Vite is the only devDependency;
the build, tests and static hosting are free; no runtime dependency.

## Current limitations (honest)

- Only 1 guide and 1 diagnostic flow; 32 problems without guidance; both existing items
  are **PENDING_VERIFICATION** (human V-1/S-2 sign-off NOT performed).
- Performance target ≥90 not met (Lighthouse 13.9.1: mobile 64–70, desktop 87);
  accessibility/BP/SEO 100 on tested routes; axe-core 4.10.2 zero violations (one
  manual-review contrast class).
- Physical Android/iOS, real screen readers (TalkBack/NVDA/VoiceOver), real browser
  200%/400% zoom, real Windows High Contrast and physical GPU verification NOT RUN;
  headless emulation/software GL only.
- Not yet deployed; no live link, video or post exists yet.
- Catalogue is a preview of 9 devices/33 problems, not a complete repair library.
