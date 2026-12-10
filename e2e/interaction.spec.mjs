import { test, expect } from '@playwright/test';

let errors;
test.beforeEach(({ page }) => {
  errors = [];
  // WebKit reports fetches cancelled by a navigation as page errors.
  page.on('pageerror', (e) => { if (!e.message.includes('due to access control checks')) errors.push(e.message); });
});
test.afterEach(() => expect(errors).toEqual([]));

const open = async (page, slug) => {
  await page.goto(`/components/${slug}/`);
  const preview = page.locator('main .preview').first();
  await expect(preview.locator('> *').first()).toBeAttached();
  return preview;
};

test('select: pick with mouse and keyboard', async ({ page }) => {
  const p = await open(page, 'select');
  await page.getByRole('option', { name: /Jia Song/ }).click();
  await expect(p.getByText('Jia Song')).toBeVisible();
  await p.getByRole('combobox').first().press('ArrowDown');
  await expect(page.getByRole('listbox')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('listbox')).toHaveCount(0);
});

test('switch and checkbox toggle', async ({ page }) => {
  let p = await open(page, 'switch');
  const sw = p.getByRole('switch', { name: 'Bluetooth' });
  await sw.click();
  await expect(sw).toBeChecked();
  p = await open(page, 'checkbox');
  const box = p.getByRole('checkbox', { name: 'Sync photos' });
  await p.getByText('Sync photos').click();
  await expect(box).not.toBeChecked();
});

test('radio group moves selection', async ({ page }) => {
  const p = await open(page, 'radio-group');
  await p.getByText('Large').click();
  await expect(p.getByRole('radio', { name: 'Large' })).toBeChecked();
});

test('tabs select', async ({ page }) => {
  const p = await open(page, 'tabs');
  const tab = p.getByRole('tab', { name: 'Activity' });
  await tab.click();
  await expect(tab).toHaveAttribute('aria-selected', 'true');
});

test('accordion expands', async ({ page }) => {
  const p = await open(page, 'accordion');
  await p.getByRole('button', { name: 'How do refunds work?' }).click();
  await expect(p.getByText('Contact support within 14 days.')).toBeVisible();
});

test('stepper counts and respects the minimum', async ({ page }) => {
  const p = await open(page, 'stepper');
  const minus = p.getByRole('button', { name: /decrease/i }).first();
  await minus.click();
  await minus.click();
  await expect(minus).toBeDisabled();
});

test('menu closes on Escape and reopens', async ({ page }) => {
  const p = await open(page, 'menu');
  await expect(page.getByRole('menu')).toBeVisible();
  await page.getByRole('menuitem').first().press('Escape');
  await expect(page.getByRole('menu')).toHaveCount(0);
  await p.getByRole('button', { name: 'More actions' }).click();
  await expect(page.getByRole('menu')).toBeVisible();
});

test('toast appears', async ({ page }) => {
  const p = await open(page, 'toaster');
  await p.getByRole('button', { name: 'Show toast' }).click();
  await expect(page.locator('.fd-toast-title', { hasText: 'Saved to library' }).first()).toBeVisible();
});

test('form shows errors on empty submit', async ({ page }) => {
  const p = await open(page, 'form');
  await p.locator('button[type="submit"]').click();
  await expect(p.getByText('Enter your last name.')).toBeVisible();
  await expect(p.getByText('Enter your email.')).toBeVisible();
});

test('site search finds a component', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /search/i }).first().click();
  await page.keyboard.type('date');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/date|calendar/);
});

