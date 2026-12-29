/**
 * Phase 03 diagnostic engine, graph-validation and content-integrity checks.
 * No dependencies. Run: node scripts/phase03-unit-test.mjs
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DEVICES } from '../src/data/catalog.js';
import { GUIDES } from '../src/data/guides.js';
import { DIAGNOSTICS, getDiagnostic } from '../src/data/diagnostics.js';
import {
  stepDiagnostic,
  maxQuestions,
  validateDiagnostics
} from '../src/lib/diagnostic-engine.js';
import {
  diagnosticStatusLong,
  diagnosticStatusShort
} from '../src/lib/status.js';

let passed = 0;
function check(name, fn) {
  try {
    fn();
    passed += 1;
    console.log(`${name}: PASS`);
  } catch (err) {
    console.error(`${name}: FAIL ${err.message}`);
    process.exitCode = 1;
  }
}

const flow = getDiagnostic('p-iphone13-port');
const ctx = { devices: DEVICES, guides: GUIDES };

/* ---------------- Published flow traversal ---------------- */

check('diagnostic-flow-integrity', () => {
  assert.ok(flow, 'published diagnostic flow missing');
  assert.equal(flow.id, 'diag-iphone13-charging');
  assert.equal(flow.problemId, 'p-iphone13-port');
  assert.equal(flow.deviceId, 'apple-iphone-13');
  assert.equal(flow.status, 'PENDING_VERIFICATION');
  assert.equal(flow.entry, 's');
  assert.equal(flow.questions.length, 6);
  assert.equal(Object.keys(flow.outcomes).length, 8);
  assert.match(flow.source, /Apple Support/);
  assert.match(flow.source, /108805/);
  assert.match(flow.source, /retrieved 2026-12-20/);
  assert.deepEqual(Object.keys(DIAGNOSTICS).sort(), ['p-galaxys23-port', 'p-iphone13-port'],
    'only source-backed charging problems may have a flow');
  for (const key of Object.keys(DIAGNOSTICS)) {
    assert.ok(DEVICES.some((d) => d.problems.some((p) => p.id === key)),
      `diagnostic key ${key} has no catalog problem`);
    assert.ok(GUIDES[key], `diagnostic key ${key} must have a guide for guide-linked outcomes`);
  }
});

check('diagnostic-shipped-graph-validation-passes', () => {
  assert.deepEqual(validateDiagnostics(DIAGNOSTICS, ctx), []);
});

check('diagnostic-question-to-question-progression', () => {
  const q1 = stepDiagnostic(flow, []);
  assert.equal(q1.state, 'question');
  assert.equal(q1.question.id, 's');
  assert.deepEqual(q1.answered, []);
  assert.equal(q1.max, 6);
  assert.equal(q1.trail.length, 0);
  const q2 = stepDiagnostic(flow, ['n']);
  assert.equal(q2.state, 'question');
  assert.equal(q2.question.id, 'd');
  assert.equal(q2.answered.length, 1);
  assert.equal(q2.answered[0].label, 'No - none of these');
  const q3 = stepDiagnostic(flow, ['n', 'n']);
  assert.equal(q3.question.id, 'w');
  const q4 = stepDiagnostic(flow, ['n', 'n', 'none']);
  assert.equal(q4.question.id, 'o');
  const q5 = stepDiagnostic(flow, ['n', 'n', 'none', 'still']);
  assert.equal(q5.question.id, 'p');
  const q6 = stepDiagnostic(flow, ['n', 'n', 'none', 'still', 'y']);
  assert.equal(q6.question.id, 'f');
});

check('diagnostic-every-answer-branch-and-outcome', () => {
  const cases = [
    [['y'], 'stop'],
    [['n', 'y'], 'damaged'],
    [['n', 'u'], 'limited'],
    [['n', 'n', 'p80'], 'p80'],
    [['n', 'n', 'ok'], 'ok'],
    [['n', 'n', 'u'], 'limited'],
    [['n', 'n', 'none', 'notyet'], 'check'],
    [['n', 'n', 'none', 'ok'], 'ok'],
    [['n', 'n', 'none', 'still', 'n'], 'port'],
    [['n', 'n', 'slow', 'still', 'u'], 'port'],
    [['n', 'n', 'slow', 'ok'], 'ok'],
    [['n', 'n', 'slow', 'slow'], 'limited'],
    [['n', 'n', 'none', 'slow'], 'limited'],
    [['n', 'n', 'none', 'still', 'y', 'ok'], 'ok'],
    [['n', 'n', 'none', 'still', 'y', 'slow'], 'limited'],
    [['n', 'n', 'none', 'still', 'y', 'still'], 'service'],
    [['n', 'n', 'none', 'still', 'y', 'dmg'], 'service'],
    [['n', 'n', 'none', 'still', 'y', 'notyet'], 'check']
  ];
  const reached = new Set();
  for (const [trail, expected] of cases) {
    const result = stepDiagnostic(flow, trail);
    assert.equal(result.state, 'outcome', `trail ${trail.join('/')}`);
    assert.equal(result.id, expected, `trail ${trail.join('/')}`);
    reached.add(result.id);
    assert.ok(result.outcome.title && result.outcome.body, 'outcome copy');
  }
  assert.deepEqual([...reached].sort(), Object.keys(flow.outcomes).sort(),
    'every outcome must be reachable and tested');
});

