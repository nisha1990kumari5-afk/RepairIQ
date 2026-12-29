/**
 * Pure client-side search over the device catalogue.
 * No DOM access, no network, no dependencies.
 */
import { CATEGORIES, CATEGORY_ALIASES } from '../data/catalog.js';

const MAX_QUERY_LENGTH = 80;

/** Lowercase, trim, collapse whitespace; cap length at the boundary. */
export function normalize(text) {
  const raw = typeof text === 'string' ? text : String(text ?? '');
  return raw.toLowerCase().trim().replace(/\s+/g, ' ').slice(0, MAX_QUERY_LENGTH);
}

/** Same folding without the query cap: index text must never be truncated. */
function fold(text) {
  const raw = typeof text === 'string' ? text : String(text ?? '');
  return raw.toLowerCase().trim().replace(/\s+/g, ' ');
}

/** Compact form so "iphone13", "iphone-13" and "iPhone 13" match alike. */
function compact(text) {
  return normalize(text).replace(/[\s-]+/g, '');
}

/** Return devices belonging to a category (or all when categoryId is empty). */
export function filterByCategory(devices, categoryId) {
  const list = Array.isArray(devices) ? devices : [];
  if (!categoryId) return list.slice();
  return list.filter((device) => device.category === categoryId);
}

function textScore(value, q, qCompact, tokens) {
  if (!value || !qCompact) return 0;
  const text = normalize(value);
  const packed = compact(value);
  if (text === q || packed === qCompact) return 100;
  if (text.startsWith(q) || packed.startsWith(qCompact)) return 85;
  if (text.includes(q) || packed.includes(qCompact)) return 70;
  const words = text.split(' ');
  if (tokens.length > 0 && tokens.every((t) => words.some((w) => w.startsWith(t) || w.includes(t)))) return 65;
  return 0;
}

/** Device identity: name, aliases, model, brand, keywords, category terms. */
function scoreIdentity(device, q, qCompact, tokens) {
  let score = 0;
  for (const value of [device.name, device.model, ...(device.aliases || [])]) {
    score = Math.max(score, textScore(value, q, qCompact, tokens));
  }
  const brand = textScore(device.brand, q, qCompact, tokens);
  if (brand) score = Math.max(score, brand * 0.55);

  for (const keyword of device.keywords || []) {
    const key = normalize(keyword);
    const packed = compact(keyword);
    if (key === q || packed === qCompact) score = Math.max(score, 60);
    else if (key.startsWith(q) || key.includes(q) || packed.startsWith(qCompact) || packed.includes(qCompact)) {
      score = Math.max(score, 48);
    }
  }
  if (tokens.length > 0 && tokens.every((t) => (device.keywords || []).some((k) => {
    const word = normalize(k);
    return word.includes(t) || word.split(' ').some((part) => part.startsWith(t));
  }))) score = Math.max(score, 42);

  const category = CATEGORIES.find((c) => c.id === device.category);
  const catTerms = category
    ? [category.id, category.label, ...(CATEGORY_ALIASES[category.id] || [])]
    : [device.category];
  for (const term of catTerms) {
    const word = normalize(term);
    const packed = compact(term);
    if (word === q || packed === qCompact || word.startsWith(q) || packed.startsWith(qCompact)) {
      score = Math.max(score, 40);
    } else if (tokens.length > 0 && tokens.every((t) => word.startsWith(t) || word.includes(t))) {
      score = Math.max(score, 38);
    }
  }
  return score;
}

function scoreProblem(problem, q, qCompact, tokens) {
  let score = 0;
  for (const value of [problem.title, ...(problem.aliases || [])]) {
    score = Math.max(score, textScore(value, q, qCompact, tokens));
  }
  return Math.round(score * 0.5);
}

function deviceIdentityParts(device) {
  const category = CATEGORIES.find((c) => c.id === device.category);
  return [
    device.name, device.brand, device.model, device.category,
    ...(device.aliases || []), ...(device.keywords || []),
    ...(category ? [category.label] : [])
  ];
}

function deviceHaystack(device) {
  const parts = deviceIdentityParts(device);
  device.problems.forEach((p) => parts.push(p.title, ...(p.aliases || [])));
  return fold(parts.join(' '));
}

function problemHaystack(device, problem) {
  return fold([...deviceIdentityParts(device), problem.title, ...(problem.aliases || [])].join(' '));
}