test('theme choice persists', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  await page.getByRole('button', { name: /theme|dark|light/i }).first().click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('theme builder updates the CSS and preview', async ({ page }) => {
  await page.goto('/themes/');
  await page.getByRole('button', { name: 'Grape' }).click();
  await expect(page.locator('pre').filter({ hasText: '--fd-accent: #7A4DFF;' })).toBeVisible();
  await expect(page.locator('.themed')).toHaveAttribute('style', /--fd-accent: ?#7A4DFF/);
});

test('theme builder language translates the preview and the export', async ({ page }) => {
  await page.goto('/theme-builder/');
  await page.getByRole('combobox', { name: /Preview language/ }).click();
  await page.getByRole('option', { name: /Tamil/ }).click();
  const canvas = page.locator('.tb-canvas');
  await expect(canvas).toHaveAttribute('lang', 'ta');
  await expect(canvas.getByRole('heading', { name: 'மேலோட்டம்' })).toBeVisible();
  await page.getByRole('combobox', { name: /Preview language/ }).click();
  await page.getByRole('option', { name: /Arabic/ }).click();
  await expect(canvas).toHaveAttribute('dir', 'rtl');
  await page.getByRole('combobox', { name: /Preview page/ }).click();
  await page.getByRole('option', { name: 'Team table' }).click();
  await expect(canvas.getByRole('heading', { name: 'الفريق' })).toBeVisible();
  await expect(canvas.getByText('الهندسة')).toBeVisible();
  await page.getByRole('button', { name: 'Export' }).click();
  await expect(page.locator('pre').filter({ hasText: 'LocaleProvider locale="ar" dir="rtl"' })).toBeVisible();
});

test('right-to-left: table checkboxes and list rows keep their spacing', async ({ page }) => {
  await page.goto('/docs/i18n/');
  const gap = await page.evaluate(() => {
    const el = document.createElement('div');
    el.dir = 'rtl';
    el.innerHTML = '<table class="fd-table"><tbody><tr><td class="fd-cell-check">x</td></tr></tbody></table><div class="fd-row"><div class="fd-row-main">x</div></div>';
    document.body.append(el);
    const css = (s) => getComputedStyle(el.querySelector(s));
    return [css('.fd-cell-check').paddingRight, css('.fd-row-main').paddingLeft];
  });
  expect(gap).toEqual(['20px', '16px']);
});

test('right-to-left: translated, mirrored, arrow keys reversed', async ({ page }) => {
  await page.goto('/docs/i18n/');
  const demo = page.locator('.rtl-demo');
  await expect(demo.getByRole('button', { name: 'الشهر التالي' })).toBeVisible();
  const tabs = demo.getByRole('tab');
  const [first, second] = await Promise.all([tabs.nth(0).boundingBox(), tabs.nth(1).boundingBox()]);
  expect(first.x).toBeGreaterThan(second.x);
  await tabs.nth(0).press('ArrowLeft');
  await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
  const slider = demo.getByRole('slider');
  await slider.press('ArrowLeft');
  await expect(slider).toHaveAttribute('aria-valuenow', '31');
  // 30% is measured from the right edge
  const [thumb, track] = await Promise.all([slider.boundingBox(), demo.locator('.fd-slider-track').boundingBox()]);
  expect(thumb.x + thumb.width / 2).toBeGreaterThan(track.x + track.width / 2);
});

test('calendar opens on the month of its default value', async ({ page }) => {
  await page.goto('/docs/i18n/');
  await page.getByText('English', { exact: true }).click();
  await expect(page.locator('.rtl-demo .fd-cal-title')).toHaveText('January 2026');
});

const dayBox = async (root, label) => {
  const b = await root.getByRole('button', { name: label }).boundingBox();
  return [b.x + b.width / 2, b.y + b.height / 2];
};

test('date range: click, hover preview, drag both ways, one day', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-01-15T10:00:00'));
  const p = await open(page, 'date-picker');
  const trigger = p.locator('.fd-select-trigger');
  const day = (n) => page.getByRole('button', { name: `Jan ${String(n).padStart(2, '0')} 2026` });

  await trigger.click();
  await day(5).click();
  await day(8).hover();
  await expect(page.locator('.fd-cal-day--range')).toHaveCount(2);
  await expect(page.locator('.fd-cal-day--preview')).toHaveText('8');
  await day(8).click();
  await expect(page.locator('.fd-cal')).toHaveCount(0);
  await expect(trigger).toContainText(/Jan 5.*Jan 8|5 Jan.*8 Jan/);

  // Drag backwards: the range shows while dragging and the dates end up in order.
  await trigger.click();
  await page.mouse.move(...(await dayBox(page, 'Jan 22 2026')));
  await page.mouse.down();
  await page.mouse.move(...(await dayBox(page, 'Jan 13 2026')), { steps: 8 });
  await expect(page.locator('.fd-cal-day--range')).toHaveCount(8);
  await page.mouse.up();
  await expect(trigger).toContainText(/Jan 13.*Jan 22|13 Jan.*22 Jan/);

  // The same day twice is a one-day range.
  await trigger.click();
  await day(9).click();
  await day(9).click();
  await expect(page.locator('.fd-cal')).toHaveCount(0);
  await expect(trigger).not.toContainText('–');

  // Keyboard still works after a drag.
  await trigger.click();
  await day(6).focus();
  await page.keyboard.press('Enter');
  await day(7).focus();
  await page.keyboard.press('Enter');
  await expect(trigger).toContainText(/Jan 6.*Jan 7|6 Jan.*7 Jan/);
});

test('date picker: one date', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-01-15T10:00:00'));
  await page.goto('/components/date-picker/');
  const p = page.locator('main .preview').nth(1);
  await p.locator('.fd-select-trigger').click();
  await page.getByRole('button', { name: 'Jan 20 2026' }).click();
  await expect(p.locator('.fd-select-trigger')).toContainText('20');
});

