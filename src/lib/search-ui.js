/**
 * Search combobox wiring: live suggestions, keyboard control,
 * clear buttons, and submit-to-browse behavior.
 * Receives a context object from ui.js — no reverse import.
 */
import { DEVICES } from '../data/catalog.js';
import { getSuggestions } from './search.js';
import { navigate, navigateToDevice, problemHash } from './router.js';
import { getGuide } from '../data/guides.js';

// Scroll the form to the top only when the list would not fit below it in
// the visible viewport; otherwise the list stays anchored under the field.
const MAX_LIST = 360;

/**
 * @param {object} ctx
 * @param {object} ctx.el — cached DOM elements
 * @param {(raw: string) => void} ctx.applyQuery
 */
export function initSearch(ctx) {
  const { el, applyQuery } = ctx;
  if (!el.form || !el.input) return;
  const input = el.input;
  const listbox = el.listbox || null;

  let suggestionItems = [];
  let activeSuggestion = -1;
  let listQuery = '';

  const toggleClear = () => {
    if (el.clear) el.clear.hidden = input.value.length === 0;
  };

  // The long example placeholder is clipped in the 320px field; use a short
  // one only at that width.
  const narrow = window.matchMedia('(max-width: 339px)');
  const syncPlaceholder = () => {
    input.placeholder = narrow.matches ? 'Search devices…' : 'Search a device or symptom';
  };
  narrow.addEventListener('change', syncPlaceholder);
  syncPlaceholder();

  const closeSuggestions = () => {
    if (!listbox) return;
    listbox.hidden = true;
    listbox.replaceChildren();
    suggestionItems = [];
    listQuery = '';
    activeSuggestion = -1;
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
  };

  const setActiveSuggestion = (index) => {
    if (!suggestionItems.length) return;
    if (index < 0) {
      activeSuggestion = -1;
      suggestionItems.forEach((node) => { node.classList.remove('is-active'); node.setAttribute('aria-selected', 'false'); });
      input.removeAttribute('aria-activedescendant');
      return;
    }
    activeSuggestion = Math.max(0, Math.min(index, suggestionItems.length - 1));
    suggestionItems.forEach((node, i) => {
      const on = i === activeSuggestion;
      node.classList.toggle('is-active', on);
      node.setAttribute('aria-selected', String(on));
    });
    const active = suggestionItems[activeSuggestion];
    if (!active) return;
    input.setAttribute('aria-activedescendant', active.id);
    // Scroll only the listbox itself — never jump the page mid-keystroke.
    const top = active.offsetTop;
    const bottom = top + active.offsetHeight;
    if (top < listbox.scrollTop) listbox.scrollTop = top;
    else if (bottom > listbox.scrollTop + listbox.clientHeight) listbox.scrollTop = bottom - listbox.clientHeight;
  };

  // Keep the list within the visible viewport (mobile URL bar / on-screen
  // keyboard shrink visualViewport, not innerHeight). Prefer moving the form
  // to the top when the space below it is too short for a usable list.
  const fitListbox = () => {
    if (!listbox || listbox.hidden) return;
    const vv = window.visualViewport;
    const viewBottom = vv ? vv.offsetTop + vv.height : window.innerHeight;
    const roomNow = () => Math.floor(viewBottom - listbox.getBoundingClientRect().top - 12);
    let room = roomNow();
    if (room < Math.min(listbox.scrollHeight, MAX_LIST)) {
      el.form.scrollIntoView({ behavior: 'auto', block: 'start' });
      room = roomNow();
    }
    listbox.style.maxHeight = `${Math.max(48, Math.min(room, MAX_LIST))}px`;
  };
  window.addEventListener('resize', fitListbox, { passive: true });
  if (window.visualViewport) window.visualViewport.addEventListener('resize', fitListbox, { passive: true });

  const updateSuggestions = () => {
    if (!listbox) return;
    const query = input.value;
    listQuery = query;
    activeSuggestion = -1;
    input.removeAttribute('aria-activedescendant');
    listbox.replaceChildren();

    getSuggestions(DEVICES, query, 5).forEach((result, index) => {
      const option = document.createElement('li');
      option.id = `suggestion-${index}`;
      option.className = 'suggestion';
      option.setAttribute('role', 'option');
      option.setAttribute('aria-selected', 'false');
      option.dataset.deviceId = result.deviceId;
      option.dataset.problemId = result.problemId || '';
      option.dataset.value = result.value;
      option.dataset.kind = result.kind;

      const label = document.createElement('span');
      label.textContent = result.label;
      const kind = document.createElement('span');
      kind.className = 'sug-kind';
      kind.textContent = result.kind === 'device' ? 'Device' : 'Listed issue';
      option.style.setProperty('--si', String(index));
      option.append(label, kind);
      listbox.append(option);
    });

    suggestionItems = Array.from(listbox.children);
    if (!suggestionItems.length) { closeSuggestions(); return; }
    listbox.hidden = false;
    input.setAttribute('aria-expanded', 'true');
    fitListbox();
  };

  const selectSuggestion = (option) => {
    // Ignore detached options or options left over from an older query.
    if (!option || !listbox.contains(option) || listQuery !== input.value) return;
    const value = option.dataset.value || '';
    const deviceId = option.dataset.deviceId || '';
    const problemId = option.dataset.problemId || '';
    input.value = value;
    toggleClear();
    closeSuggestions();
    applyQuery(value);

    const device = DEVICES.find((d) => d.id === deviceId);
    if (!device) return;
    const problem = option.dataset.kind === 'problem'
      ? device.problems.find((p) => p.id === problemId)
      : null;
    if (problem) {
      const guide = getGuide(problem.id);
      if (guide) navigate(`#/devices/${device.category}/${device.id}/problems/${guide.problemId}/guide`);
      else navigate(problemHash(device, problem));
      return;
    }
    navigateToDevice(device);
  };

  const scrollToBrowse = () => {
    const target = document.getElementById('browse');
    if (!target) return;
    // Instant jump — no forced smooth scrolling (Milestone 3 rule).
    target.scrollIntoView({ behavior: 'auto', block: 'start' });
    const heading = document.getElementById('browse-title');
    if (heading) heading.focus({ preventScroll: true });
  };

  // Suggestions are cheap to compute from the small local catalogue, so they
  // update synchronously — no debounce timer can leave results from an older
  // query on screen after the text has changed.
  input.addEventListener('input', () => {
    toggleClear();
    updateSuggestions();
  });

  input.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (listbox && listbox.hidden) updateSuggestions();
      if (!suggestionItems.length) return;
      setActiveSuggestion(activeSuggestion < 0 ? 0 : activeSuggestion + 1);
    } else if (event.key === 'ArrowUp') {
      if (listbox && listbox.hidden) updateSuggestions();
      if (!suggestionItems.length) return;
      event.preventDefault();
      setActiveSuggestion(activeSuggestion < 0 ? suggestionItems.length - 1 : activeSuggestion - 1);
    } else if (event.key === 'Enter') {
      if (listbox && !listbox.hidden && activeSuggestion >= 0 && suggestionItems[activeSuggestion]) {
        event.preventDefault();
        selectSuggestion(suggestionItems[activeSuggestion]);
      }
    } else if (event.key === 'Escape') {
      if (listbox && !listbox.hidden) {
        event.preventDefault();
        event.stopPropagation();
        closeSuggestions();
      }
    }
  });

  el.form.addEventListener('submit', (event) => {
    event.preventDefault();
    closeSuggestions();
    applyQuery(input.value);
    scrollToBrowse();
  });

  if (listbox) {
    // Keep input focus (and the option alive) when pressing an option with a
    // mouse or touch. Scrollbar drags keep their default behavior.
    listbox.addEventListener('pointerdown', (event) => {
      if (event.target.closest('[role="option"]')) event.preventDefault();
    });
    listbox.addEventListener('mousedown', (event) => {
      if (event.target.closest('[role="option"]')) event.preventDefault();
    });
    listbox.addEventListener('click', (event) => {
      const option = event.target.closest('[role="option"]');
      if (option) selectSuggestion(option);
    });
    listbox.addEventListener('mousemove', (event) => {
      const option = event.target.closest('[role="option"]');
      if (!option) return;
      const index = suggestionItems.indexOf(option);
      if (index >= 0 && index !== activeSuggestion) setActiveSuggestion(index);
    });
  }

  // Keep the in-flow list open through pointer activation. Otherwise blur
  // moves the shortcut out from under the pointer before its click fires.
  document.addEventListener('mousedown', (event) => {
    if (event.button === 0 && listbox && !listbox.hidden &&
        event.target.closest('.shortcuts button, .examples button, .demo-bar button, .tour')) {
      event.preventDefault();
    }
  });

  // Tabbing or focusing away closes the combobox listbox.
  el.form.addEventListener('focusout', (event) => {
    if (event.relatedTarget && el.form.contains(event.relatedTarget)) return;
    closeSuggestions();
  });

  // Navigating (keyboard link activation, back/forward) hides the home copy;
  // a lingering listbox must not reappear when the home view returns.
  window.addEventListener('hashchange', closeSuggestions);

  const resetSearch = () => {
    input.value = '';
    applyQuery('');
    toggleClear();
    closeSuggestions();
  };
  const clearAll = () => {
    resetSearch();
    input.focus();
  };

  if (el.clear) el.clear.addEventListener('click', clearAll);
  if (el.emptyClear) el.emptyClear.addEventListener('click', clearAll);
  if (el.browseClear) el.browseClear.addEventListener('click', clearAll);
  window.addEventListener('repairiq:reset-search', resetSearch);

  document.addEventListener('click', (event) => {
    if (!el.form.contains(event.target)) closeSuggestions();
  });

  toggleClear();
}
