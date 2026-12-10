// axe checks for every component preview and the main pages, light and dark.
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { components } from './components.mjs';

const pages = ['/', '/components/', '/docs/installation/', '/themes/', '/docs/i18n/', '/docs/custom-styles/', '/docs/mcp/', ...['nextjs', 'tailwind', 'testing', 'accessibility', 'security', 'migration'].map((p) => `/docs/${p}/`), '/templates/', ...['dashboard', 'ai-chat', 'sign-in', 'settings', 'pricing', 'onboarding'].map((t) => `/templates/${t}/`), ...components.map((c) => `/components/${c.slug}/`)];
for (const scheme of ['light', 'dark']) {
  for (const path of pages) {
    test(`a11y ${scheme} ${path}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
      await page.goto(path);
      await page.waitForTimeout(500);
      let axe = new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']);
      if (path.startsWith('/components/') && path !== '/components/') axe = axe.include('main .preview');
      const { violations } = await axe.analyze();
      const bad = violations.filter((v) => ['serious', 'critical'].includes(v.impact));
      expect(bad.map((v) => `${v.id}: ${v.nodes.length}x ${v.nodes[0].target.join(' ')} | ${v.nodes[0].failureSummary?.split('\n')[1]?.trim()}`)).toEqual([]);
    });
  }
}
