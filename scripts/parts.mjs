const block = (code, name = '', attrs = '') =>
  `<div class="lcars-block${attrs.includes('grow') ? ' lcars-grow' : ''}"${attrs.replace(/ ?grow(:([\d.]+))?/, (_, __, n) => (n ? ` style="--lcars-grow:${n}"` : ''))}>${code ? `<span${code.length > 2 ? ' class="lcars-wide"' : ''}>${code}</span>` : ''}${name ? `<span class="lcars-name">${name}</span>` : ''}</div>`;
const color = (c) => ` data-lcars-color="${c}"`;
const seg = (text = '', attrs = '') => `<span class="lcars-seg"${attrs}>${text ? `<span>${text}</span>` : ''}</span>`;
const size = (s) => ` data-lcars-size="${s}"`;
const end = (text = '') => `<span class="lcars-seg lcars-end">${text ? `<span>${text}</span>` : ''}</span>`;
const bar = (...segs) => `<div class="lcars-bar">${segs.join('')}</div>`;
const cut = (text, tag = 'h2') => `<${tag} class="lcars-cut">${text}</${tag}>`;
const side = (...blocks) => `<div class="lcars-side">${blocks.join('')}</div>`;
const mirror = (...blocks) => `<div class="lcars-side lcars-mirror" aria-hidden="true">${blocks.join('')}</div><div class="lcars-elbow lcars-mirror"></div>`;
const deck = ({ label, at = 'top', sidebar, far = '', top, field, attrs = '' }) => `<section class="lcars-deck" data-lcars-bar="${at}" aria-label="${label}"${attrs}>
${sidebar}${far}<div class="lcars-elbow"></div>
${top}
<div class="lcars-field">${field}</div>
</section>`;
export const screen = (html, attrs = '') => `<div class="lcars-box"><div class="lcars-screen"${attrs}>
${html}
</div></div>`;

const HISTORY = {
  Power: [70, 70, 65, 60, 60, 55, 60, 70, 80, 90, 95, 95, 90, 75, 55, 40, 35, 45, 60, 70, 75, 80, 85, 82],
  Shields: [64, 64, 64, 60, 60, 60, 60, 62, 66, 72, 80, 84, 80, 60, 42, 30, 28, 40, 52, 58, 62, 64, 64, 64],
  Cabin: [46, 44, 42, 40, 40, 42, 46, 50, 54, 58, 60, 62, 62, 60, 58, 56, 54, 52, 50, 48, 48, 46, 46, 46],
};
const hour = (i) => (i === 23 ? 'Now' : `${String(i).padStart(2, '0')}00`);
const levels = (values) => `<ol class="lcars-levels">${values.map((v, i) => `<li style="--lcars-at:${v}"><span>${hour(i)} · ${v}%</span></li>`).join('')}</ol>`;
const chart = (name, attrs = '') => `<figure class="lcars-chart"${attrs}>
<figcaption class="lcars-chart-head"><span>${name}, 24 hours</span></figcaption>
<div class="lcars-scale" aria-hidden="true"><span>100</span><span>75</span><span>50</span><span>25</span><span>0</span></div>
${levels(HISTORY[name])}
<div class="lcars-axis" aria-hidden="true"><span>0000</span><span>0600</span><span>1200</span><span>1800</span><span>Now</span></div>
</figure>`;

const choice = (name, value, label, on, cls = 'lcars-button', attrs = '') =>
  `<label class="${cls}"${attrs}><input type="radio" name="${name}" value="${value}"${on ? ' checked' : ''}>${label}</label>`;
const set = (id, name, now, values, c = 'accent') => `<fieldset class="lcars-set"><legend class="lcars-sr">${name}, percent</legend><output class="lcars-number">${now}</output><div class="lcars-block"${color(c)} aria-hidden="true"><span>${name}</span></div>${values.map((v) => choice(`${id}-${name}`, v, `<span>${v}</span>`, v === now)).join('')}</fieldset>`;
const read = (rows, attrs = '') => `<dl class="lcars-read"${attrs}>${rows.map(([k, ...v]) => `<div><dt>${k}</dt>${v.map((x) => `<dd>${x}</dd>`).join('')}</div>`).join('')}</dl>`;
const codes = (rows, attrs = '') => `<div class="lcars-codes${attrs}" style="--lcars-columns:${rows[0].split(' ').length}" aria-hidden="true">${rows.map((r) => `<span>${r.split(' ').map((c) => `<b>${c}</b>`).join('')}</span>`).join('')}</div>`;
const CODES = ['8184 9271 0047 3223 7790 1604 58', '1098 6479 4720 8159 1420 9038 22', '5389 1471 2255 4794 1682 3377 41', '9058 2347 6093 1455 0347 2816 07'];
const tail = (rows, n) => rows.map((r) => r.split(' ').slice(0, n).join(' '));

