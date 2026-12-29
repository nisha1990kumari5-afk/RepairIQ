/**
 * Repair-guide view + step engine (Milestone 2).
 * Data-driven from src/data/guides.js. Steps are real hash links so
 * back/forward, deep links, and refresh all work via the router.
 * Renders only via textContent/createElement.
 */
import { RISK_LABELS } from '../data/guides.js';
import { buildIllustration } from './illustrations.js';
import { guideStatusLong, guideStatusRaw, isVerified } from './status.js';

/** Secondary content: expanded on roomy viewports (>=768 wide AND >=501
 *  tall), collapsed on phones incl. landscape (844x390). Safety content is
 *  NEVER wrapped in this — it stays fully visible. */
const ROOMY = window.matchMedia('(min-width: 768px) and (min-height: 501px)');
const openDisclosures = new Set();
ROOMY.addEventListener('change', () => {
  // Leave disclosures the user opened or closed themselves alone on resize
  // or rotation; only defaults follow the viewport.
  openDisclosures.forEach((d) => {
    if (!d.isConnected) openDisclosures.delete(d);
    else if (!d.dataset.touched) d.open = ROOMY.matches;
  });
});
function disclosure(summaryText, ...nodes) {
  const d = document.createElement('details');
  d.className = 'guide-disclosure';
  d.open = ROOMY.matches;
  const s = document.createElement('summary');
  s.textContent = summaryText;
  s.addEventListener('click', () => { d.dataset.touched = '1'; });
  d.append(s, ...nodes);
  openDisclosures.forEach((prev) => { if (!prev.isConnected) openDisclosures.delete(prev); });
  openDisclosures.add(d);
  return d;
}

const $ = (id) => document.getElementById(id);

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
}

function list(items, cls) {
  const ul = el('ul', cls);
  (items || []).forEach((item) => ul.append(el('li', null, item)));
  return ul;
}

export function guideHash(device, guide, step) {
  const base = `#/devices/${device.category}/${device.id}/problems/${guide.problemId}/guide`;
  return step > 1 ? `${base}/steps/${step}` : base;
}

