import { test, expect } from './fixtures.mjs';
const open = async (page, condition, scope) => {
  await page.goto('http://lcars.test/docs/parts.html');
  await page.locator(`.conditions input[value="${condition}"]`).check();
  await page.locator(`.conditions input[value="${scope}"]`).check();
};
const color = (locator, property) => locator.evaluate((el, p) => getComputedStyle(el)[p], property);
const frames = (page) => page.locator('#bridge .lcars-deck > .lcars-elbow:not(.lcars-mirror)');

test('an alert covers one deck or the whole screen, and readings keep their colors', async ({ page }) => {
  await open(page, 'normal', 'deck');
  const reading = page.locator('#bridge .lcars-read dd').first();
  const [calm, value] = [await color(frames(page).nth(1), 'backgroundColor'), await color(reading, 'color')];
  await open(page, 'alert', 'deck');
  expect(await color(frames(page).nth(0), 'backgroundColor')).toBe('rgb(255, 34, 0)');
  expect(await color(frames(page).nth(1), 'backgroundColor')).toBe(calm);
  await page.locator('.conditions input[value="screen"]').check();
  expect(await color(frames(page).nth(1), 'backgroundColor')).toBe('rgb(255, 34, 0)');
  expect(await color(reading, 'color')).toBe(value);
  await expect(page.locator('#bridge .lcars-sign')).toContainText('Red alert');
  await expect(page.locator('#bridge')).toContainText('Leak');
  await page.locator('.conditions input[value="normal"]').check();
  await expect(page.locator('#bridge')).not.toContainText(/Leak|Alert/i);
});

test('nothing flashes more than once a second, in any state', async ({ page }) => {
  for (const condition of ['caution', 'alert']) {
    await open(page, condition, 'screen');
    const periods = await page.evaluate(() => document.getAnimations().map((a) => a.effect.getTiming().duration));
    expect(periods.length).toBeGreaterThan(0);
    expect(Math.min(...periods)).toBeGreaterThanOrEqual(1000);
  }
});

test('reduced motion stops every animation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page, 'alert', 'screen');
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
});
