// Screenshot of every component preview. Baselines are per operating system.
// Update after an intended change: pnpm test:visual --update-snapshots
import { test, expect } from '@playwright/test';
import { components } from './components.mjs';

for (const scheme of ['light', 'dark']) {
  for (const c of components) {
    test(`${c.slug} ${scheme}`, async ({ page }) => {
      await page.clock.setFixedTime(new Date('2026-01-15T10:00:00'));
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
      await page.goto(`/components/${c.slug}/`);
      await page.evaluate(() => document.fonts.ready);
      const preview = page.locator('main .preview').first();
      await expect(preview.locator('> :not(noscript)').first()).toBeAttached();
      // Popups flip at the viewport edge, so give every preview the same room.
      await preview.evaluate((el) => el.scrollIntoView({ block: 'center' }));
      await expect(preview).toHaveScreenshot(`${c.slug}-${scheme}.png`);
    });
  }
}
