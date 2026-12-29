/**
 * Repair guides, keyed by problem id from catalog.js.
 * Content policy (Rules.md): original wording, facts traced to the
 * sources[] record; human sign-off tracked in
 * docs/content/verification-register.md. Nothing here is presented as
 * verified until status becomes VERIFIED after human approval.
 * Guide records live in guides-data.js (compressed at build time).
 */
import { GUIDES } from './guides-data.js';

export { GUIDES };

export const GUIDE_STATUSES = ['DRAFT', 'PENDING_VERIFICATION', 'VERIFIED', 'REJECTED', 'NEEDS_REVIEW'];

/** Risk classes (Rules.md §2): routine | caution | technician */
export const RISK_LABELS = {
  routine: 'Routine — low risk',
  caution: 'Caution — preparation needed',
  technician: 'Technician — do not DIY'
};

export function getGuide(problemId) {
  return GUIDES[problemId] || null;
}