const pill = (label, value, attrs = '') => `<span class="lcars-pill"${attrs}><span>${label}</span><span>${value}</span></span>`;

const WORDS = { normal: 'Nominal', caution: 'Caution', alert: 'Alert' };
const stateOf = (v, [caution, alert]) => (v >= alert ? 'alert' : v >= caution ? 'caution' : 'normal');
const limits = (v, zones) => `style="--lcars-at:${v}${zones ? `;--lcars-caution-at:${zones[0]};--lcars-alert-at:${zones[1]}` : ''}"${zones ? ` data-lcars-state="${stateOf(v, zones)}"` : ''}`;
const value = (v, zones, id) => `<span class="lcars-value">${zones ? `<span class="lcars-word">${WORDS[stateOf(v, zones)]}</span>` : ''}<output${id ? ` for="${id}"` : ''}>${v}</output></span>`;
const bands = (zones) => (zones ? '<div class="lcars-bands" aria-hidden="true"></div>' : '');
const slider = (id, name, v, zones, attrs = '') => `<div class="lcars-control"${attrs} ${limits(v, zones)}><label for="${id}">${name}</label>${value(v, zones, id)}<input class="lcars-slider" id="${id}" type="range" value="${v}">${bands(zones)}</div>`;
const gauge = (name, v, zones, attrs = '') => `<div class="lcars-control"${attrs} ${limits(v, zones)}><span class="lcars-label">${name}</span>${value(v, zones)}<div class="lcars-gauge"><meter min="0" max="100" value="${v}" aria-label="${name}">${v}%</meter></div>${bands(zones)}</div>`;
const UPRIGHT = ' data-lcars-upright';

export const transporter = (id = 'tr') => screen(deck({
  label: 'Transporter room 3',
  sidebar: side(block('03', 'Transporter', color('accent')), block('14', 'Pattern'), block('15', 'Buffer'), block('', '', `${color('frame')} grow:2`), block('88-4', '', color('stub')), block('', '', ' grow:1'), block('16', 'Pad')),
  top: bar(cut('Transporter'), seg('', size('s') + color('stub')), seg('17-204', size('m') + color('accent')), seg(), seg('31-406', size('l') + color('block')), end()),
  field: `<div class="lcars-split" data-lcars-even>
<div class="lcars-stack"><div class="lcars-triple">${['Phase', 'Matter', 'Buffer'].map((n) => slider(`${id}-${n}`, n, 100, null, UPRIGHT).replace('--lcars-at', '--lcars-length:calc(196 * var(--lcars-u));--lcars-at')).join('')}</div>
<output class="lcars-block"${color('accent')} data-pattern><span>Ready to energize</span></output></div>
<div class="lcars-stack">${slider(`${id}-shield`, 'Shield power', 64, [75, 90])}${slider(`${id}-core`, 'Core temperature', 81, [70, 88])}${gauge('Hull stress', 93, [60, 85])}${read([['Pad 1', '0.02', 'Clear'], ['Pad 2', '0.02', 'Clear'], ['Biofilter', '99.8', 'Active']], ' data-lcars-numbered')}</div>
</div>`,
}));

const sign = (words) => `<div class="lcars-sign" role="status">${'<i></i>'.repeat(4)}<strong>${words}</strong>${'<i></i>'.repeat(4)}</div>`;