check('diagnostic-exhaustive-paths-terminate-safely', () => {
  const outcomes = new Set();
  let paths = 0;
  const walk = (trail) => {
    const step = stepDiagnostic(flow, trail);
    if (step.state === 'outcome') {
      paths += 1;
      outcomes.add(step.id);
      assert.ok(['stop', 'service', 'check', 'resolved', 'info', 'limited']
        .includes(step.outcome.kind), `bad kind ${step.outcome.kind}`);
      return;
    }
    assert.equal(step.state, 'question', `invalid at ${trail.join('/')}`);
    assert.ok(step.question.answers.length > 0);
    for (const ans of step.question.answers) {
      walk([...trail, ans[0]]);
    }
  };
  walk([]);
  assert.equal(paths, 26, `expected 26 terminal paths, got ${paths}`);
  assert.equal(outcomes.size, Object.keys(flow.outcomes).length);
});

check('diagnostic-different-answers-different-outcomes', () => {
  const stop = stepDiagnostic(flow, ['n', 'n', 'none', 'still', 'n']);
  const service = stepDiagnostic(flow, ['n', 'n', 'none', 'still', 'y', 'dmg']);
  const resolved = stepDiagnostic(flow, ['n', 'n', 'none', 'still', 'y', 'ok']);
  const check = stepDiagnostic(flow, ['n', 'n', 'none', 'notyet']);
  assert.equal(stop.state, 'outcome');
  assert.equal(service.state, 'outcome');
  assert.equal(resolved.state, 'outcome');
  assert.equal(check.state, 'outcome');
  assert.equal(new Set([stop.outcome.kind, service.outcome.kind, resolved.outcome.kind, check.outcome.kind]).size, 4);
  assert.notEqual(stop.outcome.body, resolved.outcome.body);
});

check('diagnostic-backtracking-and-changed-answers', () => {
  const trail = ['n', 'n', 'none', 'still'];
  assert.equal(stepDiagnostic(flow, trail).question.id, 'p');
  const back = trail.slice(0, -1);
  assert.equal(stepDiagnostic(flow, back).question.id, 'o');
  const changed = [...back, 'ok'];
  const result = stepDiagnostic(flow, changed);
  assert.equal(result.state, 'outcome');
  assert.equal(result.id, 'ok');
  assert.deepEqual(result.trail, changed);
  const other = [...back, 'notyet'];
  assert.equal(stepDiagnostic(flow, other).id, 'check');
});

check('diagnostic-restart-clears-answers', () => {
  const ended = stepDiagnostic(flow, ['n', 'n', 'none', 'still', 'y', 'still']);
  assert.equal(ended.state, 'outcome');
  const restarted = stepDiagnostic(flow, []);
  assert.equal(restarted.state, 'question');
  assert.equal(restarted.question.id, 's');
  assert.deepEqual(restarted.answered, []);
  assert.deepEqual(restarted.trail, []);
});

check('diagnostic-unknown-and-invalid-answers', () => {
  assert.equal(stepDiagnostic(flow, ['x']).state, 'invalid');
  assert.equal(stepDiagnostic(flow, ['x']).reason, 'unknown-answer');
  assert.equal(stepDiagnostic(flow, ['n', 'x']).reason, 'unknown-answer');
  assert.equal(stepDiagnostic(flow, ['n', 'n', 'none', 'zzz']).reason, 'unknown-answer');
  assert.equal(stepDiagnostic(flow, [null]).state, 'invalid');
  assert.equal(stepDiagnostic(flow, ['y', 'n']).state, 'invalid');
  assert.equal(stepDiagnostic(flow, ['y', 'n']).reason, 'extra-answer');
  assert.equal(stepDiagnostic(flow, ['n', 'n', 'none', 'still', 'y', 'still', 'ok']).reason, 'extra-answer');
  assert.equal(stepDiagnostic(null, []).state, 'invalid');
  assert.equal(stepDiagnostic({}, []).state, 'invalid');
  assert.equal(stepDiagnostic(flow, 'n').state, 'invalid');
});