test('corners follow the radius tokens', async ({ page }) => {
  const p = await open(page, 'calendar');
  await page.addStyleTag({ content: ':root{--fd-radius-xs:0px;--fd-radius-sm:0px;--fd-radius-md:0px;--fd-radius-lg:0px;--fd-radius-xl:0px}' });
  await expect(p.locator('.fd-cal')).toHaveCSS('border-radius', '0px');
});

test('narrow screens: strength text sits under full-width bars, nothing sticks out', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/components/password-field/');
  const meter = page.locator('main .preview .fd-strength').first();
  const bars = await meter.locator('.fd-strength-bars').boundingBox();
  const text = await meter.locator(':scope > span').boundingBox();
  expect(text.y).toBeGreaterThanOrEqual(bars.y + bars.height);
  expect(Math.abs(bars.width - (await meter.boundingBox()).width)).toBeLessThan(1);
  for (const slug of ['text-field', 'approval-card']) {
    await page.goto(`/components/${slug}/`);
    const out = await page.locator('main .preview').first().evaluate((el) => {
      const edge = el.getBoundingClientRect().right;
      return [...el.querySelectorAll('.fd-field-help, .fd-input, .fd-btn')].filter((x) => x.getBoundingClientRect().right > edge + 1).map((x) => x.className);
    });
    expect(out).toEqual([]);
  }
});

/** The element is the topmost thing at its own centre and corners: nothing clips or covers it. */
const unclipped = (locator) => locator.evaluate((el) => {
  const r = el.getBoundingClientRect();
  return [[r.left + 4, r.top + r.height / 2], [r.right - 4, r.top + r.height / 2], [r.left + r.width / 2, r.bottom - 4]]
    .every(([x, y]) => el.contains(document.elementFromPoint(x, y)));
});

test('portals: popups escape overflow hidden and transform, and focus returns', async ({ page }) => {
  await page.goto('/__fixtures__/portals/');
  const trigger = page.getByRole('button', { name: 'Actions' });
  await trigger.click();
  await expect(page.getByRole('menuitem', { name: 'Rename' })).toBeFocused();
  expect(await unclipped(page.getByRole('menu'))).toBe(true);
  const [t, m] = await Promise.all([trigger.boundingBox(), page.getByRole('menu').boundingBox()]);
  await expect.poll(async () => Math.abs((await page.getByRole('menu').boundingBox()).x - t.x)).toBeLessThan(2); // after the open animation
  expect(m.y).toBeGreaterThanOrEqual(t.y + t.height);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('menu')).toHaveCount(0);
  await expect(trigger).toBeFocused();

  const select = page.getByRole('combobox', { name: 'Fruit' });
  await select.click();
  expect(await unclipped(page.getByRole('listbox'))).toBe(true);
  await page.getByRole('option', { name: 'Plum' }).click();
  await expect(select).toHaveText(/Plum/);
  await expect(select).toBeFocused();

  await page.getByRole('button', { name: 'Tip' }).hover();
  const tip = page.getByRole('tooltip');
  await expect(tip).toHaveCSS('opacity', '1');
  const [tb, bb] = await Promise.all([tip.boundingBox(), page.getByRole('button', { name: 'Tip' }).boundingBox()]);
  expect(tb.y + tb.height).toBeLessThanOrEqual(bb.y);
});

