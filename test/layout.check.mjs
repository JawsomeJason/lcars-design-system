// No label is painted over, cut off or pushed off the screen at any width, with or without the script.
import { test, expect } from './fixtures.mjs';

const WIDTHS = [320, 360, 390, 430, 500, 620, 760, 900, 1100, 1440, 1920];

const tall = async (page, width) => page.setViewportSize({ width, height: await page.evaluate(() => document.documentElement.scrollHeight) });

const covered = (page) => page.evaluate(() => {
  const paints = (el, x, y) => { const r = el.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; };
  const bad = [];
  const walker = document.createTreeWalker(document.querySelector('main'), NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const el = node.parentElement;
    if (!node.data.trim() || !el.closest('.lcars-screen') || !el.checkVisibility({ visibilityProperty: true }) || el.closest('.lcars-sr, .lcars-levels li, legend, option, meter') || getComputedStyle(el).clipPath !== 'none') continue;
    const range = document.createRange();
    range.selectNodeContents(node);
    const box = range.getBoundingClientRect();
    if (box.left < -0.5 || box.right > innerWidth + 1.5) bad.push(`${node.data.trim()}: off the screen`);
    for (const [x, y] of [[0.1, 0.35], [0.5, 0.35], [0.9, 0.35], [0.1, 0.8], [0.5, 0.8], [0.9, 0.8]]) {
      const at = [box.left + box.width * x, box.top + box.height * y];
      const top = document.elementFromPoint(...at);
      if (top && paints(top, ...at) && !(top.contains(el) || el.contains(top) || top.matches('.lcars-button > input, .lcars-block > input') && top.parentElement.contains(el))) { bad.push(`${node.data.trim()}: under ${top.className || top.localName}`); break; }
    }
  }
  for (const box of document.querySelectorAll('.lcars-control, .lcars-stack, .lcars-triple, .lcars-split, .lcars-field, .lcars-side, .lcars-set, .lcars-chart')) {
    const outer = box.getBoundingClientRect();
    for (const child of box.children) {
      if (!child.checkVisibility() || child.matches('.lcars-sr')) continue;
      const inner = child.getBoundingClientRect();
      if (inner.bottom > outer.bottom + 2 || inner.right > outer.right + 2) bad.push(`${child.className} spills out of ${box.className}`);
    }
  }
  return bad;
});

for (const width of WIDTHS) {
  test(`every label is whole at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('http://lcars.test/docs/parts.html');
    await page.evaluate(() => document.fonts.ready);
    await tall(page, width);
    expect(await covered(page)).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  });
}

test('the check notices a number cut off by the bar under it', async ({ page }) => {
  await page.goto('http://lcars.test/docs/parts.html');
  await page.addStyleTag({ content: '#transporter .lcars-value { margin-bottom: -20px }' });
  await tall(page, 1280);
  expect(await covered(page)).toContainEqual(expect.stringContaining('100: under lcars-slider'));
});
