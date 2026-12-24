import { test, expect } from './fixtures.mjs';
const open = (page) => page.goto('http://lcars.test/docs/parts.html');
const control = (page, id) => page.locator(`.lcars-control:has(> #${id})`);

test('a slider moves by keyboard and its number, word and state follow', async ({ page }) => {
  await open(page);
  const input = page.locator('#s-normal');
  await input.focus();
  for (let i = 0; i < 12; i++) await page.keyboard.press('ArrowRight');
  await expect(control(page, 's-normal')).toHaveAttribute('data-lcars-state', 'caution');
  await expect(control(page, 's-normal').locator('output')).toHaveText('76');
  await expect(input).toHaveAttribute('aria-valuetext', '76, Caution');
  await page.keyboard.press('End');
  await expect(control(page, 's-normal')).toHaveAttribute('data-lcars-state', 'alert');
});

test('an upright slider rises with the up arrow', async ({ page }) => {
  await open(page);
  await page.locator('#u-3').focus();
  await page.keyboard.press('ArrowUp');
  await expect(page.locator('#u-3')).toHaveValue('1');
});

test('every slider and gauge is as wide as its control', async ({ page }) => {
  await open(page);
  const thin = await page.evaluate(() => [...document.querySelectorAll('.lcars-slider, .lcars-gauge')].filter((el) => Math.abs(el.getBoundingClientRect().width - el.parentElement.clientWidth) > 1).map((el) => el.id || el.className));
  expect(thin).toEqual([]);
});

test('a bank button sets the big number, by mouse and by keyboard', async ({ page }) => {
  await open(page);
  const set = page.locator('#bank .lcars-set').first();
  await set.getByRole('radio', { name: '25' }).click();
  await expect(set.locator('output')).toHaveText('25');
  await set.getByRole('radio', { name: '25' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(set.locator('output')).toHaveText('50');
});

test('min, max and a form reset are honored, and enhance can run twice', async ({ page }) => {
  await open(page);
  const at = await page.evaluate(async () => {
    const { enhance } = await import('http://lcars.test/js/lcars.js');
    const form = document.createElement('form');
    form.innerHTML = '<div class="lcars-control"><input class="lcars-slider" type="range" min="10" max="30" value="20"><output></output></div>';
    document.body.append(form);
    enhance(form); enhance(form);
    const el = form.firstChild, input = el.firstChild, seen = [el.style.getPropertyValue('--lcars-at')];
    input.value = 30; input.dispatchEvent(new Event('input', { bubbles: true }));
    seen.push(el.style.getPropertyValue('--lcars-at'));
    form.reset(); await new Promise((done) => setTimeout(done));
    return [...seen, el.style.getPropertyValue('--lcars-at'), el.querySelector('output').textContent];
  });
  expect(at).toEqual(['50', '100', '50', '20']);
});

test.describe('without scripts', () => {
  test.use({ javaScriptEnabled: false });
  test('a slider hides the number it cannot keep true, and a gauge keeps its own', async ({ page }) => {
    await open(page);
    await expect(control(page, 's-normal').locator('output')).toBeHidden();
    await expect(page.locator('#gauge output').first()).toHaveText('41');
    await expect(page.locator('#gauge output').first()).toBeVisible();
    await page.locator('#slider').screenshot({ path: 'node_modules/.cache/no-script.png' });
  });
});

test('the home screen drives its own readings and the page colors', async ({ page }) => {
  await page.goto('http://lcars.test/docs/index.html');
  const home = page.locator('#home');
  const row = (name) => home.locator('.lcars-read > div', { has: page.locator(`dt:text-is("${name}")`) });
  await home.getByRole('slider', { name: 'Shields' }).fill('95');
  await expect(row('Shields')).toHaveText(/95%Alert/);
  await expect(home.locator('.lcars-chart:visible')).toContainText('Now · 95%');
  await expect(home.getByRole('radio', { name: /Shields/ })).toBeChecked();
  await home.getByRole('radio', { name: 'Red alert' }).check();
  await expect(home).toHaveAttribute('data-lcars-state', 'alert');
  await expect(row('Condition')).toHaveText(/RedAlert/);
  await home.getByRole('radio', { name: 'VOY, Voyager' }).check();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'voy');
  await page.reload();
  await expect(home.locator('[data-set-theme="voy"]')).toBeChecked();
});
