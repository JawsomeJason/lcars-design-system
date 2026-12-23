const WORDS = { normal: 'Nominal', caution: 'Caution', alert: 'Alert' };

const stateAt = (at, cautionAt, alertAt) => (at >= alertAt && alertAt < 100 ? 'alert' : at >= cautionAt && cautionAt < 100 ? 'caution' : 'normal');

function syncControl(control, words) {
  const input = control.querySelector('.lcars-slider');
  const min = Number(input.min || 0);
  const max = Number(input.max || 100);
  const at = ((input.valueAsNumber - min) / (max - min)) * 100;
  const style = getComputedStyle(control);
  const state = stateAt(at, Number(style.getPropertyValue('--lcars-caution-at')), Number(style.getPropertyValue('--lcars-alert-at')));
  control.style.setProperty('--lcars-at', at);
  control.dataset.lcarsState = state;
  control.dataset.lcarsLive = '';
  const output = control.querySelector('output');
  if (output) output.textContent = input.value;
  const word = control.querySelector('.lcars-word');
  if (word) {
    word.textContent = words[state];
    input.setAttribute('aria-valuetext', `${input.value}, ${words[state]}`);
  }
}

function syncSet(set) {
  const output = set.querySelector('.lcars-number');
  const checked = set.querySelector('input:checked');
  if (output && checked) output.textContent = checked.value;
}

/**
 * Keeps sliders and banks in step with their inputs: the fill, the number, the word and the state.
 * Safe to call again after you add parts or set a value from code.
 */
export function enhance(root = document, { words = WORDS } = {}) {
  const parts = [
    ...[...root.querySelectorAll('.lcars-control:has(> .lcars-slider)')].map((el) => [el, 'input', () => syncControl(el, words)]),
    ...[...root.querySelectorAll('.lcars-set')].map((el) => [el, 'change', () => syncSet(el)]),
  ];
  for (const [el, event, sync] of parts) {
    if (!wired.has(el)) {
      wired.add(el);
      el.addEventListener(event, sync);
      el.querySelector('input')?.form?.addEventListener('reset', () => queueMicrotask(sync));
    }
    sync();
  }
}
const wired = new WeakSet();
