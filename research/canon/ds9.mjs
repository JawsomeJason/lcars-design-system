#!/usr/bin/env node
// Writes tokens/themes/ds9.tokens.json from DS9 frame samples. The DVD captures read darker and greyer
// than the panels, so each role keeps the sample's hue and takes the TNG role's OKLab lightness, or the
// sample's own when that is lighter, and the TNG role's chroma, capped at 1.5 times the sample's.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '../..');
const s2l = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const l2s = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
const lab = (h) => {
  const [r, g, b] = [1, 3, 5].map((i) => s2l(parseInt(h.slice(i, i + 2), 16) / 255));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
};
const hex = ([L, a, b]) => {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return '#' + [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s]
    .map((c) => Math.round(Math.min(1, Math.max(0, l2s(c))) * 255).toString(16).padStart(2, '0')).join('');
};
const mean = (xs) => xs.reduce((t, x) => t + x, 0) / xs.length;
const chroma = ([, a, b]) => Math.hypot(a, b);
const retint = (tngHex, sampleHex) => {
  const [tL, ta, tb] = lab(tngHex), [L, a, b] = lab(sampleHex);
  const k = Math.min(chroma([0, ta, tb]), 1.5 * chroma([0, a, b])) / chroma([0, a, b]);
  return hex([Math.max(tL, Math.min(0.92, L * 1.1)), a * k, b * k]);
};

const SOURCE = {
  frame: '#865c37',
  block: '#55566e',
  accent: '#b9c981',
  stub: '#977352',
  text: '#9f8c77',
  'meter-on': '#74a7b6',
  'meter-off': '#9f8c77',
  data: '#9cd1f1',
};
const tng = JSON.parse(readFileSync(join(root, 'tokens/themes/tng.tokens.json'), 'utf8'));
const role = { $type: 'color' };
for (const [name, token] of Object.entries(tng.role)) {
  if (name.startsWith('$')) continue;
  const h = SOURCE[name] ? retint(token.$value.hex, SOURCE[name]) : token.$value.hex;
  role[name] = { $value: { colorSpace: 'srgb', components: [1, 3, 5].map((i) => +(parseInt(h.slice(i, i + 2), 16) / 255).toFixed(4)), hex: h } };
}
const theme = {
  $description: 'Deep Space Nine. Lower confidence than TNG and VOY: hues come from three episodes on DVD (The Maquis I, Paradise Lost, The Nagus), captured off set monitors, and lightness and chroma are matched to the TNG roles, because the captures read darker and greyer than the panels. Alert, focus and the inks are TNG stand-ins; no DS9 value was measured. Built by research/canon/ds9.mjs.',
  $extensions: { 'lcars.theme': { name: 'DS9', era: 'Deep Space Nine, station tans and slate', standIn: 'alert, focus and inks are TNG values' } },
  role,
  geometry: {
    $type: 'number',
    $description: 'Elbow and bar geometry in units u. Measured, spec/canon.md, from one partial elbow and two sidebars: sidebar 2.5 arms (canon 1.7 to 3.4), outer radius 0.6 arms, from the one elbow that gave a radius. Its 0.36 sidebars disagrees with the sidebar ratio, so the outer radius follows the arm. No inner radius was accepted, so it takes a third of the arm, as in the reference layout.',
    arm: { $value: 44 }, sidebar: { $value: 110 }, 'r-out': { $value: 26.4 }, 'r-in': { $value: 15 }, gap: { $value: 3 },
  },
};
const out = JSON.stringify(theme, null, 2).replace(/^(\s+)(0|1)(,?)$/gm, '$1$2.0$3') + '\n';
const file = join(root, 'tokens/themes/ds9.tokens.json');
if (process.argv.includes('--check')) {
  if (readFileSync(file, 'utf8') !== out) { console.error('stale: tokens/themes/ds9.tokens.json; run node research/canon/ds9.mjs'); process.exit(1); }
} else writeFileSync(file, out);
if (!process.argv.includes('--check')) console.log(Object.fromEntries(Object.entries(role).filter(([k]) => SOURCE[k]).map(([k, v]) => [k, v.$value.hex])));
