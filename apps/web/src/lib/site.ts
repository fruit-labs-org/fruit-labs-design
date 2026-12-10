import data from '@/content/components.json';

export const SITE = 'https://design.fruitlabs.online';
export const REPO = 'https://github.com/fruit-labs-org/fruit-labs-design';

export type Component = {
  name: string; slug: string; group: string; height: number;
  description: string; guidelines: string; props: string; keywords?: string;
};
export const components = data as Component[];

const ORDER = ['Foundations', 'Layout', 'Actions', 'Selection', 'Adjust', 'Forms', 'Display', 'Data', 'Charts', 'Feedback', 'Overlays', 'Navigation', 'Content', 'Agentic'];
export const groups = ORDER.map((group) => ({ group, items: components.filter((c) => c.group === group) })).filter((g) => g.items.length);

const BERRIES = ['cherry', 'tangerine', 'grape'] as const;
// Each component group has one Berry Trio colour, in order.
export const berryOf = (group: string) => BERRIES[Math.max(0, groups.findIndex((g) => g.group === group)) % 3];

export const docs = [
  { href: '/docs/installation/', title: 'Installation' },
  { href: '/docs/theming/', title: 'Theming' },
  { href: '/docs/custom-styles/', title: 'Custom styles' },
  { href: '/docs/foundations/', title: 'Foundations' },
  { href: '/docs/forms/', title: 'Forms' },
  { href: '/docs/nextjs/', title: 'Next.js' },
  { href: '/docs/tailwind/', title: 'Tailwind and shadcn' },
  { href: '/docs/testing/', title: 'Testing' },
  { href: '/docs/accessibility/', title: 'Accessibility' },
  { href: '/docs/security/', title: 'Security' },
  { href: '/docs/migration/', title: 'Migrate to 0.6' },
  { href: '/docs/agents/', title: 'AI coding agents' },
  { href: '/docs/mcp/', title: 'MCP server' },
  { href: '/docs/i18n/', title: 'Languages and RTL' },
  { href: '/templates/', title: 'Templates' },
  { href: '/theme-builder/', title: 'Theme builder' },
  { href: '/changelog/', title: 'Changelog' },
  { href: '/docs/mobile/', title: 'Flutter, Expo & React Native' },
];
