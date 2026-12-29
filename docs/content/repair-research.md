# Repair Research — Vertical-Slice Selection (2026-12-20)

## Choice
**Apple iPhone 13 — won't charge / charges slowly / accessory-not-supported
alert** (catalog problem `p-iphone13-port`).

## Why this issue
- Exact device/model already in the catalogue; symptom is unambiguous.
- Authoritative source exists and was retrieved in full this session:
  Apple Support 108805 ("If your iPhone or iPod touch won't charge",
  published Nov 11, 2026).
- Genuinely low-risk: no opening the device, no battery handling, no
  soldering, no mains components. Steps are cable/outlet/port checks,
  two timed charges, and Apple's published force-restart for iPhone 8+.
- One caution step (port debris) lets the slice demonstrate risk labels
  and stop conditions honestly.
- Rejected alternatives: battery/screen replacement (disassembly +
  lithium risk, novice-unsafe); laptop fan cleaning (model-dependent
  screws/airflow advice, weaker official source); headphone ear pads
  (low risk but trivial — poor proof of the engine's safety machinery).

## Confirmed symptom (source-supported)
Won't charge, charges slowly, battery icon but won't turn on, or
"accessory not supported/certified" alert. Apple-listed causes relevant
to scope: damaged cable/adapter, loose connection/weak outlet, dirty
charging port, defective accessory, wedged software state.

## What the source supports / does not support
Supports: damage inspection ("Don't use damaged accessories"), firm
connections + alternate outlet, "Remove any debris from the charging
port… then firmly plug in", two 30-minute charges, force-restart
sequence for iPhone 8 and later, service escalation, and the
stops-at-80% explanation.
Does NOT specify a debris-removal tool. REPAIRIQ therefore does not
prescribe one beyond its own labelled safety note (no liquid, no metal).

## Safety concerns
Heat/sparks/swelling/burning smell → disconnect and stop (REPAIRIQ stop
rule, consistent with source's damaged-accessory warning). Wet port →
dry fully first (REPAIRIQ note). Deep/stuck debris → service, not tools.

## Outside scope
Opening the phone; battery or port replacement; liquid-damage diagnosis;
any model other than iPhone 13 (force-restart sequence differs by model
family — source covers iPhone 8+, but this guide is scoped to iPhone 13).

## Still requires human review
Everything: status is PENDING_VERIFICATION. Owner name confirmation and
sign-off are tracked in `docs/content/verification-register.md`.