export const bridge = (id = 'bridge') => screen([
  deck({
    label: 'Bridge',
    sidebar: side(block('01', 'Helm', color('accent')), block('02', 'Tactical'), block('40-274', '', color('stub')), block('', '', ' grow:2'), block('03', 'Conn'), block('', '', ' grow:1')),
    far: mirror(block('44-02', '', color('accent')), block('18-70'), block('', '', ' grow:1'), block('40-257', '', color('stub')), block('', '', ' grow:2')),
    top: bar(cut('Bridge'), seg('06-3', size('m') + color('accent')), seg('', size('s') + color('stub')), seg(), seg('31-08', size('m') + color('block')), seg('52-6', size('m') + color('accent'))),
    field: `<div class="lcars-stack">${sign('Condition green')}${codes(CODES)}</div>`,
  }),
  deck({
    label: 'Engineering', at: 'bottom',
    sidebar: side(block('36', 'Engineering'), block('', '', `${color('frame')} grow`), block('51-9', '', color('stub'))),
    far: mirror(block('36-11'), block('', '', `${color('frame')} grow`)),
    top: bar(cut('Engineering'), seg('', size('s') + color('stub')), seg(), seg('62-1', size('l') + color('block'))),
    field: `<div class="lcars-split" data-lcars-even>${read([['Warp core', '98%', 'Nominal'], ['Impulse', '82%', 'Nominal'], ['Coolant', '91%', 'Nominal'], ['Plasma', '41%', 'Nominal']], ' data-lcars-numbered')}<div class="lcars-stack">${gauge('Core pressure', 41, [60, 85])}</div></div>`,
  }),
].join('\n'), ` data-lcars-side="both" id="${id}"`);

export const operations = (id = 'ops') => screen([
  deck({
    label: 'Main display', at: 'bottom',
    sidebar: `<div class="lcars-side" role="radiogroup" aria-label="System on the main display">${[
      block('47', 'Display', color('accent')),
      ...Object.keys(HISTORY).map((n, i) => choice(`${id}-system`, n, `<span>0${i + 1}</span><span class="lcars-name">${n}</span>`, i === 0, 'lcars-block')),
      block('', '', `${color('frame')} grow:3`), block('71-2240', '', color('stub')), block('', '', `${color('frame')} grow:1`), block('10-31'),
    ].join('')}</div>`,
    far: mirror(block('22-47', '', color('stub')), block('08-114'), block('', '', `${color('frame')} grow:2`), block('33-08', '', color('accent')), block('', '', `${color('frame')} grow:1`)),
    top: bar(seg('09-41', size('l')), seg('27-5', size('m') + color('block')), seg('', size('s') + color('accent')), seg(), seg('11-203', size('l') + color('block')), seg('', size('s') + color('stub')), end()),
    field: `<div class="lcars-split">
<h2 class="lcars-title">Operations 4077</h2>
${codes(CODES, ' lcars-wide')}
${chart('Power')}${chart('Shields', ' hidden')}${chart('Cabin', ' hidden')}
${read([['Power', '82%', 'Online'], ['Shields', '64%', 'Raised'], ['Cabin', '46%', 'Nominal'], ['Impulse', '25%', 'Standby'], ['Deck 4', '18.5', 'Sealed'], ['Deck 5', '18.2', 'Open'], ['Relay 12', '0.98', 'Linked'], ['Bay 2', '0', 'Clear']], ' data-lcars-numbered')}
</div>`,
  }),
  deck({
    label: 'Control',
    sidebar: side(block('05', 'Bridge'), block('06', 'Aux', color('accent')), block('', '', ' grow')),
    far: mirror(block('19-55', '', color('accent')), block('', '', ' grow')),
    top: bar(cut('Control'), seg('', size('s') + color('stub')), seg('02-9', size('m') + color('block')), seg(), seg('14-83', size('m') + color('accent')), seg('20-118', size('l') + color('block')), end()),
    field: `<div class="lcars-bank">${[['Power', 82, [25, 50, 82, 100]], ['Shields', 64, [0, 32, 64, 100]], ['Cabin', 46, [30, 46, 60, 75]], ['Impulse', 25, [0, 25, 50, 100]], ['Lights', 50, [0, 20, 50, 100]], ['Comms', 75, [0, 40, 75, 100]]].map(([n, now, v], i) => set(id, n, now, v, i > 3 ? 'frame' : 'accent')).join('')}</div>`,
  }),
].join('\n'), ` data-lcars-side="start" id="${id}"`);

const pick = (key, name, options, c) => `<fieldset class="lcars-set"><legend class="lcars-sr">${name}</legend><div class="lcars-block"${color(c)} aria-hidden="true"><span>${name}</span></div>${options.map(([id, label, title = label], i) => `<label class="lcars-button"><input type="radio" name="home-${key}" value="${id}" data-set-${key}="${id}" aria-label="${title}"${i ? '' : ' checked'}><span>${label}</span></label>`).join('')}</fieldset>`;

