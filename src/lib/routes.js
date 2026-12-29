/**
 * Single source for home section ids and the decode-aware home route
 * classifier. Shared by the router and the scene lifecycle.
 */
export const SECTION_IDS = ['browse', 'how-it-works', 'safety', 'exploded', 'features', 'main'];

export function isHomeRoute(hash = window.location.hash) {
  let raw;
  try {
    raw = decodeURIComponent((hash || '').replace(/^#\/?/, ''));
  } catch {
    return false;
  }
  if (!raw) return true;
  const parts = raw.split('/').filter(Boolean);
  return parts.length === 0 || (parts.length === 1 && SECTION_IDS.includes(parts[0]));
}