check('diagnostic-runtime-loop-guard', () => {
  const cyclic = {
    entry: 'a',
    questions: [
      { id: 'a', text: 'A?', answers: [['x', 'Go', 'q:b']] },
      { id: 'b', text: 'B?', answers: [['y', 'Back', 'q:a']] }
    ],
    outcomes: {}
  };
  const result = stepDiagnostic(cyclic, ['x', 'y', 'x']);
  assert.equal(result.state, 'invalid');
  assert.equal(result.reason, 'loop');
});

/* ---------------- Graph validation: malformed data ---------------- */

const clone = (value) => JSON.parse(JSON.stringify(value));
function baseFlow() {
  return {
    id: 'd-synthetic',
    problemId: 'p-iphone13-port',
    deviceId: 'apple-iphone-13',
    status: 'PENDING_VERIFICATION',
    entry: 'a',
    questions: [
      { id: 'a', text: 'Question A?', answers: [['x', 'Yes', 'o:ok'], ['y', 'No', 'q:b']] },
      { id: 'b', text: 'Question B?', answers: [['z', 'Done', 'o:ok']] }
    ],
    outcomes: { ok: { kind: 'resolved', title: 'Done', body: 'Body copy.' } }
  };
}
function errorsFor(mutate, context = ctx) {
  const flows = { 'p-iphone13-port': baseFlow() };
  mutate(flows, flows['p-iphone13-port']);
  return validateDiagnostics(flows, context);
}
function hasError(errors, code) {
  assert.ok(errors.some((e) => e.includes(`: ${code}:`)), `expected ${code} in ${JSON.stringify(errors)}`);
}

check('validation-accepts-valid-synthetic-flow', () => {
  assert.deepEqual(validateDiagnostics({ 'p-iphone13-port': baseFlow() }, ctx), []);
});

check('validation-detects-missing-and-duplicate-ids', () => {
  hasError(errorsFor((f, flow) => { flow.questions[0].id = ''; }), 'missing-question-id');
  hasError(errorsFor((f, flow) => { flow.questions[1].id = 'a'; }), 'duplicate-question-id');
  hasError(errorsFor((f, flow) => {
    const second = baseFlow();
    second.problemId = 'p-galaxys23-port';
    second.deviceId = 'samsung-galaxy-s23';
    f['p-galaxys23-port'] = second;
  }), 'duplicate-flow-id');
  hasError(errorsFor((f, flow) => { flow.id = ''; }), 'missing-flow-id');
  hasError(errorsFor((f, flow) => { delete flow.status; }), 'missing-status');
  hasError(errorsFor((f, flow) => { flow.questions[0].answers.push(['x', 'Dup', 'o:ok']); }), 'duplicate-answer-id');
  hasError(errorsFor((f, flow) => { flow.questions[0].answers[0][0] = 'bad/id'; }), 'invalid-answer-id');
});

check('validation-detects-missing-and-invalid-targets', () => {
  hasError(errorsFor((f, flow) => { flow.questions[1].answers[0][2] = 'q:missing'; }), 'missing-target');
  hasError(errorsFor((f, flow) => { flow.questions[1].answers[0][2] = 'o:missing'; }), 'missing-outcome');
  hasError(errorsFor((f, flow) => { flow.questions[1].answers[0][2] = 'nowhere'; }), 'invalid-target');
  hasError(errorsFor((f, flow) => { flow.questions[1].answers[0][2] = ''; }), 'invalid-answer');
  hasError(errorsFor((f, flow) => { flow.questions[1].answers = []; }), 'missing-answers');
  hasError(errorsFor((f, flow) => { flow.entry = 'o:ok'; }), 'missing-entry');
  hasError(errorsFor((f, flow) => { flow.questions[0].text = ''; }), 'missing-question-text');
  hasError(errorsFor((f, flow) => { flow.questions[0].answers[0][1] = ''; }), 'invalid-answer');
});

