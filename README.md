<img src="apps/web/public/brand/fruit-design-lockup@2x.png" alt="Fruit Design" width="320">

# Fruit Design

Calm, glassy, rounded React components and CSS for web apps, light and dark. 111 components, including agent and chat UI.

**Docs:** https://design.fruitlabs.online

> **Status:** version 0.6.1 is the latest release; an early release, so read the [changelog](CHANGELOG.md) before upgrading. On npm as [`@fruit-labs/design`](https://www.npmjs.com/package/@fruit-labs/design) and [`@fruit-labs/design-mcp`](https://www.npmjs.com/package/@fruit-labs/design-mcp).

## Use it

```bash
npx @fruit-labs/design init     # install, import styles, add agent rules and MCP
# or
npm install @fruit-labs/design
```

```jsx
import { Button } from '@fruit-labs/design';
import '@fruit-labs/design/tokens.css';
import '@fruit-labs/design/styles.css';

export default () => <Button onClick={() => alert('Hi')}>Continue</Button>;
```

Needs React 18 or newer.

| Way in | How |
| --- | --- |
| npm | `@fruit-labs/design` |
| shadcn CLI (copies TypeScript source) | `npx shadcn@latest add https://design.fruitlabs.online/r/button.json` |
| AI coding agents | MCP at `https://design.fruitlabs.online/mcp`, or `npx -y @fruit-labs/design-mcp@latest` |
| Other web stacks | The CSS classes and tokens |
| Flutter, Expo, React Native | Token files only, at `/docs/mobile/` |

Also included: page templates, a theme builder, translations and right-to-left layout (`LocaleProvider`).

## Repository

| Folder | What it is |
| --- | --- |
| `packages/react` | Components (TypeScript), CSS and the `init` CLI |
| `packages/tokens` | Design tokens (CSS and JSON) |
| `packages/mcp` | MCP server |
| `apps/web` | Docs site (Next.js static export) |
| `worker` | Cloudflare Worker: the site plus `/mcp` |
| `e2e` | Interaction, accessibility and screenshot tests |

## Develop

Needs Node 24 and pnpm 12.

```bash
pnpm install
pnpm dev           # docs site on http://localhost:3000
pnpm build         # packages, and the static site in apps/web/out
pnpm test          # unit tests
pnpm exec playwright install chromium firefox webkit
pnpm test:e2e      # interaction and accessibility (Chromium, Firefox, WebKit), after a build
pnpm test:visual   # screenshots, after a build
pnpm preview       # the built site with /mcp, through wrangler
```

## Versions

[Semantic versioning](CHANGELOG.md). Before 1.0, a minor version may contain breaking changes.

Designed and developed by [Vishwanath](https://github.com/ms-vishwanath), open-source contributor.

[Contributing](CONTRIBUTING.md) · Code: MIT © Fruit Labs. The Fruit names and logo files are not MIT; see [TRADEMARK.md](TRADEMARK.md).
