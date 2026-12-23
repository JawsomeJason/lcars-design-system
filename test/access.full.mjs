// The heavy pass, before a release: axe on every part in every era, state and mode.
import { test, expect } from './fixtures.mjs';
import AxeBuilder from '@axe-core/playwright';
const eras = ['tng', 'voy', 'fc', 'nem', 'pic', 'ld'];

const audit = async (page, label, within = 'main') => {
  const { violations } = await new AxeBuilder({ page }).include(within).analyze();
  return violations.flatMap((v) => v.nodes.map((n) => `${label}: ${v.id} on ${n.target.join(' ')} ${n.any[0]?.data?.contrastRatio ?? ''}`));
};
const set = (page, era, mode, state) => page.evaluate(([era, mode, state]) => {
  Object.assign(document.documentElement.dataset, { lcarsTheme: era, lcarsMode: mode });
  for (const el of document.querySelectorAll('[data-part] .lcars-box > .lcars-screen')) el.dataset.lcarsState = state;
}, [era, mode, state]);

for (const era of eras) {
  test(`axe, ${era}, every state and mode`, async ({ page }) => {
    await page.goto('http://lcars.test/docs/parts.html');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.evaluate(() => { for (const box of document.querySelectorAll('.lcars-chart')) box.hidden = false; });
    const found = [];
    for (const mode of ['dark', 'light', 'print']) for (const state of ['normal', 'caution', 'alert']) {
      await set(page, era, mode, state);
      found.push(...await audit(page, `${era} ${mode} ${state}`));
    }
    expect(found).toEqual([]);
  });
}

test('axe, the guide, every era and mode', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'The colors are the same in every browser.');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('http://lcars.test/docs/index.html');
  const found = [];
  for (const era of eras) for (const mode of ['dark', 'light', 'print']) {
    await page.locator(`.controls [data-set-theme="${era}"]`).click();
    await page.locator(`.controls [data-set-mode="${mode}"]`).click();
    found.push(...await audit(page, `${era} ${mode}`));
  }
  expect(found).toEqual([]);
});

test('the whole parts page works from the keyboard, with focus in view', async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'Safari tabs to links and buttons only when the reader turns that on.');
  await page.goto('http://lcars.test/docs/parts.html');
  const want = await page.evaluate(() => {
    const seen = new Set();
    return [...document.querySelectorAll('main :is(a[href], button, input, summary, pre[tabindex])')].filter((el) => {
      if (!el.checkVisibility()) return false;
      if (el.type !== 'radio') return true;
      if (seen.has(el.name)) return false;
      return seen.add(el.name);
    }).length;
  });
  const reached = new Set();
  for (let i = 0; i < want; i++) {
    await page.keyboard.press('Tab');
    reached.add(await page.evaluate(() => {
      const el = document.activeElement;
      const shown = el.matches('.lcars-button > input, .lcars-block > input') ? el.parentElement : el;
      const ringed = getComputedStyle(shown).outlineStyle !== 'none';
      return `${el.localName}#${el.id}.${el.name ?? ''}.${el.textContent.slice(0, 20)}.${[...document.querySelectorAll('*')].indexOf(el)}${ringed ? '' : ' NO RING'}`;
    }));
  }
  expect([...reached].filter((r) => r.endsWith('NO RING'))).toEqual([]);
  expect(reached.size).toBe(want);
});

test('high contrast mode keeps shapes and uses the reader’s colors', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Only Chromium can emulate it.');
  await page.emulateMedia({ forcedColors: 'active' });
  await page.goto('http://lcars.test/docs/parts.html');
  await page.evaluate(() => { document.querySelector('#bridge').dataset.lcarsState = 'alert'; });
  const seen = await page.evaluate(() => {
    const probe = document.createElement('i'); document.body.append(probe);
    const system = (name) => { probe.style.color = name; return getComputedStyle(probe).color; };
    const of = (sel, p) => getComputedStyle(document.querySelector(sel))[p];
    return { frame: [of('#bridge .lcars-elbow', 'backgroundColor'), system('CanvasText')], ink: [of('#bridge .lcars-block', 'color'), system('Canvas')], pressed: [of('#operations .lcars-button:has(:checked)', 'backgroundColor'), system('Highlight')] };
  });
  for (const [got, want] of Object.values(seen)) expect(got).toBe(want);
  expect(await audit(page, 'forced colors', '.lcars-box')).toEqual([]);
  await page.locator('#alert').screenshot({ path: 'node_modules/.cache/forced-alert.png' });
  await page.locator('#transporter').screenshot({ path: 'node_modules/.cache/forced-transporter.png' });
});
