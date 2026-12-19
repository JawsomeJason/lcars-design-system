#!/usr/bin/env node
import { chromium } from 'playwright';
import { mkdir, readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '../../..');
const out = join(root, 'reference/proof');
await mkdir(out, { recursive: true });
const axeSource = await readFile(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');

const canon = JSON.parse(await readFile(join(root, 'research/canon/measurements.json'), 'utf8')).summary;
const pages = { hud: 'examples/hud/index.html', docs: 'docs/index.html' };
const browser = await chromium.launch();
const report = {};
for (const [name, path] of Object.entries(pages)) {
  report[name] = {};
  for (const width of [390, 1024, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    await page.goto(pathToFileURL(join(root, path)).href, { waitUntil: 'networkidle' });
    await page.screenshot({ path: join(out, `${name}-${width}.png`) });
    report[name][width] = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth > innerWidth,
      spilledLabels: [...document.querySelectorAll('.block')].filter((b) => b.scrollWidth > b.clientWidth + 1).length,
      hiddenLabels: [...document.querySelectorAll('.block > span')].filter((s) => getComputedStyle(s).display === 'none').length,
    }));
    await page.close();
  }
  if (name === 'hud') report.geometry = {};
  for (const theme of ['tng', 'ds9', 'voy']) {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.goto(pathToFileURL(join(root, path)).href, { waitUntil: 'networkidle' });
    await page.evaluate((t) => (document.documentElement.dataset.theme = t), theme);
    const themed = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--lcars-frame') !== '');
    if (!themed) { report[name][`axe-${theme}`] = 'theme missing'; await page.close(); continue; }
    if (name === 'hud') {
      const px = await page.evaluate(() => {
        const frame = document.querySelector('.frame');
        const probe = (p) => { const i = frame.appendChild(document.createElement('i')); i.style.cssText = `position:absolute;width:var(${p})`; const w = i.getBoundingClientRect().width; i.remove(); return w; };
        return { arm: probe('--bar'), sidebar: probe('--sidebar'), rOut: probe('--r-out'), rIn: probe('--r-in') };
      });
      const ratios = { 'sidebar/arm': px.sidebar / px.arm, 'r_out/arm': px.rOut / px.arm, 'r_in/arm': px.rIn / px.arm, 'r_out/sidebar': px.rOut / px.sidebar };
      const series = canon[theme.toUpperCase()] ?? {};
      report.geometry[theme] = Object.fromEntries(Object.entries(ratios).map(([k, v]) => {
        const range = series[k];
        const verdict = !range ? 'no canon range' : v < range[0] ? 'below' : v > range[1] ? 'above' : 'inside';
        return [k, `${v.toFixed(2)} ${verdict}${range ? ` ${range[0]}–${range[1]}` : ''}`];
      }));
    }
    await page.addScriptTag({ content: axeSource });
    const res = await page.evaluate(async () => (await window.axe.run(document, { resultTypes: ['violations'] })).violations);
    report[name][`axe-${theme}`] = res.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length,
      sample: v.nodes[0]?.any?.[0]?.message?.slice(0, 140) }));
    await page.close();
  }
}
await browser.close();
console.log(JSON.stringify(report, null, 2));
