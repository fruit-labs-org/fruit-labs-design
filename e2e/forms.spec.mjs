import { test, expect } from '@playwright/test';

let errors;
test.beforeEach(({ page }) => {
  errors = [];
  // WebKit reports fetches cancelled by a navigation as page errors.
  page.on('pageerror', (e) => { if (!e.message.includes('due to access control checks')) errors.push(e.message); });
});
test.afterEach(() => expect(errors).toEqual([]));

test('FormData: every control submits its value', async ({ page }) => {
  await page.goto('/__fixtures__/forms/');
  const form = page.locator('#native');
  await form.getByRole('button', { name: 'Send' }).click();
  expect(JSON.parse(await form.locator('> output').textContent())).toEqual({
    date: '2026-01-05', range: '2026-01-05/2026-01-09', time: '09:30', color: '#7A4DFF', one: 'b', many: 'a|c', combo: 'free text',
    tags: 'red|blue', volume: '40', price: '10|20', stars: '4', wifi: 'on', terms: 'on', phone: '98765', amount: '12000', otp: '1234',
  });
});

test('useForm: first invalid field is focused, summary links jump, then it submits', async ({ page }) => {
  await page.goto('/__fixtures__/forms/');
  const form = page.locator('#hooked');
  const name = form.getByRole('textbox', { name: 'Full name' });
  await form.getByRole('button', { name: 'Save' }).click();
  await expect(name).toBeFocused();
  await form.getByRole('link', { name: 'Pick a day.' }).click();
  await expect(form.getByRole('button', { name: /^Start/ })).toBeFocused();
  await form.getByRole('link', { name: 'Pick a plan.' }).click();
  await expect(form.getByRole('combobox', { name: 'Plan' })).toBeFocused();

  await name.fill('Ada');
  await form.getByRole('combobox', { name: 'Plan' }).click();
  await page.getByRole('option', { name: 'pro' }).click();
  await form.getByRole('button', { name: /^Start/ }).click();
  await page.locator('.fd-cal-day').getByText('15', { exact: true }).click();
  await form.locator('.fd-check').click();
  await form.getByRole('button', { name: 'Save' }).click();
  await expect(form.locator('output')).toHaveText('{"name":"Ada","plan":"pro","agree":true,"when":true}');
});

test('react-hook-form: register and Controller both work, errors focus the field', async ({ page }) => {
  await page.goto('/__fixtures__/forms/');
  const form = page.locator('#rhf');
  await form.getByRole('button', { name: 'Go' }).click();
  await expect(form.getByRole('textbox', { name: 'Email' })).toBeFocused();
  await form.getByRole('textbox', { name: 'Email' }).fill('a@b.co');
  await form.getByRole('button', { name: 'Go' }).click();
  await expect(form.getByRole('combobox', { name: 'Size' })).toBeFocused();
  await form.getByRole('combobox', { name: 'Size' }).click();
  await page.getByRole('option', { name: 'M' }).click();
  await form.getByRole('slider').press('End');
  await form.getByRole('button', { name: 'Go' }).click();
  await expect(form.locator('output')).toHaveText('{"email":"a@b.co","size":"M","level":100}');
});

// The range starts 2 March and ends 12 March 2026; US clocks go forward on 8 March.
for (const [locale, firstDay, title] of [['en-US', 'Su', 'March 2026'], ['en-GB', 'Mo', 'March 2026'], ['ar', /^(ال)?سبت$/, 'مارس'] /* engines abbreviate Arabic differently */]) {
  test(`dates: ${locale} names, week start and a range across a DST change`, async ({ page }) => {
    await page.goto(`/__fixtures__/dates/?locale=${locale}&zone=America/New_York`);
    await page.getByRole('button', { name: /^Stay/ }).click();
    const cal = page.locator('.fd-cal');
    await expect(cal.locator('.fd-cal-title')).toContainText(title);
    await expect(cal.locator('.fd-cal-dow').first()).toHaveText(firstDay);
    // Cells are keyed by position, so find days by their number whatever the language.
    await cal.locator('.fd-cal-day').filter({ hasText: /^12$/ }).click();
    // Both ends come back as midnight in the picker's zone: UTC-5 before the change, UTC-4 after.
    await expect(page.locator('#iso')).toHaveText('2026-03-02T05:00:00.000Z 2026-03-12T04:00:00.000Z');
    expect(await page.evaluate(() => new FormData(document.getElementById('f')).get('stay'))).toBe('2026-03-02/2026-03-12');
  });
}

test('table: 10,000 rows stay under 200 in the page, with keyboard rows and column resize', async ({ page }) => {
  await page.goto('/__fixtures__/table/');
  const big = page.locator('#big');
  expect(await big.locator('tr').count()).toBeLessThan(200);
  await expect(big.locator('table')).toHaveAttribute('aria-rowcount', '10001');
  const row = (i) => big.locator(`tr[data-row="${i}"]`);
  await row(0).focus();
  await page.keyboard.press('ArrowDown');
  await expect(row(1)).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#clicked')).toHaveText('Person 2');
  await page.keyboard.press('End');
  await expect(row(9999)).toBeFocused();
  await expect(row(9999)).toContainText('Person 10000');
  expect(await big.locator('tr').count()).toBeLessThan(200);
  await page.keyboard.press('Home');
  await expect(row(0)).toBeFocused();

  const th = big.locator('th', { hasText: 'Name' });
  const width = (await th.boundingBox()).width;
  const grip = big.getByRole('separator', { name: 'Resize Name' });
  await grip.press('ArrowRight');
  await expect.poll(async () => (await th.boundingBox()).width).toBeGreaterThan(width + 10);
  // The header stays put while the rows scroll.
  const top = (await th.boundingBox()).y;
  await big.locator('.fd-table-scroll').evaluate((el) => { el.scrollTop = 5000; });
  await expect.poll(async () => (await th.boundingBox()).y).toBe(top);
});

test('table: server sort does not reorder, shows loading, expands rows', async ({ page }) => {
  await page.goto('/__fixtures__/table/');
  const t = page.locator('#server');
  await t.getByRole('button', { name: 'Name' }).click();
  await expect(page.locator('#sort')).toHaveText('{"key":"name","dir":"asc"}');
  await expect(t.locator('table')).toHaveAttribute('aria-busy', 'true');
  await expect(t.locator('.fd-spinner')).toBeVisible();
  await page.getByRole('button', { name: 'Loaded' }).click();
  await t.getByRole('button', { name: 'Name' }).click();
  await expect(t.locator('tbody tr').first()).toContainText('Person 1'); // manual: the rows keep the server's order
  await page.getByRole('button', { name: 'Loaded' }).click();
  await t.getByRole('button', { name: 'Expand row' }).first().click();
  await expect(t.getByText('Details for Person 1')).toBeVisible();
});
