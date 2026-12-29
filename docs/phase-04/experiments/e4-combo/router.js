/**
 * Hash router. Static-hosting safe: no server routing, works from file://
 * and any static path.
 *
 * Route contract:
 *   #/                                                      home
 *   #/<section-id>                                          home + scroll to section
 *   #/devices/<category>/<device-id>                        device view
 *   #/devices/<category>/<device-id>/problems/<problem-id>  problem view
 *   #/.../problems/<problem-id>/guide                       guide (when one exists)
 *   #/.../guide/steps/<n>                                   guide at step n (1-based)
 *   anything else                                           not-found view
 */
import { CATEGORIES, DEVICES } from '../data/catalog.js';
import { getGuide } from '../data/guides.js';
import { getDiagnostic } from '../data/diagnostics.js';
import { renderGuide, guideHash } from './guide.js';
import { renderDiagnostic, diagnosticHash } from './diagnostic.js';
import { renderPhoto, photoHash, releasePhoto } from './photo.js';
import { refreshReveals } from './motion.js';
import { SECTION_IDS } from './routes.js';
import {
  diagnosticStatusShort,
  guideStatusLong,
  guideStatusShort,
  isVerified
} from './status.js';

const $ = (id) => document.getElementById(id);

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
}

function deviceByRoute(category, deviceId) {
  if (!CATEGORIES.some((c) => c.id === category)) return null;
  const device = DEVICES.find((d) => d.id === deviceId);
  return device && device.category === category ? device : null;
}

export function problemHash(device, problem) {
  return `#/devices/${device.category}/${device.id}/problems/${problem.id}`;
}

function showView(name, animate = true) {
  const home = $('home-view');
  const deviceView = $('device-view');
  const problemView = $('problem-view');
  const guideView = $('guide-view');
  const notFound = $('notfound-view');
  if (home) home.hidden = name !== 'home';
  if (deviceView) deviceView.hidden = name !== 'device';
  if (problemView) problemView.hidden = name !== 'problem';
  if (guideView) guideView.hidden = name !== 'guide';
  if (notFound) notFound.hidden = name !== 'notfound';
  // Route-enter transition on view changes only — not on step-to-step
  // moves within the same guide (step change already scrolls + focuses).
  const shown = { home, device: deviceView, problem: problemView, guide: guideView, notfound: notFound }[name];
  if (shown) {
    shown.classList.remove('route-enter');
    if (animate) {
      void shown.offsetWidth; // reflow so animation restarts on back/forward
      shown.classList.add('route-enter');
    }
  }
  refreshReveals(document);
}

function focusHeading(id) {
  const node = document.getElementById(id);
  if (node) node.focus({ preventScroll: true });
}

function renderDevice(device) {
  const root = $('device-root');
  if (!root) return;
  root.replaceChildren();
  const category = CATEGORIES.find((c) => c.id === device.category);
  const guideCount = device.problems.filter((p) => getGuide(p.id)).length;

  const back = el('a', 'guide-back', '← All devices');
  back.href = '#/';
  const title = el('h1', 'device-view-title', device.name);
  title.id = 'device-heading';
  title.tabIndex = -1;
  root.append(
    back,
    title,
    el('p', 'device-view-model', `${device.brand} — ${device.model}`),
    el('p', 'device-view-tagline', device.tagline || '')
  );
  if (category) root.append(el('p', 'micro-label', `${category.label} · ${device.problems.length} listed problem${device.problems.length === 1 ? '' : 's'}`));

  const summary = guideCount > 0
    ? `Guide available for ${guideCount} of ${device.problems.length} listed problems (${guideStatusShort(getGuide(device.problems.find((p) => getGuide(p.id)).id))}).`
    : 'No step-by-step guides are available for this device yet. The issues below are catalogue listings, not repair instructions.';
  root.append(el('p', 'device-view-notice', summary));

  const listTitle = el('h3', null, 'Problems');
  listTitle.id = 'device-problems-title';
  root.append(listTitle);

  const list = el('ul', 'device-problem-list');
  device.problems.forEach((problem) => {
    const guide = getGuide(problem.id);
    const li = el('li', 'device-problem');
    const level = ['low', 'medium', 'high'].includes(problem.severity) ? problem.severity : 'medium';
    const titleLink = el('a', 'problem-link problem-title', problem.title);
    titleLink.href = problemHash(device, problem);
    const sev = el('span', `sev sev-${level}`, level.charAt(0).toUpperCase() + level.slice(1));
    const top = el('div', 'device-problem-top');
    top.append(titleLink, sev);
    const bottom = el('div', 'device-problem-bottom');
    if (guide) {
      const open = el('a', 'btn btn-primary btn-base', 'Open guide');
      open.href = guideHash(device, guide, 1);
      bottom.append(open, el('span', 'guide-status-chip', guideStatusShort(guide)));
    } else {
      bottom.append(el('span', 'guide-status-chip', 'No guide available yet'));
    }
    li.append(top, bottom);
    list.append(li);
  });
  root.append(list);
}

