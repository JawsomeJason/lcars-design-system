#!/usr/bin/env node
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');
const json = (p) => JSON.parse(read(p));

const tokens = json('dist/tokens.json');
const css = read('css/lcars.css');
const roleNames = Object.keys(Object.values(tokens.themes)[0].modes.dark);

const handWrittenConsumers = {
  'css/lcars.css': css,
  'docs/site.css': read('docs/site.css'),
  'scripts/site.mjs': read('scripts/site.mjs'),
  'impl/shell/pill.sh': read('impl/shell/pill.sh'),
  'demo/pills.sh': read('demo/pills.sh'),
};
const usedBy = (role) =>
  Object.entries(handWrittenConsumers)
    .filter(([file, src]) =>
      file.endsWith('.sh') ? new RegExp(`lcars_pill(_\\w+)? ${role}\\b`).test(src) : src.includes(`--lcars-${role})`) || src.includes(`--lcars-${role},`) || src.includes(`'${role}'`))
    .map(([file]) => file);
const unused = roleNames.filter((r) => usedBy(r).length === 0);

const resolved = Object.values(tokens.themes).flatMap((t) => Object.values(t.modes));
const duplicates = [];
for (let i = 0; i < roleNames.length; i++)
  for (let j = i + 1; j < roleNames.length; j++)
    if (resolved.every((m) => m[roleNames[i]] === m[roleNames[j]])) duplicates.push([roleNames[i], roleNames[j]]);

const hardCoded = [];
const cssCode = css.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, ''));
const cssLines = css.split('\n');
cssCode.split('\n').forEach((decl, i) => {
  const line = cssLines[i];
  for (const m of decl.matchAll(/#[0-9a-f]{3,8}\b|(?<![\w-])(?:white|black)(?![\w-])|rgba?\(/gi))
    hardCoded.push({ line: i + 1, kind: 'color', value: m[0], text: line.trim().slice(0, 90) });
  if (/^\s*--u:/.test(decl) || /@media/.test(decl)) return;
  for (const m of decl.matchAll(/(?<![\w.-])(\d*\.?\d+)px\b/g))
    hardCoded.push({ line: i + 1, kind: 'length', value: m[0], text: line.trim().slice(0, 90) });
});

const anatomy = read('spec/anatomy.md').split('\n## Frame')[0];
const cssName = { arm: 'bar', 'bar-section': 'bar-s' };
const specLengths = [...anatomy.matchAll(/^\| `([a-z-]+)`\s*\|\s*([\d.]+)u\s*\|/gm)].map(([, name, u]) => {
  const declared = new RegExp(`--${cssName[name] ?? name}:\\s*calc\\(([\\d.]+) \\* var\\(--u\\)\\)`).exec(css)?.[1];
  return { name, spec: +u, css: declared === undefined ? null : +declared };
});
const specDrift = specLengths.filter((l) => l.css !== l.spec);

const canon = json('research/canon/measurements.json').summary;
const canonDrift = Object.entries(tokens.themes)
  .filter(([id]) => canon[id.toUpperCase()])
  .flatMap(([id, { geometry: g }]) => Object.entries({
    'sidebar/arm': g.sidebar / g.arm,
    'r_out/arm': g['r-out'] / g.arm,
    'r_in/arm': g['r-in'] / g.arm,
    'r_out/sidebar': g['r-out'] / g.sidebar,
  }).map(([ratio, value]) => {
    const range = canon[id.toUpperCase()][ratio];
    const verdict = !range ? 'no data' : value < range[0] ? 'below' : value > range[1] ? 'above' : 'inside';
    return { theme: id, ratio, value: +value.toFixed(2), canon: range ? `${verdict} ${range[0]}–${range[1]} (n=${range[2]})` : verdict };
  }));

const specs = readdirSync(join(root, 'spec')).map((f) => f.replace(/\.md$/, ''));
const components = ['frame', 'panel', 'elbow', 'bar', 'seg', 'cut', 'block', 'sh', 'btn', 'pill', 'meter', 'note', 'readout', 'list', 'input'];
const covered = { frame: 'anatomy', panel: 'anatomy', elbow: 'anatomy', bar: 'anatomy', seg: 'anatomy', cut: 'anatomy', block: 'anatomy', sh: 'anatomy', pill: 'pill', btn: 'components', meter: 'components', note: 'components', readout: 'components', list: 'components', input: 'components' };
const componentGaps = components
  .filter((c) => new RegExp(`\\.${c}\\b`).test(css))
  .map((c) => ({ component: c, spec: covered[c] && specs.includes(covered[c]) ? `spec/${covered[c]}.md` : null }));

const report = { unused, duplicates, hardCoded, specDrift, canonDrift, componentGaps };

if (process.argv.includes('--json')) {
  console.log(JSON.stringify(report, null, 2));
} else {
  const out = [];
  out.push(`# Gap audit`, ``, `## Unused roles (${unused.length})`, ``, unused.map((r) => `- \`${r}\``).join('\n') || 'None.');
  out.push(``, `## Roles equal in every theme and mode (${duplicates.length})`, ``, duplicates.map(([a, b]) => `- \`${a}\` = \`${b}\``).join('\n') || 'None.');
  const colors = hardCoded.filter((h) => h.kind === 'color');
  const lengths = hardCoded.filter((h) => h.kind === 'length');
  out.push(``, `## Hard-coded values in css/lcars.css (${colors.length} colors, ${lengths.length} px lengths)`, ``);
  out.push(...hardCoded.map((h) => `- line ${h.line}, ${h.kind} \`${h.value}\`: \`${h.text}\``));
  out.push(``, `## Spec vs CSS (${specDrift.length} drifts)`, ``, specDrift.map((d) => `- \`${d.name}\`: spec ${d.spec}u, CSS ${d.css ?? 'missing'}`).join('\n') || 'None.');
  out.push(``, `## Theme geometry vs canon`, ``, `| Theme | Ratio | Theme | Canon |`, `| --- | --- | --- | --- |`);
  out.push(...canonDrift.map((d) => `| ${d.theme} | ${d.ratio} | ${d.value} | ${d.canon} |`));
  out.push(``, `## Components without a spec`, ``, componentGaps.filter((c) => !c.spec).map((c) => `- \`.${c.component}\``).join('\n') || 'None.');
  console.log(out.join('\n'));
}
