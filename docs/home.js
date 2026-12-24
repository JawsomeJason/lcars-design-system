import { enhance } from './js/lcars.js';
enhance();

const home = document.getElementById('home');
const charts = [...home.querySelectorAll('.lcars-chart')];
const systems = [...home.querySelectorAll('[name="home-system"]')];
const rows = new Map([...home.querySelectorAll('.lcars-read > div')].map((row) => [row.firstElementChild.textContent, row]));
const calm = new Map([...rows].map(([name, row]) => [name, row.lastElementChild.textContent]));

const show = (name) => systems.forEach((radio, i) => {
  radio.checked = radio.value === name;
  charts[i].hidden = !radio.checked;
});
const report = (name, value, state, word) => {
  const row = rows.get(name);
  row.children[1].textContent = value;
  row.lastElementChild.textContent = state === 'normal' ? calm.get(name) : word;
  row.dataset.lcarsState = state;
};
const read = (slider) => {
  const name = slider.id.replace('home-', '');
  const control = slider.closest('.lcars-control');
  report(name, `${slider.value}%`, control.dataset.lcarsState, control.querySelector('.lcars-word').textContent);
  const now = charts[systems.findIndex((radio) => radio.value === name)].querySelector('li:last-child');
  now.style.setProperty('--lcars-at', slider.value);
  now.firstElementChild.textContent = `Now · ${slider.value}%`;
  return name;
};
const ALERTS = { normal: ['Green', ''], caution: ['Yellow', 'Caution'], alert: ['Red', 'Alert'] };
const alert = (state) => {
  home.dataset.lcarsState = state;
  report('Condition', ALERTS[state][0], state, ALERTS[state][1]);
};

home.addEventListener('input', ({ target }) => { if (target.matches('.lcars-slider')) show(read(target)); });
home.addEventListener('change', ({ target }) => {
  if (target.name === 'home-system') show(target.value);
  if (target.dataset.setCondition) alert(target.dataset.setCondition);
});

home.querySelectorAll('.lcars-slider').forEach(read);
show(systems.find((radio) => radio.checked).value);
alert(home.querySelector('[data-set-condition]:checked').dataset.setCondition);
