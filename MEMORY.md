# Project memory
_Last updated: 2026-12-03 by Codex_

## Current goal
Fruit Design 0.5.2 is released (npm, GitHub release v0.5.2, live site). MCP stays 0.2.1.

## In progress
- No work in progress.

## Next steps
0. Theme builder languages: native review of Arabic/Tamil; translate other preview pages or add languages if users ask.
1. Test touch date dragging on a real phone and verify Safari.
2. Check visits appear in Cloudflare Web Analytics (configuration is in apps/web/src/app/layout.tsx).
3. Try the homepage AI prompt in an empty project with a real agent.
4. See CHECKLIST.md "After launch".

## Decisions
- 2026-12-04: Studio is a separate page; nav "Theme builder" links point to it; old `/themes/` is left as it was (user: do not affect current routes).
- 2026-12-03: Agents update the library to the latest version without asking, then check the app, undo if broken, and report (user's choice). Project rules that pin or ask first win.
- npm publish needs the user's own sign-in approval (agents cannot); new versions appear a few minutes later.
- 2026-12-03: Commits have the user as sole author: no Co-Authored-By or AI attribution lines.
- 2026-12-03: Site look: colour blocks lead, plus big berries and glass. Homepage is for non-technical people (copy prompt, paste, build).
- 2026-12-03: MIT + TRADEMARK.md (open source; names protected). Copyright "Fruit Labs".
- 2026-12-03: No native Expo components; guide page only.
- 2026-12-03: Remote MCP is a Worker beside the static export; a stdio package shares its core.
- 2026-12-03: Commits use the ms-vishwanath GitHub noreply identity (set in repo git config).

## Open questions / blockers
- Accessibility: automated checks pass; no manual screen reader audit.
- npm org `fruit-labs` exists (owner: user `fruit-labs-org`).

## Roadmap done, awaiting user review (user asked 2026-12-03; all static; no Figma)
- [x] 1 e2e: interaction, axe a11y, screenshots  - [x] 2 TypeScript source (screenshots unchanged)  - [x] 3 props tables + 28 extra examples
- [x] 4 page templates  - [x] 5 theme builder  - [x] 6 `init` CLI  - [x] 7 RTL + i18n

## Log
- 2026-12-04: Theme builder language dropdown in preview bar; all preview pages in Arabic (DOM text swap, preview only); RTL spacing fixes in library CSS. Library fixes are on the site but NOT on npm (needs 0.5.3 release, user sign-in). Site-wide /ar/ attempt set aside in git stash (user: language only in theme builder).
- 2026-12-04: Theme builder preview language (en, ta, ar RTL) from user feedback; in share links, prompt, CSS, tokens. Strings in apps/web/src/lib/locales.ts. Website only, no npm release. Deployed (commit 63eeac9, Worker a76a9db1-8f3e-4a50-b6f0-3b54ef3a75f6), CI green. Only menu + Dashboard sample text translated; Arabic wording needs a native review.
- 2026-12-04: npm latest 0.5.2 verified (published CSS has the fix), tag and GitHub release v0.5.2 created. A publish 404 meant the npm token had expired: `npm login` fixes it.
- 2026-12-04: 0.5.2 (commit c22ef3d, Worker 24b92bbf-e711-4b1c-ac92-6e07faf301e9): strength meter stacked, narrow-screen overlap fixes, 320px layout rules in guide.md; 268 e2e + 222 visual pass.
- 2026-12-04: Deployed (commit dadab9f, Worker 50e61a2f-5500-4d56-9671-a2d7c604bdfe), live verified. Theme builder Export opens a dialog; Download as PDF via browser print (PrintBook in StudioBuilder.tsx). Not yet checked in the real print window or Safari.
- 2026-12-04: Deployed (commit ba96d58, Worker 7645c8d6-84a7-4631-8297-59ca02dbb6ee), live pages verified. Theme builder studio at `/theme-builder/` (web only, no package release): themes, layouts, device sizes up to 4K, 16 preview pages, prompt/token export; nav and homepage link to it, `/themes/` kept. Files: apps/web/src/{app/theme-builder,components/StudioBuilder.tsx,components/BuilderScreens.tsx,lib/builder.ts}.
- 2026-12-04: Rewrote titles/descriptions for search (home, components, templates, MCP, agents, theming). Deployed to design.fruitlabs.online (Worker c49308d5-65fc-47bc-afdf-5255f48b586c); live titles verified.
- 2026-12-03: Verified GitHub v0.5.1 at `3de2efc`, npm `latest` at design 0.5.1 and design-mcp 0.2.1, and Cloudflare production Worker `4f11d1fb-c466-4b38-aadc-3bdf2058aab4`. The site's version endpoint returns 0.5.1, live MCP `initialize` returns 0.2.1, and live MCP `get_changelog` matches the site's changelog exactly. Local production build and all four unit tests passed.
- 2026-12-03: 0.5.0 / MCP 0.2.0: range drag in Calendar and DatePicker, all corners follow --radius-*, custom styles guide (apps/web/src/content/custom-styles.md feeds the page, MCP get_custom_styles and llms-full.txt).
- 2026-12-03: Site redesign (PageHead, Toc, ViewTabs, CopyPrompt, ComponentList, Thumb). Keep heading styles scoped to direct children of main so they do not leak into previews.
- 2026-12-03: SEO (canonicals, unique descriptions, titles, JSON-LD, npm keywords, GitHub topics). User still to add Search Console and Bing. npm keywords ship with the next publish.
- 2026-12-03: Released v0.4.0 (npm uses staged publishing: placeholder showed for a few minutes).
- 2026-12-03: v0.4.0 roadmap (tests, TS, props/examples, templates, themes, init, RTL/i18n) done; all tests pass. Not committed.
- 2026-12-03: Added policy page, MCP-aware AI prompt, example screens, mobile tokens, changelog and get_changelog (v0.3.2). See CHECKLIST.md.
- 2026-12-03: Redesigned homepage (hero, copy-paste AI prompt, bento), floating navbar/footer, 1280px width, unclipped previews, sample data in demos. Awaiting user review.
- 2026-12-03: Added the Berry Trio logo from artifact v0.3.2 (header, hero, favicons, app icons, og.png). SVG lockups not copied; PNG @2x used.
- 2026-12-03: Imported artifact v0.3.1, split into modules; 111 demos; docs site; registry; MCP; tests.
