/**
 * Optional local-only photo check (Phase 04 preflight prototype).
 * The selected image stays in this browser tab: no upload, fetch, canvas or storage.
 */
import { diagnosticHash } from './diagnostic.js';

const TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_BYTES = 8 * 1024 * 1024;
const MAX_PIXELS = 16000000;
const OBS = [
  ['Swelling/heat/burning', 'stop'],
  ['Damaged cable/adapter', 'damaged'],
  ['Bent/wet/blocked port', 'port'],
  ['None visible / not sure', '']
];
let objectUrl = null;

const $ = (id) => document.getElementById(id);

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

export function releasePhoto() {
  if (objectUrl) {
    URL.revokeObjectURL(objectUrl);
    objectUrl = null;
  }
}

export function photoHash(device, problem) {
  return `#/devices/${device.category}/${device.id}/problems/${problem.id}/photo`;
}

export function renderPhoto(device, problem, flow) {
  const root = $('problem-root');
  if (!root) return;
  releasePhoto();
  root.replaceChildren();
  const url = `#/devices/${device.category}/${device.id}/problems/${problem.id}`;
  const title = h('h1', 'device-view-title', 'Photo check');
  title.id = 'photo-heading';
  title.tabIndex = -1;
  root.append(
    a('guide-back', `← Back to ${problem.title}`, url),
    title,
    h('p', 'guide-status', 'Draft — not human-verified. Your selections are not a diagnosis.')
  );
  const panel = h('section', 'guide-section');
  panel.setAttribute('aria-labelledby', 'photo-heading');
  root.append(panel);

  const privacy = h('p', null, 'Optional. Choose a photo to inspect while you check the device yourself. It stays in this tab — never uploaded, saved or analysed. Do not open, press or manipulate the device for a better photo.');
  privacy.id = 'photo-privacy';
  panel.append(privacy);

  const pick = h('label', 'btn btn-secondary btn-base photo-pick');
  const input = h('input', 'photo-file');
  input.type = 'file';
  input.accept = TYPES.join(',');
  input.setAttribute('aria-describedby', 'photo-privacy');
  pick.append(input, document.createTextNode('Choose a photo'));

  const remove = h('button', 'btn btn-secondary btn-base', 'Remove photo');
  remove.type = 'button';
  remove.hidden = true;
  const actions = h('div', 'problem-actions');
  actions.append(pick, remove);
  const preview = h('img', 'photo-preview');
  preview.hidden = true;
  preview.alt = 'Your selected photo, shown only locally for your reference';
  preview.decoding = 'async';
  const status = h('p', 'guide-why');
  status.id = 'photo-status';
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');
  panel.append(actions, preview, status);

  const choices = h('div', 'photo-form');
  choices.hidden = true;
  choices.append(h('p', null, 'What do you notice? Not a diagnosis.'));
  const choiceRow = h('div', 'problem-actions');
  choices.append(choiceRow);
  const result = h('div', 'photo-result');
  panel.append(choices, result);

  function say(text) {
    status.textContent = text;
  }

  function reset() {
    releasePhoto();
    preview.hidden = true;
    preview.removeAttribute('src');
    remove.hidden = true;
    choices.hidden = true;
    result.replaceChildren();
  }

  function fail(message) {
    reset();
    input.value = '';
    say(message);
    input.focus();
  }

  function choose(index) {
    const outcomeKey = OBS[index][1];
    const outcome = outcomeKey && flow.outcomes ? flow.outcomes[outcomeKey] : null;
    result.replaceChildren();
    const box = h('div', 'guide-outcome');
    box.append(h('p', 'micro-label', 'Your observation — not a diagnosis'));
    let head;
    let next = null;
    if (outcome) {
      box.classList.add('diag-' + outcome.kind);
      head = h('h3', null, outcome.title);
      box.append(head, h('p', null, outcome.body));
    } else {
      head = h('h3', null, 'Not enough information');
      box.append(head, h('p', null, 'A photo cannot confirm the fault. Guided questions start with a safety question.'));
      next = a('btn btn-primary btn-base', 'Start guided questions', diagnosticHash(device, problem, []));
    }
    head.tabIndex = -1;
    result.append(box);
    if (next) result.append(next);
    head.focus();
  }

  OBS.forEach(([label], index) => {
    const button = h('button', 'btn btn-secondary btn-base', label);
    button.type = 'button';
    button.addEventListener('click', () => choose(index));
    choiceRow.append(button);
  });

  input.addEventListener('change', () => {
    const file = input.files && input.files[0];
    if (!file) return;
    reset();
    say('');
    if (!TYPES.includes(file.type)) {
      fail('Unsupported type. Choose JPEG, PNG or WebP.');
      return;
    }
    if (file.size > MAX_BYTES) {
      fail('Photo is over 8 MB. Choose a smaller photo.');
      return;
    }
    const previewUrl = URL.createObjectURL(file);
    objectUrl = previewUrl;
    preview.onload = () => {
      if (!preview.naturalWidth || preview.naturalWidth * preview.naturalHeight > MAX_PIXELS) {
        fail('Photo is over 16 million pixels. Choose a smaller one.');
        return;
      }
      preview.hidden = false;
      remove.hidden = false;
      choices.hidden = false;
      input.value = '';
      say('Photo ready. It stays in this tab.');
    };
    preview.onerror = () => {
      fail('Photo could not be read. It may be damaged or unsupported here.');
    };
    preview.src = previewUrl;
  });

  remove.addEventListener('click', () => {
    reset();
    input.value = '';
    say('Photo removed. Not saved or uploaded.');
    input.focus();
  });
}