function tokenInSet(set, token) {
  if (set.has(token) || set.has(token + 's')) return true;
  for (const word of set) {
    if (word.startsWith(token) || (token.length >= 3 && word.includes(token))) return true;
  }
  return false;
}

function allTokensIn(haystack, tokens) {
  if (!tokens.length) return false;
  const set = new Set(haystack.split(' '));
  return tokens.every((t) => tokenInSet(set, t));
}

/**
 * Score one device against a normalized query.
 * Ranking: exact name/alias > prefix > contains > tokens > brand/model >
 * keyword > category > problem title/alias > loose cross-field token match.
 */
function scoreDevice(device, query, queryTokens, queryCompact) {
  let score = scoreIdentity(device, query, queryCompact, queryTokens);
  device.problems.forEach((problem) => {
    score = Math.max(score, scoreProblem(problem, query, queryCompact, queryTokens));
  });
  if (score === 0 && queryTokens.length > 0 && allTokensIn(deviceHaystack(device), queryTokens)) score = 20;
  return score;
}

/**
 * Filter + rank devices by query within an optional category.
 * Empty query returns the category listing in source order.
 */
export function searchDevices(devices, query, categoryId) {
  const scoped = filterByCategory(devices, categoryId);
  const q = normalize(query);
  if (!q) return scoped;
  if (!compact(q)) return [];

  const queryTokens = q.split(' ');
  const queryCompact = compact(q);
  const ranked = [];
  scoped.forEach((device, index) => {
    const score = scoreDevice(device, q, queryTokens, queryCompact);
    if (score > 0) ranked.push({ device, score, index });
  });
  ranked.sort((a, b) => b.score - a.score || a.index - b.index);
  return ranked.map((entry) => entry.device);
}

/**
 * Top suggestions for the combobox: device matches first, then problem
 * matches, then cross-field (device + issue) fallbacks.
 * Each item: { label, value, deviceId, problemId, kind }.
 */
export function getSuggestions(devices, query, limit = 5) {
  const list = Array.isArray(devices) ? devices : [];
  const q = normalize(query);
  if (!q || !compact(q)) return [];

  const cap = Math.max(1, Math.min(limit, 5));
  const tokens = q.split(' ');
  const qCompact = compact(q);
  const out = [];

  const addDevice = (device) => {
    if (out.length >= cap || out.some((o) => o.kind === 'device' && o.deviceId === device.id)) return;
    out.push({ label: device.name, value: device.name, deviceId: device.id, problemId: null, kind: 'device' });
  };
  const addProblem = (device, problem) => {
    if (out.length >= cap || out.some((o) => o.kind === 'problem' && o.problemId === problem.id)) return;
    out.push({
      label: `${problem.title} (${device.name})`,
      value: problem.title,
      deviceId: device.id,
      problemId: problem.id,
      kind: 'problem'
    });
  };

  const deviceMatches = list
    .map((device, index) => ({ device, index, score: scoreIdentity(device, q, qCompact, tokens) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.index - b.index);
  deviceMatches.forEach(({ device }) => addDevice(device));

  if (out.length < cap) {
    const problemMatches = [];
    list.forEach((device, index) => {
      device.problems.forEach((problem, pIndex) => {
        const score = scoreProblem(problem, q, qCompact, tokens);
        if (score > 0) problemMatches.push({ device, problem, index, pIndex, score });
      });
    });
    problemMatches.sort((a, b) => b.score - a.score || a.index - b.index || a.pIndex - b.pIndex);
    problemMatches.forEach(({ device, problem }) => addProblem(device, problem));
  }

  if (out.length < cap) {
    list.forEach((device) => {
      if (out.length < cap && allTokensIn(deviceHaystack(device), tokens)) addDevice(device);
    });
  }

  if (out.length < cap) {
    const fallbackProblems = [];
    list.forEach((device, index) => {
      device.problems.forEach((problem, pIndex) => {
        if (allTokensIn(problemHaystack(device, problem), tokens)) fallbackProblems.push({ device, problem, index, pIndex });
      });
    });
    fallbackProblems.sort((a, b) => a.index - b.index || a.pIndex - b.pIndex);
    fallbackProblems.forEach(({ device, problem }) => addProblem(device, problem));
  }

  return out;
}