test('portals: select inside a modal, stacked modals and Escape one at a time', async ({ page }) => {
  await page.goto('/__fixtures__/portals/');
  // Opened from the keyboard: Safari does not focus a button on a mouse click, so there would be nothing to return to.
  const open = page.getByRole('button', { name: 'Open modal' });
  await open.press('Enter');
  const first = page.getByRole('dialog', { name: 'First' });
  expect(await unclipped(first)).toBe(true);
  expect(await page.locator('#behind').evaluate((el) => !!el.closest('[inert]'))).toBe(true);
  await expect(page.locator('body')).toHaveCSS('overflow', 'hidden');

  await page.getByRole('combobox', { name: 'Size' }).click();
  expect(await unclipped(page.getByRole('listbox'))).toBe(true);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('listbox')).toHaveCount(0);
  await expect(first).toBeVisible();

  await page.getByRole('button', { name: 'More' }).click();
  await page.getByRole('button', { name: 'Inside popover' }).click();
  await expect(page.getByRole('dialog', { name: 'More' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(first).toBeVisible();

  const second = page.getByRole('button', { name: 'Open second' });
  await second.press('Enter');
  await expect(page.getByRole('dialog', { name: 'Second' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog', { name: 'Second' })).toHaveCount(0);
  await expect(first).toBeVisible();
  await expect(second).toBeFocused();
  await expect(page.locator('body')).toHaveCSS('overflow', 'hidden');
  await page.keyboard.press('Escape');
  await expect(first).toHaveCount(0);
  await expect(open).toBeFocused();
  await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden');
  expect(await page.locator('[inert]').count()).toBe(0);
});

test('tailwind v4: its radius, shadow and font are untouched, and its classes override ours', async ({ page }) => {
  await page.goto('/__fixtures__/tailwind/');
  const plain = page.locator('#plain');
  await expect(plain).toHaveCSS('border-radius', '6px');
  await expect(plain).toHaveCSS('box-shadow', /rgba\(0, 0, 0, 0\.1\) 0px 4px 6px -1px/);
  await expect(plain).toHaveCSS('font-family', /system-ui|-apple-system/);
  await expect(plain).not.toHaveCSS('font-family', /DM Sans/); // Fruit's --fd-font-sans does not leak into font-sans
  const own = page.getByRole('button', { name: 'Fruit' }), over = page.getByRole('button', { name: 'Overridden' });
  // Preflight does not strip the component…
  await expect(own).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  await expect(own).not.toHaveCSS('border-radius', '0px');
  // …and utilities beat it.
  await expect(over).toHaveCSS('border-radius', '0px');
  expect(await over.evaluate((el) => getComputedStyle(el).backgroundColor)).not.toBe(await own.evaluate((el) => getComputedStyle(el).backgroundColor));
  await expect(page.getByTestId('card')).toHaveCSS('padding', '0px');
});

test('skip link is first and moves focus to the content', async ({ page, browserName }) => {
  await page.goto('/docs/security/');
  // Safari only tabs to links with Option held.
  await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#main')).toBeFocused();
});

test('ThemeProvider remembers the choice under storageKey', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/__fixtures__/theme/');
  await page.getByRole('button', { name: 'light' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  expect(await page.evaluate(() => localStorage.getItem('my-theme'))).toBe('dark');
  await page.reload();
  await expect(page.getByRole('button', { name: 'dark' })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});
