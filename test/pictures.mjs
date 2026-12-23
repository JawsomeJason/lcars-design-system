// A picture of every part in every era and state. `npm run test:pictures` compares, and
// `npm run test:pictures -- --update-snapshots=all` retakes them after a change you meant. Look at each one.
import { test, expect } from './fixtures.mjs';
import { readFileSync } from 'node:fs';
import { parts } from '../scripts/parts.mjs';

const eras = Object.keys(JSON.parse(readFileSync(new URL('../dist/tokens.json', import.meta.url))).themes);
const states = ['normal', 'caution', 'alert'];
const screens = ['operations', 'transporter', 'alert'];
const every = [...screens, ...parts.map((p) => p.id)];

test.skip(process.platform !== 'darwin', 'The pictures were taken on a Mac, and other systems draw type differently.');

async function open(page, { era, state = 'normal', mode = 'dark', width = 820 }) {
  await page.setViewportSize({ width, height: 900 });
  await page.goto('http://lcars.test/docs/parts.html');
  await page.evaluate(async ([era, state, mode]) => {
    document.documentElement.dataset.lcarsTheme = era;
    document.documentElement.dataset.lcarsMode = mode;
    for (const el of document.querySelectorAll('[data-part] .lcars-box > .lcars-screen')) el.dataset.lcarsState = state;
    document.querySelector('#alert .lcars-sign > strong').textContent = { normal: 'Condition green', caution: 'Yellow alert', alert: 'Red alert' }[state];
    await document.fonts.ready;
  }, [era, state, mode]);
}
const picture = (page, id) => page.locator(`#${id} .lcars-box`);
const same = { animations: 'disabled', maxDiffPixels: 12, threshold: 0.1 };

for (const era of eras) {
  for (const state of states) {
    test(`${era}, ${state}`, async ({ page }) => {
      await open(page, { era, state });
      for (const id of every) await expect.soft(picture(page, id), id).toHaveScreenshot(`${era}-${state}-${id}.png`, same);
    });
  }
}
for (const mode of ['light', 'print']) {
  test(`${mode} mode`, async ({ page }) => {
    for (const state of states) {
      await open(page, { era: 'tng', state, mode });
      for (const id of screens) await expect.soft(picture(page, id), id).toHaveScreenshot(`tng-${mode}-${state}-${id}.png`, same);
    }
  });
}
for (const width of [390, 500, 1440]) {
  test(`screens at ${width}px`, async ({ page }) => {
    await open(page, { era: 'tng', width });
    for (const id of screens) await expect.soft(picture(page, id), id).toHaveScreenshot(`tng-${width}-${id}.png`, same);
  });
}

test.describe('the pictures notice', () => {
  const breaks = {
    'a corner that is a little rounder': ['deck-start', '.lcars-screen { --lcars-r-out: calc(var(--lcars-arm) * 2.4) }'],
    'a color that is a little off': ['bar', '[data-lcars-theme="tng"] { --lcars-frame: #dd9c72 }'],
    'a gap that is one unit wider': ['bank', '.lcars-screen { --lcars-gap: calc(4 * var(--lcars-u)) }'],
    'a missing label': ['read', '.lcars-read dt { visibility: hidden }'],
  };
  for (const [name, [id, content]] of Object.entries(breaks)) {
    test(name, async ({ page }, info) => {
      test.skip(!['default', 'missing', 'none'].includes(info.config.updateSnapshots), 'Would retake the picture with the break in it.');
      test.fail();
      await open(page, { era: 'tng' });
      await page.addStyleTag({ content });
      await expect(picture(page, id)).toHaveScreenshot(`tng-normal-${id}.png`, { ...same, timeout: 1500 });
    });
  }
});
