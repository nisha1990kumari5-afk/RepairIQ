/**
 * Shared wording for guide publication status. Only VERIFIED means a human
 * reviewer has checked and approved the guide.
 */
export function isVerified(guide) {
  return Boolean(guide && guide.status === 'VERIFIED');
}

export function guideStatusRaw(guide) {
  const value = guide && guide.status ? String(guide.status) : 'UNKNOWN';
  return value.replace(/_/g, ' ');
}

export function guideStatusShort(guide) {
  if (isVerified(guide)) return 'Verified by a human reviewer';
  const raw = guideStatusRaw(guide);
  return raw === 'PENDING VERIFICATION' ? 'Pending human verification' : `${raw} — not approved`;
}

export function guideStatusLong(guide) {
  if (isVerified(guide)) return 'VERIFIED — checked and approved by a human reviewer';
  return `${guideStatusRaw(guide)} — not yet checked and approved by a human reviewer; treat this guide as a draft.`;
}

/** Diagnostic flows use the same honesty gate as guides. */
export function diagnosticStatusShort(flow) {
  return guideStatusShort(flow);
}

export function diagnosticStatusLong(flow) {
  if (isVerified(flow)) return 'VERIFIED — checked and approved by a human reviewer';
  return `${guideStatusRaw(flow)} — not yet checked and approved by a human reviewer; treat this diagnostic as a draft.`;
}
