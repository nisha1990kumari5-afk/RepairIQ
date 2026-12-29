/**
 * DOM wiring: theme, mobile menu, category tabs, and device cards.
 * Search lives in search-ui.js.
 * Everything renders via textContent/createElement — no raw HTML injection.
 */
import { CATEGORIES, DEVICES, CATALOG_NOTICE } from '../data/catalog.js';
import { getGuide } from '../data/guides.js';
import { searchDevices, normalize } from './search.js';
import { initSearch } from './search-ui.js';
import { navigateToDevice } from './router.js';
import iphone13HeroUrl from '../assets/images/iphone13-hero.webp?url';
import galaxys23HeroUrl from '../assets/images/galaxys23-hero.webp?url';
import xps13HeroUrl from '../assets/images/xps13-hero.webp?url';
import airpods2HeroUrl from '../assets/images/airpods2-hero.webp?url';
import t14HeroUrl from '../assets/images/t14-hero.webp?url';

const SVG_NS = 'http://www.w3.org/2000/svg';
const MAX_QUERY = 80;
const THEME_KEY = 'repairiq-theme';
const MOBILE = window.matchMedia('(max-width: 767px)');

const state = { categoryId: CATEGORIES[0].id, query: '', queryLabel: '', searchAll: false };
let lastCategoryId = CATEGORIES[0].id;
const el = {};
let tabs = [];

const $ = (id) => document.getElementById(id);

function cacheElements() {
  el.themeToggle = $('theme-toggle');
  el.menuToggle = $('menu-toggle');
  el.siteNav = $('site-nav');
  el.tablist = $('category-tabs');
  el.allTab = $('tab-all');
  el.catalogNotice = $('catalog-notice');
  el.panel = $('device-panel');
  el.status = $('browse-status');
  el.browseClear = $('browse-clear');
  el.grid = $('device-grid');
  el.empty = $('empty-state');
  el.emptyTitle = $('empty-title');
  el.emptyClear = $('empty-clear');
  el.form = $('hero-search');
  el.input = $('search-input');
  el.clear = $('search-clear');
  el.listbox = $('search-suggestions');
}

/* ---------------- Theme ---------------- */

