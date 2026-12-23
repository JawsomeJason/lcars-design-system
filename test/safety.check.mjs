// The package must not change a page that loads it.
import { test, expect } from './fixtures.mjs';

const computed = (page) => page.evaluate(() => [...document.querySelectorAll('html, body, body *')].flatMap((el, i) =>
  [null, '::before', '::after', '::marker', '::placeholder'].map((pseudo) => {
    const style = getComputedStyle(el, pseudo);
    const own = [...style].filter((name) => !name.startsWith('--lcars-'));
    return [`${i} ${el.localName}${pseudo ?? ''}`, Object.fromEntries(own.map((name) => [name, style.getPropertyValue(name)]))];
  })));

const load = async (page, sheets) => {
  await page.goto('http://lcars.test/test/host.html');
  for (const sheet of sheets) await page.addStyleTag({ url: `http://lcars.test/css/${sheet}` });
};

test('computed styles on a plain host page are the same with and without the CSS', async ({ page }) => {
  await load(page, []);
  const before = await computed(page);
  await load(page, ['fonts.css', 'roles.css', 'lcars.css']);
  const after = await computed(page);
  expect(before.length).toBeGreaterThan(250);
  expect(after).toEqual(before);
});

test('the check above notices a bare selector', async ({ page }) => {
  await load(page, []);
  const before = await computed(page);
  await page.addStyleTag({ content: 'h3 { letter-spacing: 1px }' });
  expect(await computed(page)).not.toEqual(before);
});

test('every selector, variable and animation carries the prefix, and every part is in a layer', async ({ page }) => {
  await load(page, ['roles.css', 'lcars.css']);
  const loose = await page.evaluate(() => {
    const found = [];
    const walk = (rules, layered) => {
      for (const rule of rules) {
        if (rule instanceof CSSStyleRule) {
          let depth = 0;
          const list = [...rule.selectorText].map((c) => { depth += (c === '(') - (c === ')'); return c === ',' && !depth ? '\n' : c; }).join('').split('\n');
          for (const s of list) if (!/^\s*(:where\(|:is\()*\s*(\.lcars-|\[data-lcars-|\[class\^="lcars-|\[class\*=" lcars-)/.test(s)) found.push(`selector ${s}`);
          for (const name of rule.style) if (name.startsWith('--') && !name.startsWith('--lcars-')) found.push(`variable ${name}`);
          if (!layered && rule.selectorText.includes('.lcars-')) found.push(`unlayered ${rule.selectorText}`);
        }
        if (rule instanceof CSSKeyframesRule && !rule.name.startsWith('lcars-')) found.push(`animation ${rule.name}`);
        if (rule.cssRules && !(rule instanceof CSSKeyframesRule)) walk(rule.cssRules, layered || rule instanceof CSSLayerBlockRule);
      }
    };
    for (const sheet of document.styleSheets) if (sheet.ownerNode.localName === 'link') walk(sheet.cssRules, false);
    return found;
  });
  expect(loose).toEqual([]);
});

test('sizes follow the box, not the window', async ({ page }) => {
  await load(page, ['roles.css', 'lcars.css']);
  await page.evaluate(() => document.body.insertAdjacentHTML('beforeend', '<div class="lcars-box" data-lcars-theme="tng" style="width:600px"><div class="lcars-screen"><div class="lcars-bar"><i class="lcars-seg"></i></div></div></div>'));
  const height = () => page.locator('.lcars-bar').evaluate((el) => el.getBoundingClientRect().height);
  await page.setViewportSize({ width: 1600, height: 900 });
  const wide = await height();
  await page.setViewportSize({ width: 700, height: 900 });
  expect(await height()).toBe(wide);
  await page.locator('.lcars-box').evaluate((el) => { el.style.width = '1400px'; });
  expect(await height()).toBeGreaterThan(wide);
});
