import { enhance } from './js/lcars.js';
enhance();

document.addEventListener('change', ({ target }) => {
  const key = target.closest('.pick')?.dataset.set;
  if (key) document.documentElement.setAttribute(`data-lcars-${key}`, target.value);
});

const pattern = document.querySelector('[data-pattern] > span');
const bars = [...document.querySelectorAll('#transporter [data-lcars-upright] input')];
const say = () => {
  const left = Math.round(bars.reduce((sum, bar) => sum + bar.valueAsNumber, 0) / bars.length);
  pattern.textContent = left === 0 ? 'Transport complete' : left === 100 ? 'Ready to energize' : `Energizing ${100 - left}%`;
};
for (const bar of bars) bar.addEventListener('input', say);

const operations = document.getElementById('operations');
const names = { Power: 0, Shields: 1, Cabin: 2 };
operations.addEventListener('change', ({ target }) => {
  if (!target.name.endsWith('-system')) {
    const row = [...operations.querySelectorAll('.lcars-read dt')].find((dt) => target.name.endsWith(`-${dt.textContent}`));
    if (row) row.nextElementSibling.textContent = `${target.value}%`;
    return;
  }
  operations.querySelectorAll('.lcars-chart').forEach((chart, i) => { chart.hidden = i !== names[target.value]; });
});

const screen = document.getElementById('bridge');
const conditions = {
  normal: { sign: 'Condition green', coolant: ['91%', 'Nominal'], pressure: [41, 'Nominal'] },
  caution: { sign: 'Yellow alert', coolant: ['46%', 'Low'], pressure: [72, 'Caution'] },
  alert: { sign: 'Red alert', coolant: ['12%', 'Leak'], pressure: [88, 'Alert'] },
};
const form = document.querySelector('.conditions');
form.addEventListener('change', () => {
  const { condition, scope } = Object.fromEntries(new FormData(form));
  const deck = screen.querySelector('.lcars-deck');
  for (const el of [screen, deck]) el.removeAttribute('data-lcars-state');
  (scope === 'deck' ? deck : screen).setAttribute('data-lcars-state', condition);
  const { sign, coolant, pressure: [at, word] } = conditions[condition];
  screen.querySelector('.lcars-sign > strong').textContent = sign;
  const row = [...screen.querySelectorAll('.lcars-read > div')].find((el) => el.firstElementChild.textContent === 'Coolant');
  row.dataset.lcarsState = condition;
  row.querySelectorAll('dd').forEach((dd, i) => { dd.textContent = coolant[i]; });
  const gauge = screen.querySelector('.lcars-control');
  gauge.dataset.lcarsState = condition;
  gauge.style.setProperty('--lcars-at', at);
  gauge.querySelector('output').textContent = at;
  gauge.querySelector('.lcars-word').textContent = word;
  gauge.querySelector('meter').value = at;
});
