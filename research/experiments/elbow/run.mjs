#!/usr/bin/env node
// Screenshots every elbow construction in Chromium, Firefox and WebKit into reference/experiments/elbow/
// (git-ignored), and records which CSS features each engine supports. analyze.py scores the shots.
import { chromium, firefox, webkit } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, '../../../reference/experiments/elbow');
await mkdir(out, { recursive: true });

const support = {};
for (const type of [chromium, firefox, webkit]) {
  const browser = await type.launch();
  const page = await browser.newPage({ viewport: { width: 2400, height: 900 }, deviceScaleFactor: 1 });
  await page.goto(pathToFileURL(join(here, 'index.html')).href);
  support[type.name()] = { version: browser.version(), ...(await page.evaluate(() => window.support)) };
  for (const stage of await page.locator('.stage').all()) {
    const id = await stage.getAttribute('data-id');
    await stage.locator('.elbow').screenshot({ path: join(out, `${type.name()}-${id}.png`) });
  }
  await browser.close();
}
await writeFile(join(out, 'support.json'), JSON.stringify(support, null, 2));
console.log(JSON.stringify(support, null, 2));