export const home = ({ eras, links, version }) => screen([
  deck({
    label: 'Main display', at: 'bottom',
    sidebar: `<div class="lcars-side" role="radiogroup" aria-label="System on the main display">${[
      block('47', 'Display', color('accent')),
      ...Object.keys(HISTORY).map((n, i) => choice('home-system', n, `<span>0${i + 1}</span><span class="lcars-name">${n}</span>`, i === 0, 'lcars-block')),
      block('', '', `${color('frame')} grow:3`), block('71-2240', '', color('stub')), block('', '', `${color('frame')} grow:1`),
    ].join('')}</div>`,
    top: bar(seg('09-41', size('l')), seg('27-5', size('m') + color('block')), seg('', size('s') + color('accent')), seg(), seg('11-203', size('l') + color('block')), seg('', size('s') + color('stub')), end()),
    field: `<div class="home-head">${codes(CODES, ' lcars-wide')}<h1 class="lcars-title">LCARS <span>Design System</span></h1></div>
<div class="lcars-split">
<div>${Object.keys(HISTORY).map((n, i) => chart(n, i ? ' hidden' : '')).join('')}</div>
${read([['Condition', 'Green', 'Nominal'], ['Power', '82%', 'Online'], ['Shields', '64%', 'Raised'], ['Cabin', '46%', 'Nominal'], ['Impulse', '25%', 'Standby'], ['Deck 4', '18.5', 'Sealed'], ['Relay 12', '0.98', 'Linked'], ['Bay 2', '0', 'Clear']], ' data-lcars-numbered')}
</div>`,
  }),
  deck({
    label: 'Control',
    sidebar: `<nav class="lcars-side" aria-label="Site">${links.map(([href, label], i) => `<a class="lcars-block" href="${href}"${i === 1 ? color('accent') : ''}><span>0${i + 4}</span><span class="lcars-name">${label}</span></a>`).join('')}${block('', '', `${color('frame')} grow`)}</nav>`,
    top: bar(cut('Control'), seg('', size('s') + color('stub')), seg('02-9', size('m') + color('block')), seg(), seg('14-83', size('m') + color('accent')), seg(`V${version}`, size('l') + color('block')), end()),
    field: `<div class="lcars-split" data-lcars-even>
<div class="home-picks">${pick('theme', 'Era', eras, 'accent')}${pick('mode', 'Mode', [['dark', 'Dark'], ['light', 'Light'], ['print', 'Print']], 'accent')}${pick('condition', 'Alert', [['normal', 'Off', 'Off, condition green'], ['caution', 'Yellow', 'Yellow alert'], ['alert', 'Red', 'Red alert']], 'frame')}
<p class="lcars-prose">The computer screens of Star Trek’s Next Generation era, as color tokens, CSS parts and specs you can build with.</p>
<div class="home-go"><a class="lcars-button"${color('accent')} href="parts.html"><span>See every part</span></a><a class="lcars-button" href="#guide"><span>Read the guide</span></a></div></div>
<div class="home-levels">${slider('home-Power', 'Power', 82, [88, 96])}${slider('home-Shields', 'Shields', 64, [75, 90])}${slider('home-Cabin', 'Cabin', 46, [70, 88])}</div>
</div>`,
  }),
].join('\n'), ' data-lcars-side="start" id="home"');