function addDiagAction(actions, device, problem, flow) {
  const start = el('a', 'btn btn-secondary btn-base', 'Start troubleshooting');
  start.href = diagnosticHash(device, problem, []);
  const photo = el('a', 'btn btn-secondary btn-base', 'Photo check (optional)');
  photo.href = photoHash(device, problem);
  actions.append(start, photo, el('span', 'guide-status-chip', `Guided questions: ${diagnosticStatusShort(flow)}`));
}

function renderProblem(device, problem, guide, missingPhoto) {
  const root = $('problem-root');
  if (!root) return;
  root.replaceChildren();
  const category = CATEGORIES.find((c) => c.id === device.category);
  const level = ['low', 'medium', 'high'].includes(problem.severity) ? problem.severity : 'medium';

  const back = el('a', 'guide-back', `← Back to ${device.name}`);
  back.href = `#/devices/${device.category}/${device.id}`;
  const crumb = el('p', 'micro-label', `${category ? category.label : device.category} · ${device.name}`);
  const title = el('h1', 'device-view-title', problem.title);
  title.id = 'problem-heading';
  title.tabIndex = -1;
  root.append(back, crumb, title);

  const meta = el('p', 'problem-meta');
  meta.append(el('span', `sev sev-${level}`, `Severity: ${level}`));
  root.append(meta);

  const flow = getDiagnostic(problem.id);
  const panel = el('section', 'guide-section problem-guidance');
  panel.setAttribute('aria-label', 'Guidance for this problem');
  if (guide) {
    const status = el('p', 'guide-status', `Guide status: ${guideStatusLong(guide)}`);
    const copy = el('p', 'problem-symptom', guide.symptom);
    const actions = el('div', 'problem-actions');
    const open = el('a', 'btn btn-primary btn-base', 'Open step-by-step guide');
    open.href = guideHash(device, guide, 1);
    actions.append(open);
    if (flow) addDiagAction(actions, device, problem, flow);
    if (!isVerified(guide)) {
      actions.append(el('span', 'guide-status-chip', 'Safety warnings and stop conditions are shown before step 1.'));
    }
    panel.append(el('h3', null, guide.title), status, copy, actions);
  } else {
    const actions = el('div', 'problem-actions');
    const backDevice = el('a', 'btn btn-secondary btn-base', `Back to ${device.name} issues`);
    backDevice.href = `#/devices/${device.category}/${device.id}`;
    const browse = el('a', 'btn btn-secondary btn-base', 'Browse all devices');
    browse.href = '#/';
    actions.append(backDevice, browse);
    if (flow) addDiagAction(actions, device, problem, flow);
    panel.append(
      el('h3', null, 'No guide available yet'),
      el('p', null, `RepairIQ does not have a step-by-step guide for “${problem.title}” on ${device.name} yet. No repair instructions are shown here because none have been prepared and reviewed for this problem.`),
      el('p', null, 'Do not substitute instructions written for a different device or model.'),
      actions
    );
  }
  if (!flow) panel.append(el('p', null, 'No guided diagnostic questions yet.'));
  if (missingPhoto) panel.append(el('p', null, 'No photo-based checks for this problem yet.'));
  root.append(panel);

  const available = device.problems
    .map((p) => ({ problem: p, guide: getGuide(p.id) }))
    .filter((entry) => entry.guide && entry.problem.id !== problem.id);
  if (available.length) {
    const more = el('section', 'guide-section problem-other');
    more.append(el('h3', null, guide ? `Other guides on ${device.name}` : `Guides available on ${device.name}`));
    const ul = el('ul', 'guide-list');
    available.forEach((entry) => {
      const li = el('li');
      const link = el('a', null, entry.problem.title);
      link.href = guideHash(device, entry.guide, 1);
      li.append(link, document.createTextNode(` — ${guideStatusShort(entry.guide)}`));
      ul.append(li);
    });
    more.append(ul);
    root.append(more);
  }
}

