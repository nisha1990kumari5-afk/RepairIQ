/** Interactive diagnostic flows, keyed by problem id from catalog.js. Records live in diagnostics-data.js (compressed at build time). */
import { DIAGNOSTICS } from './diagnostics-data.js';

export { DIAGNOSTICS };

export function getDiagnostic(problemId) {
  return DIAGNOSTICS[problemId] || null;
}
