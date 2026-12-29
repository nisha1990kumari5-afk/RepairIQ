/**
 * Pure branching diagnostic engine + graph validation. No DOM/router.
 * A trail is the ordered list of chosen answer ids; replaying it from
 * flow.entry yields a question, a terminal outcome, or an honest invalid
 * state (never an arbitrary fallback outcome).
 */

const KINDS = 'stop service check resolved info limited'.split(' ');
const AID = /^[\w-]+$/;
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const qOf = (f, id) => (f.questions || []).find((q) => q && q.id === id);

/** Longest question path from entry; 0 if malformed or cyclic. */
export function maxQuestions(flow) {
  if (!flow || !Array.isArray(flow.questions)) return 0;
  const memo = new Map();
  let cyc = false;
  const walk = (id, st) => {
    if (st.has(id)) { cyc = true; return 0; }
    if (memo.has(id)) return memo.get(id);
    const q = qOf(flow, id);
    if (!q || !Array.isArray(q.answers) || !q.answers.length) return 0;
    st.add(id);
    let b = 0;
    for (const a of q.answers) {
      if (Array.isArray(a) && typeof a[2] === 'string' && a[2].slice(0, 2) === 'q:') {
        const n = walk(a[2].slice(2), st);
        if (n > b) b = n;
      }
    }
    st.delete(id);
    if (!cyc) memo.set(id, b + 1);
    return b + 1;
  };
  const n = walk(flow.entry, new Set());
  return cyc ? 0 : n;
}

/**
 * Resolve a flow at an answer trail:
 * {state:'question',id,question,answered,trail,max} |
 * {state:'outcome',id,outcome,answered,trail} |
 * {state:'invalid',reason,trail}
 */
export function stepDiagnostic(flow, trail = []) {
  if (!flow || !Array.isArray(flow.questions) || !flow.outcomes || typeof flow.outcomes !== 'object' ||
    !Array.isArray(trail) || typeof flow.entry !== 'string' || !flow.entry) {
    return { state: 'invalid', reason: 'malformed', trail: [] };
  }
  let node = 'q:' + flow.entry;
  const answered = [];
  const seen = new Set([node]);
  for (let i = 0; i < trail.length; i += 1) {
    const isQ = node.slice(0, 2) === 'q:';
    const q = isQ ? qOf(flow, node.slice(2)) : null;
    if (!q) return { state: 'invalid', reason: isQ ? 'missing-question' : 'extra-answer', trail: trail.slice(0, i) };
    const a = (q.answers || []).find((x) => Array.isArray(x) && x[0] === trail[i]);
    if (!a) return { state: 'invalid', reason: 'unknown-answer', trail: trail.slice(0, i) };
    answered.push({ q: q.id, question: q.text, id: a[0], label: a[1] });
    const to = a[2];
    if (typeof to !== 'string' || to.length < 3 || to[1] !== ':' || (to[0] !== 'q' && to[0] !== 'o')) {
      return { state: 'invalid', reason: 'bad-target', trail: trail.slice(0, i + 1) };
    }
    node = to;
    if (node[0] === 'q') {
      if (seen.has(node)) return { state: 'invalid', reason: 'loop', trail: trail.slice(0, i + 1) };
      seen.add(node);
      if (!qOf(flow, node.slice(2))) {
        return { state: 'invalid', reason: 'missing-question', trail: trail.slice(0, i + 1) };
      }
    } else if (!own(flow.outcomes, node.slice(2))) {
      return { state: 'invalid', reason: 'missing-outcome', trail: trail.slice(0, i + 1) };
    }
  }
  const copy = trail.slice();
  if (node[0] === 'q') {
    const question = qOf(flow, node.slice(2));
    return question
      ? { state: 'question', id: question.id, question, answered, trail: copy, max: maxQuestions(flow) }
      : { state: 'invalid', reason: 'missing-question', trail: copy };
  }
  const outcome = own(flow.outcomes, node.slice(2)) ? flow.outcomes[node.slice(2)] : null;
  return outcome
    ? { state: 'outcome', id: node.slice(2), outcome, answered, trail: copy }
    : { state: 'invalid', reason: 'missing-outcome', trail: copy };
}

