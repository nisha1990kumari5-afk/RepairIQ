// Keep quick lookups independent of the home search filter and current guide.
import { DEVICES } from '../data/catalog.js';
import { getGuide } from '../data/guides.js';
import { getSuggestions } from './search.js';
import { guideHash } from './route-hash.js';
import { problemHash } from './router.js';

export function initStudio() {
  const $ = (id) => document.getElementById(id);
  // Route through the issue page so the diagnostic choice stays available.
  for (const id of ['p-iphone13-port', 'p-pixel7-port', 'p-mba-m1-battery', 'p-airpods2-pads']) {
    const model = DEVICES.find(d => d.problems.some(p => p.id === id));
    const guide = getGuide(id);
    if (!model || !guide) continue;
    const row = document.createElement('li');
    const link = document.createElement('a');
    link.href = problemHash(model, model.problems.find(p => p.id === id));
    link.textContent = guide.title;
    row.append(link);
    $('issue-links').append(row);
  }
  const dialog = $('finder');
  const input = $('lookup');
  const list = $('found');
  const open = $('quick-open');
  const results = () => {
    const query = input.value.trim();
    const matches = query ? getSuggestions(DEVICES, query, 8)
      : DEVICES.map(({ id, name }) => ({ deviceId: id, label: name }));
    list.replaceChildren();
    for (const item of matches) {
      const model = DEVICES.find((d) => d.id === item.deviceId);
      const issue = model.problems.find((p) => p.id === item.problemId);
      const guide = issue && getGuide(issue.id);
      const link = document.createElement('a');
      link.href = guide ? guideHash(model, guide) : issue ? problemHash(model, issue)
        : '#/devices/' + model.category + '/' + model.id;
      const hint = document.createElement('small');
      hint.textContent = guide ? 'Draft guide' : issue ? 'Issue' : 'Device';
      link.append(item.label, hint);
      list.append(link);
    }
    $('found-count').textContent = matches.length
      ? matches.length + (matches.length === 1 ? ' result' : ' results')
      : 'No matches. Try a shorter model name.';
    list.scrollTop = 0;
  };
  const show = () => {
    if (dialog.open) return;
    input.value = '';
    results();
    dialog.showModal();
    input.focus();
  };
  if (navigator.platform.includes('Mac')) open.querySelector('kbd').textContent = '⌘ K';
  open.addEventListener('click', show);
  input.addEventListener('input', results);
  $('dismiss').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog || e.target.closest('a')) dialog.close();
  });
  window.addEventListener('hashchange', () => dialog.close());
  document.addEventListener('keydown', (e) => {
    if (e.isComposing) return;
    if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      show();
    }
    if (!dialog.open) return;
    const items = [input, ...list.children];
    const i = items.indexOf(document.activeElement);
    if (e.key === 'Escape') {
      e.preventDefault();
      dialog.close();
    } else if (i === 0 && e.key === 'Enter') {
      e.preventDefault();
      items[1]?.click();
    } else if (i >= 0 && ['ArrowDown', 'ArrowUp'].includes(e.key)) {
      e.preventDefault();
      items[(items.length + i + (e.key === 'ArrowUp' ? -1 : 1)) % items.length].focus();
    }
  });
  for (const button of document.querySelectorAll('[data-browse]')) {
    button.addEventListener('click', () => {
      window.dispatchEvent(new Event('repairiq:reset-search'));
      const tab = $('tab-' + button.dataset.browse);
      tab.click();
      $('browse').scrollIntoView();
      tab.focus({ preventScroll: true });
    });
  }
  for (const example of document.querySelectorAll('.examples button')) {
    example.addEventListener('click', (e) => {
      e.stopPropagation();
      const search = $('search-input');
      search.value = example.textContent;
      search.focus();
      search.dispatchEvent(new Event('input', { bubbles: true }));
    });
  }
}
