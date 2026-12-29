/**
 * Content-library checks (2026-12-25): structure, sources, honest verification
 * status, illustrations, diagnostics, discovery and build gate. No dependencies.
 * Run: node scripts/content-library-unit-test.mjs
 */
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { CATEGORIES, DEVICES, PROBLEM_COUNT } from '../src/data/catalog.js';
import { GUIDES, GUIDE_STATUSES, RISK_LABELS, getGuide } from '../src/data/guides.js';
import { DIAGNOSTICS, getDiagnostic } from '../src/data/diagnostics.js';
import { validateDiagnostics, stepDiagnostic, maxQuestions } from '../src/lib/diagnostic-engine.js';
import { getSuggestions } from '../src/lib/search.js';
import {
  guideStatusShort,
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
const read = (rel) => readFileSync(new URL(rel, import.meta.url), 'utf8');
const guidesSrc = read('../src/lib/illustrations.js');
const sourceRecord = read('../docs/content/repair-source-record.md');
const guideRegister = read('../docs/content/verification-register.md');
const diagSource = read('../docs/content/diagnostic-source-record.md');
const diagRegister = read('../docs/content/diagnostic-verification-register.md');
const coverage = read('../docs/content/content-coverage-report.md');

const EXPECTED_GUIDES = [
  'p-iphone13-port', 'p-galaxys23-port', 'p-pixel7-port',
  'p-mba-m1-battery', 'p-airpods2-charge',
  'p-airpods2-pads', 'p-xm5-charge', 'p-qc45-charge',
  'p-iphone13-battery', 'p-xps13-ssd'
];
const EXPECTED_FLOWS = ['p-iphone13-port', 'p-galaxys23-port'];
const DISCOVERY = {
  'p-iphone13-port': 'iphone 13 wont charge',
  'p-galaxys23-port': 'galaxy s23 charging',
  'p-pixel7-port': 'pixel charging',
  'p-mba-m1-battery': 'macbook battery',
  'p-airpods2-charge': 'airpods charging',
  'p-airpods2-pads': 'airpods ear tips',
  'p-xm5-charge': 'sony xm5 charging',
  'p-qc45-charge': 'bose qc45 charging',
  'p-iphone13-battery': 'iphone battery drain',
  'p-xps13-ssd': 'ssd'
};

check('catalog-scope-unchanged', () => {
  assert.deepEqual(CATEGORIES.map((c) => c.id), ['phones', 'laptops', 'headphones']);
  assert.equal(DEVICES.length, 9);
  assert.equal(PROBLEM_COUNT, 33);
});

check('expected-guides-present-and-honest', () => {
  assert.deepEqual(Object.keys(GUIDES).sort(), [...EXPECTED_GUIDES].sort());
  for (const key of EXPECTED_GUIDES) {
    const guide = getGuide(key);
    assert.ok(guide, `missing guide ${key}`);
    assert.equal(guide.problemId, key);
    assert.ok(GUIDE_STATUSES.includes(guide.status));
    assert.equal(guide.status, 'PENDING_VERIFICATION', `${key} must stay PENDING until human sign-off`);
    assert.equal(guideStatusShort(guide), 'Pending human verification');
    assert.match(guideRegister, new RegExp(key === 'p-iphone13-port' ? 'guide-iphone13-wont-charge' : guide.id));
  }
});

check('guide-structure-safety-and-sources', () => {
  const ids = new Set();
  for (const [key, guide] of Object.entries(GUIDES)) {
    const dev = DEVICES.find((d) => d.problems.some((p) => p.id === key));
    assert.ok(dev, `guide ${key} has no catalog problem`);
    assert.ok(!ids.has(guide.id), `duplicate guide id ${guide.id}`);
    ids.add(guide.id);
    assert.equal(guide.deviceId, dev.id, `${key} device mismatch`);
    assert.ok(guide.manufacturer && guide.model && guide.title && guide.symptom);
    assert.ok(guide.difficulty && guide.timeNote);
    assert.ok(Array.isArray(guide.tools) && Array.isArray(guide.materials) && Array.isArray(guide.prerequisites));
    assert.ok(guide.safetyWarnings.length > 0, `${key} safety warnings`);
    assert.ok(guide.extraSafetyWarnings && guide.extraSafetyWarnings.length > 0, `${key} REPAIRIQ safety notes`);
    assert.ok(guide.stopConditions.length > 0, `${key} stop conditions`);
    assert.ok(guide.expectedResult && guide.unresolved);
    assert.ok(guide.steps.length >= 4, `${key} step count`);
    assert.ok(Array.isArray(guide.sources) && guide.sources.length > 0, `${key} sources`);
    for (const s of guide.sources) {
      assert.ok(s.title && s.supports && /^https:\/\//.test(s.url), `${key} source fields`);
      assert.match(s.retrieved, /^2026-\d\d-\d\d$/, `${key} source retrieved date`);
      assert.ok(sourceRecord.includes(s.url), `${key} source URL absent from repair-source-record.md`);
    }
    for (const [i, step] of guide.steps.entries()) {
      const where = `${key} step ${i + 1}`;
      assert.ok(step.title && step.instruction && step.explanation && step.outcome && step.stopIf, `${where} copy`);
      assert.ok(RISK_LABELS[step.risk], `${where} risk label`);
      assert.ok(Array.isArray(step.tools), `${where} tools array`);
      assert.ok(step.illustration && step.illustration.kind && step.illustration.caption && step.illustration.alt, `${where} illustration fields`);
      assert.ok(guidesSrc.includes(`'${step.illustration.kind}'(s)`) || guidesSrc.includes(`'${step.illustration.kind}'(s, d)`), `${where} illustration kind not rendered: ${step.illustration.kind}`);
      assert.ok(step.stopIf.length >= 15, `${where} stop condition too thin`);
    }
  }
});

check('registers-block-unverified-claims', () => {
  assert.ok(guideRegister.includes('PENDING_VERIFICATION'));
  assert.ok(diagRegister.includes('PENDING_VERIFICATION'));
  for (const g of Object.values(GUIDES)) {
    if (g.status === 'VERIFIED') {
      assert.ok(!guideRegister.includes('NAME CONFIRMATION REQUIRED'), 'VERIFIED guide needs named human reviewer');
      assert.ok(!guideRegister.includes('(pending)'), 'VERIFIED guide needs date');
    }
  }
  for (const f of Object.values(DIAGNOSTICS)) {
    if (f.status === 'VERIFIED') {
      assert.ok(!diagRegister.includes('NAME CONFIRMATION REQUIRED'), 'VERIFIED flow needs named human reviewer');
      assert.ok(!diagRegister.includes('(pending)'), 'VERIFIED flow needs date');
    }
  }
});

check('diagnostics-valid-and-honest', () => {
  assert.deepEqual(Object.keys(DIAGNOSTICS).sort(), [...EXPECTED_FLOWS].sort());
  assert.deepEqual(validateDiagnostics(DIAGNOSTICS, { devices: DEVICES, guides: GUIDES }), []);
  for (const key of EXPECTED_FLOWS) {
    const flow = getDiagnostic(key);
    assert.equal(flow.status, 'PENDING_VERIFICATION');
    assert.equal(diagnosticStatusShort(flow), 'Pending human verification');
    assert.ok(sourceRecord.includes('108805') && diagSource.includes(flow.id));
    assert.ok(diagRegister.includes(flow.id));
    assert.ok(GUIDES[key], `${key} flow needs its guide for guide-linked outcomes`);
    const outcomes = new Set();
    let paths = 0;
    const walk = (trail) => {
      const step = stepDiagnostic(flow, trail);
      if (step.state === 'outcome') {
        paths += 1;
        outcomes.add(step.id);
        assert.ok(['stop', 'service', 'check', 'resolved', 'info', 'limited'].includes(step.outcome.kind));
        if (step.outcome.guide === true) assert.ok(GUIDES[key]);
        return;
      }
      assert.equal(step.state, 'question', `${flow.id} invalid trail ${trail.join('/')}`);
      assert.ok(step.question.answers.some((a) => /not sure|unsure/i.test(a[1])), `${flow.id} Q ${step.question.id} lacks unsure/safe route`);
      for (const a of step.question.answers) walk([...trail, a[0]]);
    };
    walk([]);
    assert.equal(outcomes.size, Object.keys(flow.outcomes).length, `${flow.id} unreachable outcome`);
    assert.ok(paths >= 10, `${flow.id} too few paths`);
    assert.ok(maxQuestions(flow) >= 4, `${flow.id} question depth`);
    const stops = Object.values(flow.outcomes).filter((o) => o.kind === 'stop');
    assert.ok(stops.length >= 2, `${flow.id} stop outcomes`);
    for (const o of Object.values(flow.outcomes)) {
      assert.ok(o.title && o.body && !o.body.includes('undefined'));
    }
  }
});

check('new-galaxy-flow-specific-paths', () => {
  const flow = getDiagnostic('p-galaxys23-port');
  assert.equal(stepDiagnostic(flow, ['y']).id, 'stop');
  assert.equal(stepDiagnostic(flow, ['n', 'y']).id, 'port');
  assert.equal(stepDiagnostic(flow, ['n', 'n', 'ok']).id, 'ok');
  assert.equal(stepDiagnostic(flow, ['n', 'n', 'none', 'notyet']).id, 'check');
  assert.equal(stepDiagnostic(flow, ['n', 'n', 'none', 'still']).id, 'service');
  assert.equal(stepDiagnostic(flow, ['n', 'n', 'none', 'port']).id, 'port');
  assert.equal(stepDiagnostic(flow, ['n', 'n', 'u']).id, 'limited');
  assert.equal(stepDiagnostic(flow, ['n', 'n', 'none', 'x']).state, 'invalid');
});

check('discovery-of-every-guided-problem', () => {
  for (const [problemId, query] of Object.entries(DISCOVERY)) {
    const hits = getSuggestions(DEVICES, query, 5);
    assert.ok(hits.some((h) => h.problemId === problemId), `query "${query}" must find ${problemId}`);
  }
  for (const key of EXPECTED_GUIDES) {
    const dev = DEVICES.find((d) => d.problems.some((p) => p.id === key));
    assert.ok(dev && getGuide(key), `guided problem ${key} has device`);
  }
});

check('coverage-report-and-byte-gate', () => {
  assert.ok(coverage.includes('9 devices') && coverage.includes('33'));
  for (const key of EXPECTED_GUIDES) assert.ok(coverage.includes(key), `coverage report missing ${key}`);
  assert.ok(coverage.includes('PENDING_VERIFICATION'));
  assert.ok(coverage.includes('23'), 'coverage report must state remaining unguided problems');
  const dist = new URL('../dist/index.html', import.meta.url);
  if (existsSync(dist)) {
    const size = statSync(dist).size;
    assert.ok(size > 0 && size <= 5000000, `dist/index.html ${size} B exceeds 5,000,000 hard gate`);
    const distRoot = new URL('../dist/', import.meta.url);
    const walk = (url) => readdirSync(url, { withFileTypes: true }).flatMap((entry) => {
      const child = new URL(entry.isDirectory() ? `${entry.name}/` : entry.name, url);
      return entry.isDirectory() ? walk(child) : [child];
    });
    const files = walk(distRoot);
    assert.ok(files.some((f) => f.pathname.endsWith('/dist/index.html')), 'dist/index.html must exist');
    let total = 0;
    for (const file of files) {
      const bytes = statSync(file).size;
      total += bytes;
      if (file.pathname.endsWith('.js') && !file.pathname.endsWith('/dist/index.html')) {
        assert.ok(bytes > 0 && bytes <= 5000000, `${file.pathname} ${bytes} B exceeds 5,000,000 per-asset gate`);
      }
    }
    assert.ok(total <= 15000000, `dist total ${total} B exceeds 15,000,000 gate`);
  }
});

console.log(`content-library-unit-tests: ${passed} passed${process.exitCode ? ', FAILURES' : ''}`);