/** Parse location.hash into a route. Returns {name, ...} — never throws. */
export function parseRoute(hash) {
  let raw = (hash || '').replace(/^#\/?/, '');
  try {
    raw = decodeURIComponent(raw);
  } catch (err) {
    return { name: 'notfound' };
  }
  const parts = raw.split('/').filter(Boolean);
  if (parts.length === 0) return { name: 'home' };
  if (parts.length === 1 && SECTION_IDS.includes(parts[0])) return { name: 'section', id: parts[0] };
  if (parts[0] === 'devices' && parts.length >= 3) {
    const device = deviceByRoute(parts[1], parts[2]);
    if (!device) return { name: 'notfound' };
    if (parts.length === 3) return { name: 'device', device };
    if (parts[3] === 'problems' && parts.length >= 5) {
      const problem = device.problems.find((p) => p.id === parts[4]);
      if (!problem) return { name: 'notfound' };
      const guide = getGuide(problem.id);
      if (parts.length === 5) return { name: 'problem', device, problem, guide: guide || null };
      if (parts[5] === 'diagnose') {
        const diagnostic = getDiagnostic(problem.id);
        if (!diagnostic) return { name: 'problem', device, problem, guide: guide || null, missingDiagnostic: true };
        return { name: 'diagnostic', device, problem, guide: guide || null, diagnostic, trail: parts.slice(6) };
      }
      if (parts[5] === 'photo') {
        if (parts.length !== 6) return { name: 'notfound' };
        const flow = getDiagnostic(problem.id);
        return flow
          ? { name: 'photo', device, problem, guide: guide || null, flow }
          : { name: 'problem', device, problem, guide: guide || null, missingPhoto: true };
      }
      if (parts[5] !== 'guide') return { name: 'notfound' };
      // No published guide: render the honest problem state instead of a guide.
      if (!guide) return { name: 'problem', device, problem, guide: null, missingGuide: true };
      let step = 1;
      if (parts.length === 6) step = 1;
      else if (parts.length === 7 && parts[6] === 'steps') step = 1;
      else if (parts.length === 8 && parts[6] === 'steps') {
        step = Number.parseInt(parts[7], 10);
        if (!Number.isFinite(step)) step = 1;
      } else return { name: 'notfound' };
      return { name: 'guide', device, guide, step };
    }
  }
  return { name: 'notfound' };
}

const ROUTE_TITLES = {
  home: 'RepairIQ — Device repair help in 3 steps',
  device: (d) => `${d.name} problems — RepairIQ`,
  problem: (d, p) => `${p.title} — ${d.name} — RepairIQ`,
  guide: (g) => `${g.title} — RepairIQ`,
  photo: (d, p) => `Photo check — ${p.title} — RepairIQ`,
  notfound: 'Page not found — RepairIQ'
};

let lastRouteName = null;
let lastGuideProblemId = null;
let lastDiagnosticProblemId = null;

export function route() {
  const r = parseRoute(window.location.hash);
  if (r.name !== 'photo') releasePhoto();
  const prevName = lastRouteName;
  lastRouteName = r.name;
  const sameDiagnostic = r.name === 'diagnostic' && prevName === 'diagnostic' &&
    lastDiagnosticProblemId === r.problem.id;
  lastDiagnosticProblemId = r.name === 'diagnostic' ? r.problem.id : null;
  if (r.name !== 'diagnostic') {
    const live = $('diag-live');
    if (live) {
      clearTimeout(live._announceTimer);
      live.textContent = '';
    }
  }
  if (r.name === 'home' || r.name === 'section') {
    const isInitial = prevName === null;
    if (prevName !== null && prevName !== 'home' && prevName !== 'section') {
      window.dispatchEvent(new CustomEvent('repairiq:reset-search'));
    }
    showView('home');
    document.title = ROUTE_TITLES.home;
    if (r.name === 'section') {
      // Legacy #main (skip-link href) is a home alias, never a view switch.
      if (r.id === 'main') { window.scrollTo(0, 0); focusHeading('hero-title'); return; }
      const target = $(r.id);
      // Instant jump — never force smooth scrolling (Milestone 3 rule).
      if (target) {
        target.scrollIntoView({ behavior: 'auto', block: 'start' });
        // Move focus to the section so keyboard/SR users land on it.
        if (!target.hasAttribute('tabindex')) target.tabIndex = -1;
        target.focus({ preventScroll: true });
      }
    } else {
      window.scrollTo(0, 0);
      // Back/forward from a device/guide/404 to home must not drop focus
      // to <body>; initial page load is left alone.
      if (!isInitial) focusHeading('hero-title');
    }
    return;
  }
  if (r.name === 'device') {
    renderDevice(r.device);
    showView('device');
    document.title = ROUTE_TITLES.device(r.device);
    window.scrollTo(0, 0);
    focusHeading('device-heading');
    return;
  }
  if (r.name === 'problem') {
    if (r.missingGuide || r.missingDiagnostic || r.missingPhoto) {
      const canonical = problemHash(r.device, r.problem);
      if (window.location.hash !== canonical) history.replaceState(null, '', canonical);
    }
    renderProblem(r.device, r.problem, r.guide, r.missingPhoto);
    showView('problem');
    document.title = ROUTE_TITLES.problem(r.device, r.problem);
    window.scrollTo(0, 0);
    focusHeading('problem-heading');
    return;
  }
  if (r.name === 'diagnostic') {
    renderDiagnostic(r.device, r.problem, r.guide, r.diagnostic, r.trail);
    showView('problem', !sameDiagnostic);
    document.title = `Guided troubleshooting — ${r.problem.title} — RepairIQ`;
    const stateHeading = $('diag-state-heading');
    if (stateHeading) {
      if (sameDiagnostic) stateHeading.scrollIntoView({ behavior: 'auto', block: 'start' });
      stateHeading.focus({ preventScroll: true });
    } else {
      window.scrollTo(0, 0);
      focusHeading('problem-heading');
    }
    return;
  }
  if (r.name === 'photo') {
    renderPhoto(r.device, r.problem, r.flow);
    showView('problem');
    document.title = ROUTE_TITLES.photo(r.device, r.problem);
    window.scrollTo(0, 0);
    focusHeading('photo-heading');
    return;
  }
  if (r.name === 'guide') {
    // Canonicalize out-of-range or /steps/1 hashes to the step actually shown.
    const total = Array.isArray(r.guide.steps) ? r.guide.steps.length : 0;
    const clamped = total > 0 ? Math.min(Math.max(1, r.step || 1), total) : 1;
    const canonical = guideHash(r.device, r.guide, clamped);
    if (window.location.hash !== canonical) history.replaceState(null, '', canonical);
    const sameGuide = prevName === 'guide' && lastGuideProblemId === r.guide.problemId;
    lastGuideProblemId = r.guide.problemId;
    renderGuide(r.device, r.guide, r.step);
    showView('guide', !sameGuide);
    document.title = ROUTE_TITLES.guide(r.guide);
    // Step-to-step navigation: jump straight to the new step heading
    // (instant, offset for the sticky header) so the instruction and
    // diagram are on screen — never reset to the top of the guide.
    const stepTitle = document.querySelector('.guide-step-title');
    if (sameGuide && stepTitle) {
      stepTitle.scrollIntoView({ behavior: 'auto', block: 'start' });
      stepTitle.focus({ preventScroll: true });
    } else {
      window.scrollTo(0, 0);
      focusHeading('guide-heading');
    }
    return;
  }
  lastGuideProblemId = null;
  showView('notfound');
  document.title = ROUTE_TITLES.notfound;
  window.scrollTo(0, 0);
  focusHeading('notfound-heading');
}

/** Navigate by assigning the hash (creates a history entry). */
export function navigate(hash) {
  if (window.location.hash === hash) route();
  else window.location.hash = hash;
}

export function navigateToDevice(device) {
  navigate(`#/devices/${device.category}/${device.id}`);
}

export function initRouter() {
  if (!$('home-view')) return;
  // Skip link: no hash/history change; focus + instant-scroll the active view's heading.
  document.querySelector('.skip-link')?.addEventListener('click', (event) => {
    event.preventDefault();
    const id = !$('guide-view').hidden ? 'guide-heading'
      : !$('problem-view').hidden ? 'problem-heading'
        : !$('device-view').hidden ? 'device-heading'
          : !$('notfound-view').hidden ? 'notfound-heading' : 'hero-title';
    const node = $(id);
    if (!node) return;
    node.scrollIntoView({ behavior: 'auto', block: 'start' });
    if (!node.hasAttribute('tabindex')) node.tabIndex = -1;
    node.focus({ preventScroll: true });
  });
  window.addEventListener('hashchange', route);
  route();
}