/** Render the full guide (prep/safety/step) for a 1-based step index. */
export function renderGuide(device, guide, stepIndex) {
  const root = $('guide-root');
  if (!root) return;
  root.replaceChildren();

  const total = Array.isArray(guide.steps) ? guide.steps.length : 0;
  if (total === 0) {
    const title = el('h1', 'guide-title', 'Guide unavailable');
    title.id = 'guide-heading';
    title.tabIndex = -1;
    root.append(title, el('p', null, 'This guide has no steps yet. Go back and pick another problem.'));
    return;
  }
  const stepNo = Math.min(Math.max(1, stepIndex || 1), total);
  const step = guide.steps[stepNo - 1];

  /* Header + verification status (always visible, never hidden). */
  const head = el('header', 'guide-head');
  const back = el('a', 'guide-back', `← Back to ${device.name}`);
  back.href = `#/devices/${device.category}/${device.id}`;
  head.append(back);

  const verified = isVerified(guide);
  const status = el('p', 'guide-status', `Guide status: ${guideStatusLong(guide)}${verified ? '' : ' Safety warnings and stop conditions are shown below.'}`);

  const title = el('h1', 'guide-title', guide.title);
  title.id = 'guide-heading';
  title.tabIndex = -1;
  const sub = el('p', 'guide-sub', `${guide.manufacturer} · ${guide.model}`);
  head.append(status, title, sub, el('p', 'guide-symptom', guide.symptom));
  if (guide.sources && guide.sources[0]) {
    const src = guide.sources[0];
    head.append(el('p', 'guide-source-brief', `Source: ${src.title} (retrieved ${src.retrieved}). Full source details are listed at the end of this guide.`));
  }

  const meta = el('dl', 'guide-meta');
  const overallRisk = guide.steps.some((s) => s.risk === 'technician')
    ? 'Technician level present — see step risk labels'
    : guide.steps.some((s) => s.risk === 'caution')
      ? 'Routine checks with a caution step — see safety below'
      : 'Routine — low risk throughout';
  [['Difficulty', guide.difficulty], ['Risk (overall)', overallRisk]].forEach(([k, v]) => {
    const row = el('div', 'guide-meta-row');
    row.append(el('dt', null, k), el('dd', null, v));
    meta.append(row);
  });
  head.append(meta);
  root.append(head);

  /* Preparation — secondary detail: collapsed on phones, open on desktop.
     Full time estimate lives here so the phone first screen stays short. */
  const prepInner = document.createElement('div');
  prepInner.append(
    el('h2', null, 'Estimated time'), el('p', null, guide.timeNote),
    el('h2', null, 'Tools and materials'), list(guide.tools, 'guide-list'), list(guide.materials, 'guide-list'),
    el('h2', null, 'Prerequisites'), list(guide.prerequisites, 'guide-list')
  );
  const prep = el('section', 'guide-section guide-prep');
  prep.setAttribute('aria-label', 'Before you start — tools and materials');
  prep.append(disclosure('Before you start — tools and materials', prepInner));
  root.append(prep);

  /* Safety — always fully visible above the steps. */
  const safety = el('section', 'guide-section guide-safety');
  safety.setAttribute('aria-labelledby', 'guide-safety-title');
  const safetyTitle = el('h2', null, 'Safety — read before step 1');
  safetyTitle.id = 'guide-safety-title';
  safety.append(safetyTitle, list(guide.safetyWarnings, 'guide-list guide-warnings'));
  if (guide.extraSafetyWarnings && guide.extraSafetyWarnings.length) {
    safety.append(el('h3', null, 'REPAIRIQ safety notes (added by REPAIRIQ, not from the source)'));
    safety.append(list(guide.extraSafetyWarnings, 'guide-list guide-warnings'));
  }
  const stopTitle = el('h3', null, 'Stop conditions — abandon this guide if:');
  safety.append(stopTitle, list(guide.stopConditions, 'guide-list guide-warnings'));
  root.append(safety);

  /* Step engine. */
  const engine = el('section', 'guide-section guide-engine');
  engine.setAttribute('aria-labelledby', 'guide-step-title');
  const progress = el('p', 'guide-progress', `Step ${stepNo} of ${total}`);
  const bar = el('div', 'guide-progressbar');
  bar.setAttribute('role', 'progressbar');
  bar.setAttribute('aria-valuenow', String(stepNo));
  bar.setAttribute('aria-valuemin', '1');
  bar.setAttribute('aria-valuemax', String(total));
  bar.setAttribute('aria-label', `Repair progress, step ${stepNo} of ${total}`);
  const fill = el('span', 'guide-progress-fill');
  fill.style.width = `${Math.round((stepNo / total) * 100)}%`;
  bar.append(fill);

  const stepTitle = el('h2', 'guide-step-title', `${stepNo}. ${step.title}`);
  stepTitle.id = 'guide-step-title';
  stepTitle.tabIndex = -1;
  const risk = el('p', 'guide-risk', `Risk: ${RISK_LABELS[step.risk] || step.risk}`);
  const body = el('p', 'guide-instruction', step.instruction);
  const why = el('p', 'guide-why', step.explanation);
  const stepCopy = el('div', 'guide-step-copy');
  stepCopy.append(progress, bar, stepTitle, risk, body);
  const stepLayout = el('div', 'guide-step-layout');
  stepLayout.append(stepCopy, buildIllustration(step, device.id));
  engine.append(stepLayout, why);

  if (step.tools && step.tools.length) {
    engine.append(el('h3', null, 'Tools for this step'), list(step.tools, 'guide-list'));
  }
  if (step.stopIf) {
    const stop = el('div', 'guide-step-stop');
    stop.append(el('h3', null, 'Stop this step if:'), el('p', null, step.stopIf));
    engine.append(stop);
  }
  const outcome = el('div', 'guide-outcome');
  outcome.dataset.reveal = '';
  outcome.append(el('h3', null, 'Expected outcome'), el('p', null, step.outcome));
  engine.append(outcome);

  /* Step nav: real links (hash) + full step list for keyboard/SR users. */
  const nav = el('nav', 'guide-nav');
  nav.setAttribute('aria-label', 'Guide steps');
  if (stepNo > 1) {
    const prev = el('a', 'btn btn-secondary btn-base', 'Previous step');
    prev.href = guideHash(device, guide, stepNo - 1);
    nav.append(prev);
  }
  if (stepNo < total) {
    const next = el('a', 'btn btn-primary btn-base', 'Next step');
    next.href = guideHash(device, guide, stepNo + 1);
    nav.append(next);
  } else {
    const finish = el('a', 'btn btn-primary btn-base guide-finish', 'Finish Guide');
    finish.href = `#/devices/${device.category}/${device.id}`;
    nav.append(finish);
  }
  engine.append(nav);

  const stepList = el('ol', 'guide-index');
  guide.steps.forEach((s, i) => {
    const li = el('li', i + 1 === stepNo ? 'is-current' : null);
    const a = el('a', null, s.title);
    a.href = guideHash(device, guide, i + 1);
    if (i + 1 === stepNo) a.setAttribute('aria-current', 'step');
    li.append(a);
    stepList.append(li);
  });
  engine.append(disclosure('All steps', stepList));
  root.append(engine);

  /* Completion / escalation on the final step. Keep the finish action after
     this information so it cannot be used as a substitute for reading it. */
  if (stepNo === total) {
    const done = el('section', 'guide-section guide-completion');
    const result = el('div', 'guide-completion-result');
    result.append(
      el('h2', null, 'Expected result'),
      el('p', null, guide.expectedResult)
    );
    const escalation = el('div', 'guide-completion-escalation');
    escalation.append(
      el('h3', null, 'If the problem remains'),
      el('p', null, guide.unresolved)
    );
    done.append(result, escalation, nav);
    root.append(done);
  }

  (guide.notes || []).forEach((noteData) => {
    const note = el('section', 'guide-section guide-note');
    note.append(disclosure(noteData.title, el('p', null, noteData.body)));
    root.append(note);
  });

  /* Sources + status footer. */
  const foot = el('section', 'guide-section guide-sources');
  const srcList = el('ul', 'guide-list');
  guide.sources.forEach((s) => {
    const li = el('li');
    const a = el('a', null, `${s.title} (opens in new tab)`);
    a.href = s.url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    li.append(a, el('span', null, ` — ${s.supports} (retrieved ${s.retrieved})`));
    srcList.append(li);
  });
  foot.append(disclosure('Sources', srcList, el('p', 'guide-status-line', `Status: ${guideStatusRaw(guide)} · Attempt repairs at your own risk. Consult a professional if unsure.`)));
  root.append(foot);
}
