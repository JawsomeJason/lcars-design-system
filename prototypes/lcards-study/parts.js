const each = (sel, fn) => document.querySelectorAll(sel).forEach(fn);
const stateOf = (v, cautionAt, alertAt) => (v >= alertAt ? 'alert' : v >= cautionAt ? 'warning' : 'ok');
const words = { ok: 'Nominal', warning: 'Caution', alert: 'Alert' };

each('[data-ops]', (ops) => {
  const history = Object.fromEntries([...ops.querySelectorAll('[data-history]')].map((el) => [el.value, el.dataset.history.split(' ').map(Number)]));
  const cols = [...ops.querySelectorAll('.lcars-levels > i')];
  const hours = (i) => `${String(i).padStart(2, '0')}00`;
  const draw = () => {
    const id = ops.querySelector('[data-history]:checked').value;
    const h = history[id];
    cols.forEach((c, i) => c.style.setProperty('--percent', h[i]));
    ops.querySelector('[data-shown]').textContent = id;
    ops.querySelector('[data-hour]').textContent = `Now ${h.at(-1)}`;
    ops.querySelector('[data-summary]').textContent = `${id}, last 24 hours: lowest ${Math.min(...h)}, highest ${Math.max(...h)}, now ${h.at(-1)} percent.`;
  };
  ops.addEventListener('change', ({ target }) => {
    if (target.dataset.set) {
      const v = Number(target.value);
      if (history[target.dataset.set]) history[target.dataset.set][23] = v;
      ops.querySelectorAll(`[data-value="${target.dataset.set}"]`).forEach((o) => { o.textContent = o.localName === 'dd' ? `${v}%` : v; });
    }
    draw();
  });
  cols.forEach((c, i) => {
    c.addEventListener('pointerenter', () => { ops.querySelector('[data-hour]').textContent = `${hours(i)} ${c.style.getPropertyValue('--percent').trim()}`; });
    c.addEventListener('pointerleave', draw);
  });
  draw();
});

each('[data-shape-for]', (group) => group.addEventListener('change', ({ target }) => {
  document.getElementById(group.dataset.shapeFor).dataset.side = target.value;
}));

each('.lcars-control', (control) => {
  const input = control.querySelector('input');
  const { cautionAt = 101, alertAt = 101 } = control.dataset;
  const show = () => {
    const state = stateOf(input.valueAsNumber, Number(cautionAt), Number(alertAt));
    input.style.setProperty('--percent', input.value);
    control.dataset.state = state;
    control.querySelector('output').textContent = input.value;
    const word = control.querySelector('.lcars-word');
    if (word) { word.textContent = words[state]; input.setAttribute('aria-valuetext', `${input.value} percent, ${words[state]}`); }
  };
  input.addEventListener('input', show);
  show();
});

each('[data-transporter]', (pad) => {
  const bars = [...pad.querySelectorAll('input')];
  const show = () => {
    const left = Math.round(bars.reduce((sum, b) => sum + b.valueAsNumber, 0) / bars.length);
    pad.querySelector('[data-pattern]').textContent = left === 0 ? 'Transport complete' : left === 100 ? 'Ready to energize' : `Energizing ${100 - left}%`;
  };
  bars.forEach((b) => b.addEventListener('input', show));
  show();
});

each('[data-alert-form]', (form) => {
  const screen = document.getElementById(form.dataset.alertForm);
  const names = { none: 'Condition green', yellow: 'Yellow alert', red: 'Red alert' };
  const show = () => {
    const { condition, scope } = Object.fromEntries(new FormData(form));
    const target = scope === 'deck' ? screen.querySelector('.lcars-deck') : screen;
    [screen, ...screen.querySelectorAll('[data-alert]')].forEach((el) => delete el.dataset.alert);
    if (condition !== 'none') target.dataset.alert = condition;
    screen.querySelector('.lcars-sign > strong').textContent = names[condition];
    document.querySelectorAll('[data-today-alert]').forEach((el) => { el.dataset.todayAlert = condition; });
  };
  form.addEventListener('change', show);
  show();
});