check('validation-detects-missing-outcome-definitions', () => {
  hasError(errorsFor((f, flow) => { delete flow.outcomes.ok; }), 'missing-outcome');
  hasError(errorsFor((f, flow) => { flow.outcomes.ok = { kind: 'resolved', title: 'Done' }; }), 'invalid-outcome');
  hasError(errorsFor((f, flow) => { flow.outcomes.ok.kind = 'mystery'; }), 'invalid-outcome-kind');
  hasError(errorsFor((f, flow) => { flow.outcomes = null; }), 'invalid-outcomes');
});

check('validation-detects-unreachable-question-and-outcome', () => {
  hasError(errorsFor((f, flow) => {
    flow.questions.push({ id: 'orphan', text: 'Orphan?', answers: [['q', 'Go', 'o:ok']] });
  }), 'unreachable-question');
  hasError(errorsFor((f, flow) => {
    flow.outcomes.orphan = { kind: 'stop', title: 'Orphan', body: 'Not linked.' };
  }), 'unreachable-outcome');
});

check('validation-detects-invalid-device-problem-association', () => {
  const bad = { 'p-not-in-catalog': baseFlow() };
  hasError(validateDiagnostics(bad, ctx), 'invalid-problem');
  hasError(errorsFor((f, flow) => { flow.problemId = 'p-iphone13-screen'; }), 'invalid-problem');
  hasError(errorsFor((f, flow) => { flow.deviceId = 'samsung-galaxy-s23'; }), 'invalid-device');
});

check('validation-detects-invalid-guide-reference', () => {
  hasError(errorsFor((f, flow) => { flow.outcomes.ok.guide = true; }, { devices: DEVICES, guides: {} }),
    'invalid-guide-reference');
  hasError(errorsFor((f, flow) => {
    const second = baseFlow();
    second.problemId = 'p-galaxys23-battery';
    second.deviceId = 'samsung-galaxy-s23';
    second.id = 'd-second';
    second.outcomes.ok.guide = true;
    f['p-galaxys23-battery'] = second;
  }), 'invalid-guide-reference');
});

/* ---------------- Galaxy S23 charging flow (added 2026-12-25) ---------------- */

const galaxyFlow = getDiagnostic('p-galaxys23-port');

check('galaxy-flow-integrity-and-honest-status', () => {
  assert.ok(galaxyFlow, 'Galaxy S23 diagnostic flow missing');
  assert.equal(galaxyFlow.id, 'diag-galaxys23-charging');
  assert.equal(galaxyFlow.problemId, 'p-galaxys23-port');
  assert.equal(galaxyFlow.deviceId, 'samsung-galaxy-s23');
  assert.equal(galaxyFlow.status, 'PENDING_VERIFICATION');
  assert.equal(galaxyFlow.entry, 's');
  assert.equal(galaxyFlow.questions.length, 4);
  assert.equal(Object.keys(galaxyFlow.outcomes).length, 6);
  assert.match(galaxyFlow.source, /Samsung/);
  assert.match(galaxyFlow.source, /retrieved 2026-12-25/);
});

check('galaxy-flow-every-branch-and-outcome', () => {
  const cases = [
    [['y'], 'stop'],
    [['n', 'y'], 'port'],
    [['n', 'u'], 'port'],
    [['n', 'n', 'none', 'ok'], 'ok'],
    [['n', 'n', 'slow', 'notyet'], 'check'],
    [['n', 'n', 'none', 'port'], 'port'],
    [['n', 'n', 'none', 'still'], 'service'],
    [['n', 'n', 'ok'], 'ok'],
    [['n', 'n', 'u'], 'limited']
  ];
  const reached = new Set();
  for (const [trail, expected] of cases) {
    const result = stepDiagnostic(galaxyFlow, trail);
    assert.equal(result.state, 'outcome', `trail ${trail.join('/')}`);
    assert.equal(result.id, expected, `trail ${trail.join('/')}`);
    reached.add(result.id);
    assert.ok(result.outcome.title && result.outcome.body);
  }
  assert.deepEqual([...reached].sort(), Object.keys(galaxyFlow.outcomes).sort());
});

check('galaxy-flow-exhaustive-paths-terminate-safely', () => {
  const outcomes = new Set();
  let paths = 0;
  const walk = (trail) => {
    const step = stepDiagnostic(galaxyFlow, trail);
    if (step.state === 'outcome') {
      paths += 1;
      outcomes.add(step.id);
      assert.ok(['stop', 'service', 'check', 'resolved', 'info', 'limited'].includes(step.outcome.kind));
      return;
    }
    assert.equal(step.state, 'question');
    for (const ans of step.question.answers) walk([...trail, ans[0]]);
  };
  walk([]);
  assert.equal(paths, 13, `expected 13 terminal paths, got ${paths}`);
  assert.equal(outcomes.size, Object.keys(galaxyFlow.outcomes).length);
  assert.equal(maxQuestions(galaxyFlow), 4);
});

