#!/usr/bin/env node
// Checks the proof screen (examples/hud) and the docs guide: screenshots at three widths, an axe scan
// per theme, horizontal overflow, and whether sidebar labels fit their blocks. Screenshots go to
// reference/proof/ (git-ignored); the numbers print as JSON.
import { chromium } from 'playwright';
import { mkdir, readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '../../..');
const out = join(root, 'reference/proof');
await mkdir(out, { recursive: true });
const axeSource = await readFile(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');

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
      // A label wider than its block spills past the shape: the bar no longer holds its text.
      spilledLabels: [...document.querySelectorAll('.block')].filter((b) => b.scrollWidth > b.clientWidth + 1).length,
      hiddenLabels: [...document.querySelectorAll('.block > span')].filter((s) => getComputedStyle(s).display === 'none').length,
    }));
    await page.close();
  }
  for (const theme of ['tng', 'voy']) {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.goto(pathToFileURL(join(root, path)).href, { waitUntil: 'networkidle' });
    await page.evaluate((t) => (document.documentElement.dataset.theme = t), theme);
    await page.addScriptTag({ content: axeSource });
    const res = await page.evaluate(async () => (await window.axe.run(document, { resultTypes: ['violations'] })).violations);
    report[name][`axe-${theme}`] = res.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length,
      sample: v.nodes[0]?.any?.[0]?.message?.slice(0, 140) }));
    await page.close();
  }
}
await browser.close();
console.log(JSON.stringify(report, null, 2));
