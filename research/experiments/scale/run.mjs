#!/usr/bin/env node
// Loads the docs guide at several viewport widths and reads back how the frame scales: the unit, the
// arm, the sidebar, the elbow radii, the title's size, and whether anything overflows. Also shows
// that the unit follows the viewport, not the container, by measuring a mini panel in two widths of
// column on one page. Screenshots go to reference/experiments/scale/ (git-ignored).
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '../../..');
const out = join(root, 'reference/experiments/scale');
await mkdir(out, { recursive: true });

const browser = await chromium.launch();
const rows = [];
for (const width of [360, 768, 1280, 1920, 2560]) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  await page.goto(pathToFileURL(join(root, 'docs/index.html')).href);
  rows.push({
    width,
    ...(await page.evaluate(() => {
      // Custom properties read back unresolved; a probe element resolves them to px in context.
      const px = (el, p) => { const i = el.appendChild(document.createElement('i')); i.style.cssText = `position:absolute;width:${'var(' + p + ')'}`; const w = i.getBoundingClientRect().width; i.remove(); return w; };
      const frame = document.querySelector('.frame');
      const elbow = document.querySelector('.frame > .elbow');
      const title = document.querySelector('.frame > .top .cut');
      const top = document.querySelector('.frame > .top');
      return {
        u: +px(document.documentElement, '--u').toFixed(2),
        arm: Math.round(elbow.getBoundingClientRect().height - px(frame, '--tab') - px(frame, '--gap')),
        sidebar: Math.round(px(frame, '--sidebar')),
        rOut: Math.round(px(frame, '--r-out')),
        rIn: Math.round(px(frame, '--r-in')),
        titlePx: Math.round(parseFloat(getComputedStyle(title).fontSize)),
        titleClipped: title.scrollWidth > top.clientWidth,
        pageOverflow: document.documentElement.scrollWidth > innerWidth,
      };
    })),
  });
  await page.screenshot({ path: join(out, `docs-${width}.png`) });
  await page.close();
}
console.table(rows);

// Same viewport, two column widths: does a panel's arm follow its container?
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto(pathToFileURL(join(root, 'docs/index.html')).href);
const panels = await page.evaluate(() => {
  const panel = document.querySelector('.panel');
  const result = {};
  for (const w of [280, 900]) {
    const box = document.createElement('div');
    box.style.width = `${w}px`;
    box.append(panel.cloneNode(true));
    document.body.append(box);
    const p = box.firstElementChild;
    result[w] = { arm: Math.round(p.querySelector('.top').getBoundingClientRect().height),
      sidebar: Math.round(parseFloat(getComputedStyle(p).getPropertyValue('--sidebar'))) };
  }
  return result;
});
console.log('panel in a 280 px column vs a 900 px column, same viewport:', JSON.stringify(panels));
await browser.close();
