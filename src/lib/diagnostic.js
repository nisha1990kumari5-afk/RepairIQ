/**
 * Interactive diagnostic view renderer (Phase 03).
 * Renders into the shared #problem-view/#problem-root shell. The URL answer
 * trail is the single state source; nothing is persisted.
 */
import { stepDiagnostic } from './diagnostic-engine.js';
import { guideHash } from './guide.js';
import { diagnosticStatusLong } from './status.js';

const $ = (id) => document.getElementById(id);
const LABELS = {
  stop: 'Stop',
  service: 'Service',
  check: 'Safe check',
  resolved: 'Resolved',
  info: 'Info',
  limited: 'Limited'
};

function h(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
}

function a(cls, text, href) {
  const n = h('a', cls, text);
  n.href = href;
  return n;
}

function announce(text) {
  const live = $('diag-live');
  if (!live) return;
  clearTimeout(live._announceTimer);
  live.textContent = '';
  live._announceTimer = setTimeout(() => { live.textContent = text; }, 0);
}

export function diagnosticHash(device, problem, trail = []) {
  const base = `#/devices/${device.category}/${device.id}/problems/${problem.id}/diagnose`;
  return trail.length ? `${base}/${trail.join('/')}` : base;
}

function actions(device, problem, guide, outcome, url) {
  const row = h('div', 'problem-actions');
  const withGuide = Boolean(outcome && outcome.guide && guide);
  if (withGuide) row.append(a('btn btn-primary btn-base', 'Open step-by-step guide', guideHash(device, guide, 1)));
  row.append(
    a(`btn ${withGuide ? 'btn-secondary' : 'btn-primary'} btn-base`, 'Restart questions', diagnosticHash(device, problem, [])),
    a('btn btn-secondary btn-base', 'Back to problem page', url)
  );
  return row;
}

function reviewList(device, problem, answered) {
  const section = h('section', 'guide-section');
  section.setAttribute('aria-label', 'Your answers so far');
  section.append(h('h3', null, 'Your answers so far'));
  const ol = h('ol', 'guide-list');
  answered.forEach((entry, index) => {
    const li = h('li');
    const change = a('problem-link', 'Change',
      diagnosticHash(device, problem, answered.slice(0, index).map((x) => x.id)));
    change.setAttribute('aria-label', `Change answer ${index + 1}: ${entry.question}`);
    li.append(entry.question, h('br'), `Your answer: ${entry.label} `, change);
    ol.append(li);
  });
  section.append(ol);
  return section;
}

export function renderDiagnostic(device, problem, guide, flow, trail = []) {
  const root = $('problem-root');
  if (!root) return;
  root.replaceChildren();

  const result = stepDiagnostic(flow, trail);
  const url = `#/devices/${device.category}/${device.id}/problems/${problem.id}`;
  const title = h('h1', 'device-view-title', flow.title);
  title.id = 'problem-heading';
  title.tabIndex = -1;
  const source = h('p', 'guide-source-brief', `Source: ${flow.source}`);
  root.append(
    a('guide-back', `← Back to ${problem.title}`, url),
    title,
    h('p', 'guide-status', `Diagnostic status: ${diagnosticStatusLong(flow)}`)
  );

  const panel = h('section', 'guide-section');
  panel.setAttribute('aria-labelledby', 'diag-state-heading');
  const heading = h('h2', 'diag-q');
  heading.id = 'diag-state-heading';
  heading.tabIndex = -1;

  if (result.state === 'invalid') {
    heading.textContent = 'This diagnostic link is not valid';
    panel.append(
      heading,
      h('p', 'guide-why', 'These answers do not match this flow, so no result is shown. Restart the questions or return to the problem page. Nothing was saved.'),
      actions(device, problem, guide, null, url)
    );
    root.append(panel, source);
    announce('Diagnostic link is not valid.');
    return;
  }

  const done = result.state === 'outcome';
  const progress = h('p', 'guide-progress', '');

  if (!done) {
    const q = result.question;
    const max = result.max || 1;
    const stepNo = result.answered.length + 1;
    heading.textContent = q.text;
    progress.textContent = `Question ${stepNo} of up to ${max}`;
    panel.append(progress, heading);
    if (q.help) panel.append(h('p', 'guide-why', q.help));
    if (q.stop) {
      const stop = h('div', 'guide-step-stop');
      stop.append(h('p', null, `Stop if: ${q.stop}`));
      panel.append(stop);
    }

    const form = h('form');
    const options = h('fieldset', 'diag-opts');
    options.setAttribute('aria-labelledby', heading.id);
    options.append(h('legend', 'sr-only', 'Choose one answer'));
    q.answers.forEach((ans) => {
      const label = h('label', 'diag-opt');
      const input = h('input');
      input.type = 'radio';
      input.name = 'diag-answer';
      input.value = ans[0];
      label.append(input, h('span', null, ans[1]));
      options.append(label);
    });
    const error = h('p', 'diag-err', 'Choose an answer to continue.');
    error.id = 'diag-error';
    error.setAttribute('role', 'alert');
    error.hidden = true;
    const nav = h('div', 'problem-actions');
    if (result.trail.length) {
      nav.append(a('btn btn-secondary btn-base', 'Back', diagnosticHash(device, problem, result.trail.slice(0, -1))));
    }
    const submit = h('button', 'btn btn-primary btn-base', 'Continue');
    submit.type = 'submit';
    nav.append(submit);
    if (result.trail.length) {
      nav.append(a('btn btn-secondary btn-base', 'Restart', diagnosticHash(device, problem, [])));
    }
    form.append(options, error, nav);
    form.addEventListener('change', () => {
      error.hidden = true;
      options.removeAttribute('aria-describedby');
    });
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const picked = form.querySelector('input:checked');
      if (!picked) {
        error.hidden = false;
        options.setAttribute('aria-describedby', 'diag-error');
        const first = form.querySelector('input');
        if (first) first.focus();
        return;
      }
      error.hidden = true;
      window.location.hash = diagnosticHash(device, problem, [...result.trail, picked.value]);
    });
    panel.append(form);
    announce(`Question ${stepNo} of up to ${max}`);
  } else {
    const outcome = result.outcome;
    const kind = LABELS[outcome.kind] || outcome.kind;
    heading.textContent = outcome.title;
    heading.setAttribute('aria-describedby', 'diag-outcome-body');
    const box = h('div', `guide-outcome diag-${outcome.kind}`);
    const body = h('p', null, outcome.body);
    body.id = 'diag-outcome-body';
    box.append(h('p', 'micro-label', kind), body);
    progress.textContent = `Result after ${result.answered.length} answer${result.answered.length === 1 ? '' : 's'}`;
    panel.append(progress, heading, box, actions(device, problem, guide, outcome, url));
    announce(`Outcome: ${kind}`);
  }

  root.append(panel, source);
  if (result.answered.length) root.append(reviewList(device, problem, result.answered));
}
