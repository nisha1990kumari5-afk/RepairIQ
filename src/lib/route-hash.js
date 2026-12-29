/**
 * Route hash builders — small, always needed synchronously by the router.
 * Split out of guide.js / diagnostic.js so those larger modules can be
 * lazy-loaded only when a guide or diagnostic route is actually opened.
 */
export function guideHash(device, guide, step) {
  const base = `#/devices/${device.category}/${device.id}/problems/${guide.problemId}/guide`;
  return step > 1 ? `${base}/steps/${step}` : base;
}

export function diagnosticHash(device, problem, trail = []) {
  const base = `#/devices/${device.category}/${device.id}/problems/${problem.id}/diagnose`;
  return trail.length ? `${base}/${trail.join('/')}` : base;
}