function initTheme() {
  const btn = el.themeToggle;
  if (!btn) return;
  const meta = document.querySelector('meta[name="theme-color"]');

  let userPinned = false;
  try {
    userPinned = Boolean(localStorage.getItem(THEME_KEY));
  } catch (err) {
    /* storage unavailable — system preference stays authoritative */
  }

  // Static accessible name "Dark theme"; aria-pressed reflects current state.
  const apply = (theme) => {
    const dark = theme === 'dark';
    document.documentElement.setAttribute('data-theme', theme);
    btn.setAttribute('aria-pressed', String(dark));
    if (meta) meta.setAttribute('content', dark ? '#171A17' : '#F4F0E8');
    requestAnimationFrame(() => window.dispatchEvent(new CustomEvent('repairiq:theme-change')));
  };

  apply(document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');

  // No stored preference → follow the OS scheme live until the user picks one.
  const systemDark = window.matchMedia('(prefers-color-scheme: dark)');
  const onSystemChange = (event) => {
    if (userPinned) return;
    apply(event.matches ? 'dark' : 'light');
  };
  systemDark.addEventListener('change', onSystemChange);

  btn.addEventListener('click', () => {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    userPinned = true;
    apply(next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch (err) {
      /* storage unavailable — theme still applies for this visit */
    }
  });
}

/* ---------------- Mobile menu ---------------- */

/* Indicator bars animate transform only: 100px base width, translateX + scaleX. */
function placeBar(node, left, width) {
  node.style.transform = `translateX(${left}px) scaleX(${width / 100})`;
}

function initMenu() {
  const toggle = el.menuToggle;
  const nav = el.siteNav;
  if (!toggle || !nav) return;

  // Animated nav indicator: tracks the hovered/active link underline.
  const indicator = nav.querySelector('.nav-indicator');
  const links = Array.from(nav.querySelectorAll('.nav-link'));
  const moveIndicator = (link) => {
    if (!indicator || !link) { if (indicator) indicator.classList.remove('is-on'); return; }
    placeBar(indicator, link.offsetLeft + 12, link.offsetWidth - 24);
    indicator.classList.add('is-on');
  };
  links.forEach((link) => {
    link.addEventListener('pointerenter', () => moveIndicator(link));
    link.addEventListener('focus', () => moveIndicator(link));
  });
  nav.addEventListener('pointerleave', () => {
    const current = links.find((l) => l === document.activeElement);
    if (current) moveIndicator(current); else if (indicator) indicator.classList.remove('is-on');
  });

  const isOpen = () => toggle.getAttribute('aria-expanded') === 'true';

  const setOpen = (open, moveFocus) => {
    if (MOBILE.matches) {
      nav.classList.toggle('is-open', open);
      nav.hidden = !open;
    }
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    if (open) {
      const first = nav.querySelector('a');
      if (first) first.focus();
    } else if (moveFocus) {
      toggle.focus();
    }
  };

  const syncViewport = () => {
    if (MOBILE.matches) {
      setOpen(false, false);
    } else {
      nav.classList.remove('is-open');
      nav.hidden = false;
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open menu');
    }
  };

  syncViewport();
  MOBILE.addEventListener('change', syncViewport);

  toggle.addEventListener('click', () => setOpen(!isOpen(), false));

  nav.addEventListener('click', (event) => {
    const link = event.target.closest('a');
    if (link && MOBILE.matches) {
      // Same-hash link: no hashchange will move focus, and hiding the nav
      // would strand it — return focus to the toggle.
      const sameHash = link.hash && link.hash === window.location.hash;
      setOpen(false, false);
      if (sameHash) toggle.focus();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isOpen()) setOpen(false, true);
  });

  document.addEventListener('click', (event) => {
    if (!isOpen()) return;
    if (nav.contains(event.target) || toggle.contains(event.target)) return;
    setOpen(false, false);
  });
}

/* ---------------- Category tabs ---------------- */

function selectTab(tab) {
  tabs.forEach((candidate) => {
    const on = candidate === tab;
    candidate.setAttribute('aria-selected', String(on));
    candidate.tabIndex = on ? 0 : -1;
    candidate.classList.toggle('is-active', on);
  });
  const category = tab.dataset.category ?? '';
  if (category) {
    state.categoryId = category;
    lastCategoryId = category;
    state.searchAll = false;
    if (el.allTab) el.allTab.hidden = true;
  } else {
    state.categoryId = '';
    state.searchAll = true;
  }
  if (el.panel) el.panel.setAttribute('aria-labelledby', tab.id);
  const ink = el.tablist && el.tablist.querySelector('.tab-ink');
  if (ink) placeBar(ink, tab.offsetLeft + 4, tab.offsetWidth - 8);
  render();
}

function initTabs() {
  if (!el.tablist) return;
  tabs = Array.from(el.tablist.querySelectorAll('[role="tab"]'));
  const ink = el.tablist.querySelector('.tab-ink');
  const moveInk = (tab) => {
    if (ink && tab) placeBar(ink, tab.offsetLeft + 4, tab.offsetWidth - 8);
  };
  const initial = tabs.find((t) => t.getAttribute('aria-selected') === 'true') || tabs[0];
  requestAnimationFrame(() => moveInk(initial));
  window.addEventListener('resize', () => {
    const active = tabs.find((t) => t.getAttribute('aria-selected') === 'true');
    moveInk(active);
  }, { passive: true });
  tabs.forEach((tab) => {
    tab.addEventListener('click', () => selectTab(tab));
    tab.addEventListener('keydown', (event) => {
      const visible = tabs.filter((t) => !t.hidden);
      const at = visible.indexOf(tab);
      let target = -1;
      if (event.key === 'ArrowRight') target = (at + 1) % visible.length;
      else if (event.key === 'ArrowLeft') target = (at - 1 + visible.length) % visible.length;
      else if (event.key === 'Home') target = 0;
      else if (event.key === 'End') target = visible.length - 1;
      if (at >= 0 && target >= 0) {
        event.preventDefault();
        selectTab(visible[target]);
        visible[target].focus();
      }
    });
  });
}

/* ---------------- Rendering ---------------- */

function arrowIcon() {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('width', '14');
  svg.setAttribute('height', '14');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(SVG_NS, 'path');
  path.setAttribute('d', 'M5 12h14M13 6l6 6-6 6');
  svg.append(path);
  return svg;
}

function deviceCard(device) {
  const item = document.createElement('li');
  item.className = 'device-card-item';

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'device-card';
  button.dataset.deviceId = device.id;

  // Device photo (where available)
  const photoMap = {
    'apple-iphone-13': iphone13HeroUrl,
    'samsung-galaxy-s23': galaxys23HeroUrl,
    'dell-xps-13': xps13HeroUrl,
    'apple-airpods-pro-2': airpods2HeroUrl,
    'lenovo-thinkpad-t14': t14HeroUrl,
  };
  const photoUrl = photoMap[device.id];
  if (photoUrl) {
    const img = document.createElement('img');
    img.className = 'card-photo';
    img.src = photoUrl;
    img.alt = `${device.name} — product photograph`;
    img.loading = 'lazy';
    button.append(img);
    button.classList.add('has-photo');
  }

  const brand = document.createElement('span');
  brand.className = 'card-brand';
  brand.textContent = `${device.brand} · ${CATEGORIES.find((c) => c.id === device.category)?.label ?? ''}`;

  const name = document.createElement('span');
  name.className = 'card-name';
  name.textContent = device.name;

  const meta = document.createElement('span');
  meta.className = 'card-meta';
  const count = device.problems.length;
  const guides = device.problems.filter((p) => getGuide(p.id)).length;
  meta.textContent = `${count} listed issue${count === 1 ? '' : 's'}${guides ? ` · ${guides} guide${guides === 1 ? '' : 's'}` : ''}`;

  const chips = document.createElement('span');
  chips.className = 'card-chips';
  device.problems.slice(0, 3).forEach((problem) => {
    const chip = document.createElement('span');
    chip.className = 'chip';
    chip.textContent = problem.title;
    chips.append(chip);
  });

  const cta = document.createElement('span');
  cta.className = 'card-cta';
  cta.append('View issues', arrowIcon());

  button.append(brand, name, meta, chips, cta);
  item.append(button);
  return item;
}

function emptyMessage() {
  const category = CATEGORIES.find((c) => c.id === state.categoryId);
  const scope = category ? ` in ${category.label}` : ' in the catalogue';
  return `No devices match “${state.queryLabel}”${scope}.`;
}

function renderStatus(devices) {
  if (el.status) {
    const n = devices.length;
    if (n === 0) {
      el.status.textContent = state.query ? emptyMessage() : 'No devices in this category.';
    } else if (state.query) {
      const scope = state.searchAll ? ' across all categories' : '';
      el.status.textContent = `Showing ${n} device${n === 1 ? '' : 's'}${scope} for “${state.queryLabel}”`;
    } else {
      const category = CATEGORIES.find((c) => c.id === state.categoryId);
      el.status.textContent = category ? `Showing ${n} ${category.label.toLowerCase()}` : `Showing ${n} devices`;
    }
  }
  if (el.browseClear) el.browseClear.hidden = !state.query;
}

function render(devices) {
  if (!devices) {
    devices = searchDevices(DEVICES, state.query, state.categoryId);
  }
  renderStatus(devices);

  if (el.empty) {
    const showEmpty = devices.length === 0;
    el.empty.hidden = !showEmpty;
    if (showEmpty && el.emptyTitle) {
      el.emptyTitle.textContent = state.query ? emptyMessage() : 'No devices in this category.';
    }
  }

  if (!el.grid) return;
  el.grid.classList.remove('is-shown');
  el.grid.replaceChildren();
  devices.forEach((device, index) => {
    const card = deviceCard(device);
    card.style.setProperty('--stagger', `${Math.min(index * 70, 350)}ms`);
    el.grid.append(card);
  });
  requestAnimationFrame(() => el.grid.classList.add('is-shown'));
}

function restoreTab() {
  const restore = tabs.find((t) => t.dataset.category === lastCategoryId) || tabs[0];
  if (restore) { selectTab(restore); return true; }
  return false;
}

function applyQuery(raw) {
  const text = typeof raw === 'string' ? raw : '';
  state.query = normalize(text).slice(0, MAX_QUERY);
  state.queryLabel = text.trim().replace(/\s+/g, ' ').slice(0, MAX_QUERY);
  if (el.allTab) el.allTab.hidden = true;
  if (!state.query) {
    state.searchAll = false;
    if (!state.categoryId && restoreTab()) return;
    render(); return;
  }
  // Search spans the whole catalogue first; narrow to a category tab only
  // when every match belongs to one category (or the user picks a tab).
  const matches = searchDevices(DEVICES, state.query, '');
  const categories = [];
  matches.forEach((d) => { if (!categories.includes(d.category)) categories.push(d.category); });
  if (matches.length === 0) {
    state.searchAll = false;
    if (!state.categoryId && restoreTab()) return;
    render(matches); return;
  }
  if (categories.length === 1) {
    state.searchAll = false;
    const target = categories[0] !== state.categoryId
      ? tabs.find((t) => t.dataset.category === categories[0]) : null;
    if (target) { selectTab(target); return; }
    render(matches.filter((d) => d.category === state.categoryId)); return;
  }
  if (el.allTab) {
    el.allTab.hidden = false;
    selectTab(el.allTab);
    return;
  }
  state.searchAll = true;
  render(matches);
}

/* ---------------- Device cards ---------------- */

function initDeviceGrid() {
  if (!el.grid) return;
  el.grid.addEventListener('click', (event) => {
    const card = event.target.closest('[data-device-id]');
    const device = card && DEVICES.find((d) => d.id === card.dataset.deviceId);
    if (device) navigateToDevice(device);
  });
}

/* ---------------- Entry point ---------------- */

export function initUI() {
  cacheElements();
  initTheme();
  initMenu();
  initTabs();
  if (el.catalogNotice) el.catalogNotice.textContent = CATALOG_NOTICE;
  initSearch({ el, applyQuery });
  initDeviceGrid();
  render();
}