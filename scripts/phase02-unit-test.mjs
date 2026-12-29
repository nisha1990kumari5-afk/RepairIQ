/**
 * Phase 02 pure-logic and content-integrity checks. No dependencies.
 * Run: node scripts/phase02-unit-test.mjs
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CATEGORIES, DEVICES, PROBLEM_COUNT } from '../src/data/catalog.js';
import { GUIDES, GUIDE_STATUSES, RISK_LABELS, getGuide } from '../src/data/guides.js';
import { normalize, searchDevices, getSuggestions, filterByCategory } from '../src/lib/search.js';
import { guideStatusLong, guideStatusRaw, guideStatusShort, isVerified } from '../src/lib/status.js';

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

const ids = (query, categoryId = '') => searchDevices(DEVICES, query, categoryId).map((d) => d.id);
const categoriesOf = (query) => [...new Set(searchDevices(DEVICES, query, '').map((d) => d.category))].sort();

/* ---------------- Search ---------------- */

check('search-normalize-boundaries', () => {
  assert.equal(normalize('  iPhone   13  '), 'iphone 13');
  assert.equal(normalize(null), '');
  assert.equal(normalize('x'.repeat(200)).length, 80);
});

check('search-cross-category-single-match', () => {
  assert.deepEqual(ids('macbook', ''), ['apple-macbook-air-m1']);
  assert.deepEqual(ids('pixel', ''), ['google-pixel-7']);
  assert.deepEqual(ids('thinkpad', ''), ['lenovo-thinkpad-t14']);
  assert.deepEqual(ids('bose', ''), ['bose-qc-45']);
});

check('search-partial-matches', () => {
  assert.deepEqual(ids('pix', ''), ['google-pixel-7']);
  assert.deepEqual(ids('think', ''), ['lenovo-thinkpad-t14']);
  assert.deepEqual(ids('galax', ''), ['samsung-galaxy-s23']);
  assert.deepEqual(ids('quiet', ''), ['bose-qc-45']);
  assert.equal(ids('ear pad', '').length, 3);
  assert.deepEqual(ids('ear pad', '').sort(), ['apple-airpods-pro-2', 'bose-qc-45', 'sony-wh-1000xm5']);
});

check('search-device-aliases', () => {
  for (const q of ['iphone13', 'iPhone 13', 'iphone-13', 'apple iphone 13']) {
    assert.deepEqual(ids(q, ''), ['apple-iphone-13'], q);
  }
  assert.deepEqual(ids('airpods pro 2', ''), ['apple-airpods-pro-2']);
  assert.deepEqual(ids('wh1000xm5', ''), ['sony-wh-1000xm5']);
  assert.deepEqual(ids('qc45', ''), ['bose-qc-45']);
  assert.deepEqual(ids('xps13', ''), ['dell-xps-13']);
  assert.deepEqual(ids('mac air', ''), ['apple-macbook-air-m1']);
  assert.deepEqual(ids('s23', ''), ['samsung-galaxy-s23']);
  assert.deepEqual(ids('pixel7', ''), ['google-pixel-7']);
  assert.deepEqual(ids('t14', ''), ['lenovo-thinkpad-t14']);
});

check('search-category-independent-and-spanning', () => {
  assert.deepEqual(ids('battery', '').length, 9);
  assert.deepEqual(categoriesOf('battery'), ['headphones', 'laptops', 'phones']);
  assert.deepEqual(categoriesOf('charging'), ['headphones', 'phones']);
  assert.deepEqual(categoriesOf('screen'), ['laptops', 'phones']);
  assert.deepEqual(ids('laptops', '').sort(), ['apple-macbook-air-m1', 'dell-xps-13', 'lenovo-thinkpad-t14']);
  assert.deepEqual(ids('headphones', '').sort(), ['apple-airpods-pro-2', 'bose-qc-45', 'sony-wh-1000xm5']);
  assert.deepEqual(ids('macbook', 'phones'), []);
});

check('search-problem-alias-and-no-results', () => {
  assert.ok(ids('wont charge', '').includes('apple-iphone-13'));
  assert.ok(ids('not charging', '').includes('apple-iphone-13'));
  assert.ok(ids('charging slowly', '').includes('apple-iphone-13'));
  assert.deepEqual(ids('nokia 3310', ''), []);
  assert.deepEqual(ids('zzzzzz', ''), []);
  assert.deepEqual(ids('-', ''), []);
  assert.deepEqual(ids('!!!', ''), []);
  assert.deepEqual(getSuggestions(DEVICES, '-', 5), []);
  assert.deepEqual(ids('   ', '').length, 9);
});

check('search-compound-device-and-issue', () => {
  assert.deepEqual(ids('iphone 13 battery', ''), ['apple-iphone-13']);
  assert.deepEqual(ids('iphone13 battery', ''), ['apple-iphone-13']);
  assert.deepEqual(ids('iphone charging', ''), ['apple-iphone-13']);
  assert.deepEqual(ids('macbook battery', ''), ['apple-macbook-air-m1']);
  assert.deepEqual(ids('pixel7 screen', ''), ['google-pixel-7']);
  const mac = getSuggestions(DEVICES, 'macbook battery', 5);
  assert.ok(mac.some((x) => x.kind === 'device' && x.deviceId === 'apple-macbook-air-m1'));
  assert.ok(mac.some((x) => x.kind === 'problem' && x.problemId === 'p-mba-m1-battery'));
  const iphone = getSuggestions(DEVICES, 'iphone 13 battery', 5);
  assert.ok(iphone.some((x) => x.problemId === 'p-iphone13-battery'));
});

