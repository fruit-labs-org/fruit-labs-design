# Launch checklist

## Done (checked locally)
- [x] Docs site, static export, 111 component pages with preview, code, props, guidelines
- [x] Homepage: hero, AI prompt / npm / shadcn / MCP copy box, example screens, live components
- [x] Search, light and dark, phone width
- [x] Install guides for web stacks; token files for Flutter and React Native
- [x] npm package builds; shadcn registry; MCP (remote Worker and stdio)
- [x] Version number, changelog page, get_changelog tool, update and bug rules for agents
- [x] TypeScript source, generated types and props tables, 28 extra examples
- [x] 6 page templates, theme builder, `init` CLI, translations and right-to-left
- [x] Interaction, accessibility (axe) and screenshot tests
- [x] License, name and logo policy, contributing, code owners, bug template, CI file
- [x] Logo, favicons, social image, sitemap, robots, llms.txt, 404 page

## Before launch
- [x] Commit, push, protect main
- [x] npm account and scope; publish both packages
- [x] Cloudflare deploy and domain
- [x] Cloudflare Web Analytics
- [ ] After deploy: run the AI prompt in an empty project with Claude Code and one other agent
- [ ] Compile fruit_tokens.dart in a Flutter project (not yet compiled)
- [ ] Manual accessibility check with a screen reader (automated checks pass)
- [x] SECURITY.md, code of conduct, skip-to-content link

## Before releasing 0.6.0
- [x] Portals, refs and types, CSS layers and --fd- tokens, table and forms, theme persistence, init, MCP, security headers, CI, consumer smoke tests, bundle budgets
- [ ] Review and commit; run CI on GitHub (the new workflow has not run there yet)
- [ ] `node apps/web/scripts/archive.mjs` after the final build
- [ ] Publish @fruit-labs/design 0.6.0 and design-mcp 0.3.0; deploy
- [ ] Enable private vulnerability reporting in the GitHub repo settings
- [ ] Screen reader pass (NVDA, VoiceOver) and Safari on a real phone

## After launch
- [ ] Figma library (left out at the user's request)
- [ ] Extra examples for the other components
- [ ] Strict TypeScript (source compiles with strict off; internals are loosely typed)
- [ ] Manual screen reader and keyboard audit
- [x] Linux screenshot baselines so CI can run visual tests
- [ ] Bundled translations
- [ ] Blocks beyond the 6 templates
- [ ] Syntax highlighting and "copy page as Markdown"
- [ ] Stable / beta labels; 1.0 with a migration guide (0.5 to 0.6 guide written)
- [ ] Automated releases from the changelog
