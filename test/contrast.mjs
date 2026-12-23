// Every text role on the page, and the ink on every fill, reaches 4.5:1 in every theme and mode.
import { readFileSync } from 'node:fs';
const { themes } = JSON.parse(readFileSync(new URL('../dist/tokens.json', import.meta.url)));
const linear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const luminance = (hex) => [0.2126, 0.7152, 0.0722].reduce((sum, w, i) => sum + w * linear(parseInt(hex.slice(1 + 2 * i, 3 + 2 * i), 16) / 255), 0);
const ratio = (a, b) => { const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x); return (hi + 0.05) / (lo + 0.05); };
const pairs = [
  ...['text', 'display', 'data', 'data-hi', 'value', 'alert-text', 'ok-text', 'warning-text', 'muted-text', 'removed', 'added'].map((r) => [r, 'bg']),
  ['frame-ink', 'frame'], ['ink', 'block'], ['ink', 'accent'], ['ink', 'stub'], ['alert-ink', 'alert'], ['ink', 'yellow'], ['ink', 'alert-pale'],
];
const low = Object.entries(themes).flatMap(([id, t]) => Object.entries(t.modes).flatMap(([mode, role]) =>
  pairs.filter(([a, b]) => ratio(role[a], role[b]) < 4.5).map(([a, b]) => `${id} ${mode}: ${a} on ${b} is ${ratio(role[a], role[b]).toFixed(2)}`)));
if (low.length) { console.log(low.map((l) => `     ${l}`).join('\n')); process.exit(1); }