check('search-category-filter-pure', () => {
  assert.equal(filterByCategory(DEVICES, 'phones').length, 3);
  assert.equal(filterByCategory(DEVICES, '').length, 9);
  assert.deepEqual(filterByCategory(null, 'phones'), []);
});

check('search-suggestions-ranking-and-cap', () => {
  const iphone = getSuggestions(DEVICES, 'iPhone 13', 5);
  assert.equal(iphone[0].kind, 'device');
  assert.equal(iphone[0].deviceId, 'apple-iphone-13');
  const battery = getSuggestions(DEVICES, 'battery', 5);
  assert.equal(battery.length, 5);
  assert.ok(battery.some((item) => item.kind === 'problem' && item.problemId));
  const charge = getSuggestions(DEVICES, 'wont charge', 5);
  const iphonePort = charge.find((item) => item.problemId === 'p-iphone13-port');
  assert.ok(iphonePort);
  assert.equal(iphonePort.deviceId, 'apple-iphone-13');
  assert.equal(getSuggestions(DEVICES, 'battery', 2).length, 2);
  assert.deepEqual(getSuggestions(DEVICES, 'zzzzzz', 5), []);
  assert.deepEqual(getSuggestions(DEVICES, '', 5), []);
  assert.ok(getSuggestions(DEVICES, 'battery', 50).length <= 5);
});

/* ---------------- Content integrity ---------------- */

check('catalog-integrity', () => {
  assert.deepEqual(CATEGORIES.map((c) => c.id), ['phones', 'laptops', 'headphones']);
  assert.equal(DEVICES.length, 9);
  assert.equal(PROBLEM_COUNT, 33);
  const deviceIds = new Set();
  const problemIds = new Set();
  const severities = new Set(['low', 'medium', 'high']);
  for (const device of DEVICES) {
    assert.ok(!deviceIds.has(device.id), `duplicate device ${device.id}`);
    deviceIds.add(device.id);
    assert.ok(CATEGORIES.some((c) => c.id === device.category), `bad category ${device.category}`);
    assert.ok(device.name && device.brand && device.model && device.tagline);
    assert.ok(Array.isArray(device.aliases) && device.aliases.length > 0, `no aliases ${device.id}`);
    assert.ok(Array.isArray(device.keywords) && device.keywords.length > 0);
    assert.ok(device.problems.length > 0);
    for (const problem of device.problems) {
      assert.ok(!problemIds.has(problem.id), `duplicate problem ${problem.id}`);
      problemIds.add(problem.id);
      assert.ok(problem.title && severities.has(problem.severity), `bad problem ${problem.id}`);
      assert.ok(Array.isArray(problem.aliases));
    }
  }
  for (const key of Object.keys(GUIDES)) {
    assert.ok(problemIds.has(key), `guide key ${key} has no catalog problem`);
  }
});

check('guide-integrity-and-honest-status', () => {
  const guide = getGuide('p-iphone13-port');
  assert.ok(guide);
  assert.ok(GUIDE_STATUSES.includes(guide.status));
  assert.equal(guide.problemId, 'p-iphone13-port');
  assert.equal(guide.deviceId, 'apple-iphone-13');
  // Guard: only change this expectation after human sign-off is recorded in
  // docs/content/verification-register.md (Rules.md §9c, V-1).
  assert.equal(guide.status, 'PENDING_VERIFICATION');
  assert.ok(guide.steps.length >= 5);
  assert.ok(guide.sources.length > 0 && /^https:\/\//.test(guide.sources[0].url));
  assert.ok(guide.safetyWarnings.length > 0 && guide.stopConditions.length > 0);
  assert.ok(guide.expectedResult && guide.unresolved);
  guide.steps.forEach((step, index) => {
    assert.ok(step.title && step.instruction && step.explanation, `step ${index + 1} copy`);
    assert.ok(RISK_LABELS[step.risk], `step ${index + 1} risk`);
    assert.ok(step.outcome && step.stopIf, `step ${index + 1} outcome/stop`);
    assert.ok(step.illustration && step.illustration.kind && step.illustration.caption && step.illustration.alt, `step ${index + 1} illustration`);
  });
  const register = readFileSync(new URL('../docs/content/verification-register.md', import.meta.url), 'utf8');
  if (guide.status === 'VERIFIED') {
    assert.ok(!register.includes('NAME CONFIRMATION REQUIRED'), 'VERIFIED guide needs a named human reviewer');
    assert.ok(!register.includes('(pending)'), 'VERIFIED guide needs a verification date');
  }
});

check('guide-status-wording', () => {
  const pending = { status: 'PENDING_VERIFICATION' };
  const verified = { status: 'VERIFIED' };
  assert.equal(isVerified(pending), false);
  assert.equal(isVerified(verified), true);
  assert.equal(guideStatusShort(pending), 'Pending human verification');
  assert.equal(guideStatusShort(verified), 'Verified by a human reviewer');
  assert.match(guideStatusLong(pending), /not yet checked and approved/);
  assert.match(guideStatusLong(verified), /VERIFIED/);
  assert.equal(guideStatusShort({ status: 'REJECTED' }), 'REJECTED — not approved');
  assert.equal(guideStatusShort(null), 'UNKNOWN — not approved');
  assert.equal(guideStatusRaw({ status: 'PENDING_VERIFICATION' }), 'PENDING VERIFICATION');
  assert.equal(guideStatusRaw(null), 'UNKNOWN');
});

console.log(`phase02-unit-tests: ${passed} passed${process.exitCode ? ', FAILURES' : ''}`);