export const parts = [
  { id: 'bar', title: 'Bar and heading', note: 'A run of segments. Cut a heading into it, and end it in a cap.', html: screen(bar(cut('Sensors'), seg('40-2', size('m') + color('accent')), seg('', size('s') + color('stub')), seg(), seg('11-203', size('l') + color('block')), end('09'))) },
  { id: 'block', title: 'Block', note: 'A square label or button in a sidebar.', html: screen(`<div class="lcars-side" style="width:var(--lcars-side)">${block('02', 'Helm')}${block('14', 'Relay', color('accent'))}${block('71-20', '', color('stub'))}${block('', '', color('frame'))}<button class="lcars-block" type="button" aria-pressed="true"><span>03</span><span class="lcars-name">Tactical</span></button></div>`) },
  { id: 'button', title: 'Button', note: 'Works on a button, a link, or a label round a radio or checkbox.', html: screen(`<div style="display:flex;flex-wrap:wrap;gap:var(--lcars-gap)"><button class="lcars-button" type="button"><span>Engage</span></button><button class="lcars-button" type="button" aria-pressed="true"><span>Pressed</span></button><a class="lcars-button" href="#button"${color('accent')}><span>A link</span></a><label class="lcars-button"${color('frame')}><input type="checkbox" checked><span>Checkbox</span></label></div>`) },
  { id: 'pill', title: 'Pill', note: 'One labeled reading, for status lines.', html: screen(`<div style="display:flex;flex-wrap:wrap;gap:0.8rem">${pill('Warp', '6.2')}${pill('Deck', 'Sealed', color('block'))}${pill('Aux', 'Standby', color('stub'))}</div>`) },
  ...['start', 'end', 'both'].map((where) => ({
    id: `deck-${where}`, title: { start: 'Deck', end: 'Deck, far side', both: 'Deck, bracket' }[where], note: 'A sidebar and a bar joined by an elbow. Stack two and their bars run side by side.',
    html: screen([
      deck({ label: `Upper deck, ${where}`, at: 'bottom', sidebar: side(block('01', 'Conn', color('accent')), block('02', 'Ops')), far: mirror(block('44-02', '', color('accent')), block('18-70')), top: bar(seg('63-7', size('l')), seg('', size('s') + color('accent')), seg(), end()), field: read([['Heading', '047', 'Mark 3'], ['Speed', '6.2', 'Warp']]) }),
      deck({ label: `Lower deck, ${where}`, sidebar: side(block('03', 'Aux')), far: mirror(block('36-11')), top: bar(cut('Relay', 'h3'), seg(), seg('', size('m') + color('block')), end()), field: read([['Signal', '98%', 'Clear']]) }),
    ].join('\n'), ` data-lcars-side="${where}"`),
  })),
  { id: 'title', title: 'Title', note: 'The largest line on a screen, top right.', html: screen('<h2 class="lcars-title">Vehicle status</h2>') },
  { id: 'bank', title: 'Bank', note: 'Settings as rows of buttons. The big number is the live value.', html: screen(`<div class="lcars-bank">${set('bank', 'Power', 82, [25, 50, 82, 100])}${set('bank', 'Shields', 64, [0, 32, 64, 100], 'frame')}</div>`) },
  { id: 'read', title: 'Readings', note: 'A list of names, values and words.', html: screen(read([['Warp core', '98%', 'Nominal'], ['Impulse', '82%', 'Nominal'], ['Plasma', '41%', 'Venting']], ' data-lcars-numbered')) },
  { id: 'codes', title: 'Codes', note: 'Number texture for an empty corner. Decoration only.', html: screen(codes(tail(CODES, 5))) },
  { id: 'chart', title: 'Chart', note: 'Twenty-four columns of light. Point at one to read it.', html: screen(chart('Shields')) },
  { id: 'slider', title: 'Slider', note: 'A range input. Drag it past the marks and its color and word change.', html: screen(`<div class="lcars-stack">${slider('s-normal', 'Shield power', 64, [75, 90])}${slider('s-caution', 'Core temperature', 81, [70, 88])}${slider('s-alert', 'Hull stress', 93, [60, 85])}</div>`) },
  { id: 'upright', title: 'Upright slider', note: 'The same input, standing up.', html: screen(`<div class="lcars-triple">${slider('u-1', 'Phase', 100, null, UPRIGHT)}${slider('u-2', 'Matter', 60, [75, 90], UPRIGHT)}${slider('u-3', 'Buffer', 0, null, UPRIGHT)}</div>`) },
  { id: 'gauge', title: 'Gauge', note: 'Shows a value and cannot be moved. It wraps a meter element.', html: screen(`<div class="lcars-stack">${gauge('Plasma', 41, [60, 85])}${gauge('Coolant', 72, [60, 85])}${gauge('Pressure', 96, [60, 85])}</div>`) },
  { id: 'state', title: 'State', note: 'One setting, three words: normal, caution, alert. Every part reads it.', html: screen(`<div class="lcars-stack">${['normal', 'caution', 'alert'].map((st) => `<div style="display:flex;flex-wrap:wrap;align-items:center;gap:var(--lcars-gap)"><div class="lcars-block" data-lcars-state="${st}"><span>02</span><span class="lcars-name">Block</span></div><button class="lcars-button" type="button" data-lcars-state="${st}"><span>Button</span></button>${pill('Pill', WORDS[st], ` data-lcars-state="${st}"`)}<span class="lcars-word" data-lcars-state="${st}">${WORDS[st]}</span></div>`).join('')}${read([['Warp core', '98%', 'Nominal'], ['Coolant', '31%', 'Low'], ['Plasma', '4%', 'Leak']]).replace(/<div>(?=<dt>Coolant)/, '<div data-lcars-state="caution">').replace(/<div>(?=<dt>Plasma)/, '<div data-lcars-state="alert">')}</div>`) },
  { id: 'sign', title: 'Alert sign', note: 'Bars close in on the words. Reduced motion holds them still.', html: screen(sign('Red alert')) },
];