check('galaxy-flow-safe-routes-and-guide-links', () => {
  const hasUnsure = (id) => galaxyFlow.questions.find((q) => q.id === id).answers
    .some((a) => /not sure/i.test(a[1]));
  for (const id of ['s', 'c', 'w', 'd']) assert.ok(hasUnsure(id), `question ${id} safe/unsure route`);
  for (const o of Object.values(galaxyFlow.outcomes)) {
    assert.ok(o.title && o.body && !o.body.includes('undefined'));
    if (o.guide === true) assert.ok(GUIDES['p-galaxys23-port']);
  }
  for (const id of ['c', 'w', 'd']) {
    const q = galaxyFlow.questions.find((x) => x.id === id);
    assert.ok(q.stop && q.stop.length > 10, `question ${id} visible stop condition`);
  }
  const stopKinds = Object.values(galaxyFlow.outcomes).filter((o) => o.kind === 'stop');
  assert.ok(stopKinds.length >= 2, 'expected hazard and damaged/blocked port stop outcomes');
  assert.ok(galaxyFlow.outcomes.stop.guide !== true);
  assert.ok(galaxyFlow.outcomes.port.guide !== true);
  for (const k of ['ok', 'limited', 'check', 'service']) {
    assert.ok(galaxyFlow.outcomes[k].body, `outcome ${k} body`);
  }
  assert.equal(galaxyFlow.outcomes.service.guide, true);
});

check('validation-detects-cycles-and-branches-without-outcome', () => {
  hasError(errorsFor((f, flow) => {
    flow.questions[1].answers = [['z', 'Loop', 'q:a']];
  }), 'cycle');
  hasError(errorsFor((f, flow) => {
    flow.questions[0].answers = [];
  }), 'missing-answers');
  hasError(errorsFor((f, flow) => {
    flow.outcomes.ok = { kind: 'check', title: 'Check', body: 'Do a check.' };
    flow.questions[0].answers = [['x', 'Yes', 'q:b'], ['y', 'No', 'q:b']];
    flow.questions[1].answers = [['z', 'Still', 'q:b']];
  }), 'cycle');
});

check('validation-rejects-malformed-root', () => {
  assert.ok(validateDiagnostics(null, ctx).length > 0);
  const flows = { 'p-iphone13-port': baseFlow() };
  flows['p-iphone13-port'].questions = 'nope';
  hasError(validateDiagnostics(flows, ctx), 'missing-questions');
});

check('max-questions-handles-cycles-without-hanging', () => {
  assert.equal(maxQuestions(flow), 6);
  const cyclic = {
    entry: 'a',
    questions: [
      { id: 'a', text: 'A?', answers: [['x', 'x', 'q:b']] },
      { id: 'b', text: 'B?', answers: [['y', 'y', 'q:a']] }
    ],
    outcomes: {}
  };
  assert.equal(maxQuestions(cyclic), 0);
});

/* ---------------- Content honesty guards ---------------- */

check('diagnostic-honest-status-and-register', () => {
  assert.equal(flow.status, 'PENDING_VERIFICATION');
  assert.equal(diagnosticStatusShort(flow), 'Pending human verification');
  assert.match(diagnosticStatusLong(flow), /not yet checked and approved/);
  assert.equal(diagnosticStatusShort({ status: 'VERIFIED' }), 'Verified by a human reviewer');
  assert.equal(diagnosticStatusLong({ status: 'VERIFIED' }), 'VERIFIED — checked and approved by a human reviewer');
  assert.equal(diagnosticStatusShort(null), 'UNKNOWN — not approved');
  const register = readFileSync(new URL('../docs/content/diagnostic-verification-register.md', import.meta.url), 'utf8');
  const source = readFileSync(new URL('../docs/content/diagnostic-source-record.md', import.meta.url), 'utf8');
  assert.match(register, /diag-iphone13-charging/);
  assert.match(source, /108805/);
  if (flow.status === 'VERIFIED') {
    assert.ok(!register.includes('NAME CONFIRMATION REQUIRED'), 'VERIFIED flow needs a named human reviewer');
    assert.ok(!register.includes('(pending)'), 'VERIFIED flow needs a verification date');
  }
});