/** Validate flows against catalog/guide context; [] = valid. */
export function validateDiagnostics(flows, { devices = [], guides = {} } = {}) {
  const errs = [];
  const add = (k, c) => errs.push(`${k || '?'}: ${c}:`);
  if (!flows || typeof flows !== 'object' || Array.isArray(flows)) {
    add('', 'missing-flows');
    return errs;
  }
  const ids = new Set();
  for (const [key, f] of Object.entries(flows)) {
    if (!key) add('', 'missing-flow-key');
    if (!f || typeof f !== 'object' || Array.isArray(f)) { add(key, 'invalid-flow'); continue; }
    if (!f.id) add(key, 'missing-flow-id');
    else if (ids.has(f.id)) add(key, 'duplicate-flow-id');
    else ids.add(f.id);
    const dev = devices.find((d) => Array.isArray(d.problems) && d.problems.some((p) => p.id === key));
    if (!dev) add(key, 'invalid-problem');
    else {
      if (f.problemId !== key) add(key, 'invalid-problem');
      if (f.deviceId !== dev.id) add(key, 'invalid-device');
    }
    if (!f.status) add(key, 'missing-status');
    const Qs = Array.isArray(f.questions) ? f.questions : [];
    const Os = f.outcomes && typeof f.outcomes === 'object' && !Array.isArray(f.outcomes) ? f.outcomes : {};
    if (!Qs.length) add(key, 'missing-questions');
    if (!f.outcomes || typeof f.outcomes !== 'object' || Array.isArray(f.outcomes)) add(key, 'invalid-outcomes');
    const qids = new Set();
    for (const q of Qs) {
      if (!q || typeof q !== 'object' || !q.id) { add(key, 'missing-question-id'); continue; }
      if (qids.has(q.id)) { add(key, 'duplicate-question-id'); continue; }
      qids.add(q.id);
      if (!q.text) add(key, 'missing-question-text');
      if (!Array.isArray(q.answers) || !q.answers.length) { add(key, 'missing-answers'); continue; }
      const aids = new Set();
      for (const a of q.answers) {
        if (!Array.isArray(a) || !a[0] || !a[1] || typeof a[2] !== 'string' || !a[2]) {
          add(key, 'invalid-answer');
          continue;
        }
        if (aids.has(a[0])) add(key, 'duplicate-answer-id');
        aids.add(a[0]);
        if (!AID.test(a[0])) add(key, 'invalid-answer-id');
        const t = a[2];
        if (t.length < 3 || t[1] !== ':' || (t[0] !== 'q' && t[0] !== 'o')) add(key, 'invalid-target');
        else if (t[0] === 'q' ? !Qs.some((x) => x && x.id === t.slice(2)) : !own(Os, t.slice(2))) {
          add(key, t[0] === 'q' ? 'missing-target' : 'missing-outcome');
        }
      }
    }
    for (const [id, o] of Object.entries(Os)) {
      if (!o || typeof o !== 'object' || Array.isArray(o) || !o.kind || !o.title || !o.body) {
        add(key, 'invalid-outcome');
      } else if (!KINDS.includes(o.kind)) {
        add(key, 'invalid-outcome-kind');
      }
      if (o && o.guide === true && !(guides && guides[key])) add(key, 'invalid-guide-reference');
    }
    const entry = typeof f.entry === 'string' ? f.entry : '';
    if (!entry || !qids.has(entry)) { add(key, 'missing-entry'); continue; }
    const st = new Map();
    const rq = new Set();
    const ro = new Set();
    let cyc = false;
    const dfs = (n) => {
      if (st.get(n) === 1) { cyc = true; return; }
      if (st.get(n) === 2) return;
      st.set(n, 1);
      if (n[0] === 'q') {
        const id = n.slice(2);
        rq.add(id);
        const q = Qs.find((x) => x && x.id === id);
        for (const a of (q && Array.isArray(q.answers) ? q.answers : [])) {
          if (Array.isArray(a) && typeof a[2] === 'string' && a[2][1] === ':' && (a[2][0] === 'q' || a[2][0] === 'o')) {
            dfs(a[2]);
          }
        }
      } else if (n[0] === 'o') {
        ro.add(n.slice(2));
      }
      st.set(n, 2);
    };
    dfs('q:' + entry);
    if (cyc) add(key, 'cycle');
    for (const id of qids) if (!rq.has(id)) add(key, 'unreachable-question');
    for (const id of Object.keys(Os)) if (!ro.has(id)) add(key, 'unreachable-outcome');
  }
  return errs;
}