check('diagnostic-stops-and-unsure-routes-present', () => {
  const stopKinds = Object.values(flow.outcomes).filter((o) => o.kind === 'stop');
  assert.ok(stopKinds.length >= 3, 'expected stop outcomes for hazard/accessory/port');
  const hasUnsure = (questionId) => flow.questions.find((q) => q.id === questionId).answers
    .some((a) => /not sure/i.test(a[1]));
  for (const id of ['s', 'd', 'w', 'o', 'p', 'f']) {
    // outlet/final combine "Not yet or not sure"; every question has a safe route.
    assert.ok(hasUnsure(id), `question ${id} should offer an unsure/safe route`);
  }
  assert.ok(flow.outcomes.stop.body.includes('not sure'));
  assert.ok(flow.outcomes.limited.guide === true);
  assert.ok(flow.outcomes.stop.guide !== true, 'stop outcomes must not push the guide');
  assert.ok(flow.outcomes.damaged.guide !== true);
  assert.ok(flow.outcomes.port.guide !== true);
  assert.ok(flow.outcomes.p80.guide !== true, 'expected-behaviour info should not push the guide');
  for (const id of ['o', 'p', 'f']) {
    const q = flow.questions.find((x) => x.id === id);
    assert.ok(q.stop && q.stop.length > 10, `question ${id} must carry a visible stop condition`);
  }
});

check('diagnostic-data-pins-reused-guide-safety-strings', () => {
  const g = GUIDES['p-iphone13-port'];
  const q = (id) => flow.questions.find((x) => x.id === id);
  for (const [id, step] of [['o', 1], ['p', 3], ['f', 4]]) {
    assert.ok(q(id).stop && q(id).stop.includes(g.steps[step].stopIf),
      `question ${id} stop condition must reuse guide step ${step + 1} stopIf`);
  }
  assert.ok(q('o').help.includes(g.steps[1].instruction));
  assert.ok(q('p').help.includes(g.steps[3].instruction));
  assert.ok(q('f').help.includes(g.steps[5].instruction), 'Q f help must include the force-restart instruction');
  assert.ok(q('f').help.includes(g.steps[6].instruction), 'Q f help must include the second half-hour instruction');
  assert.match(q('f').text, /force restart/, 'Q f must name the force-restart step, not the Step 3 simple restart');
  const ans = (qid, aid) => q(qid).answers.find((a) => a[0] === aid);
  assert.match(ans('o', 'ok')[1], /normally/, 'Q o ok answer must require normal charging');
  assert.match(ans('f', 'ok')[1], /normally/, 'Q f ok answer must require normal charging');
  assert.equal(ans('o', 'slow')[2], 'o:limited', 'still-slow/unsupported route must not resolve as normal');
  assert.equal(ans('f', 'slow')[2], 'o:limited', 'still-slow/unsupported route must not resolve as normal');
  assert.ok(flow.outcomes.p80.body.includes(g.notes[0].body));
  for (const o of Object.values(flow.outcomes)) {
    assert.ok(o.title && o.body && !o.body.includes('undefined'), 'outcome copy must be defined');
  }
  for (const question of flow.questions) {
    assert.ok(!question.help || !question.help.includes('undefined'), `question ${question.id} help`);
    assert.ok(!question.stop || !question.stop.includes('undefined'), `question ${question.id} stop`);
  }
  assert.equal(flow.outcomes.service.guide, true);
  assert.ok(flow.outcomes.stop.guide !== true && flow.outcomes.damaged.guide !== true &&
    flow.outcomes.port.guide !== true && flow.outcomes.p80.guide !== true && flow.outcomes.ok.guide !== true);
});

check('diagnostic-prototype-chain-targets-rejected', () => {
  const proto = {
    id: 'd-proto', problemId: 'p-iphone13-port', deviceId: 'apple-iphone-13',
    status: 'PENDING_VERIFICATION', entry: 'a',
    questions: [{ id: 'a', text: 'Q?', answers: [['x', 'Yes', 'o:constructor']] }],
    outcomes: {}
  };
  const errors = validateDiagnostics({ 'p-iphone13-port': proto }, ctx);
  assert.ok(errors.some((e) => e.includes(': missing-outcome:')), 'validator must reject prototype keys');
  assert.equal(stepDiagnostic(proto, ['x']).state, 'invalid');
  assert.equal(stepDiagnostic(proto, ['x']).reason, 'missing-outcome');
});

console.log(`phase03-unit-tests: ${passed} passed${process.exitCode ? ', FAILURES' : ''}`);
