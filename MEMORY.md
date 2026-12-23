# Project memory
_Last updated: 2026-12-23 by Claude_

## Current goal
0.6.2 and design-mcp 0.3.2 are the current version. Keep them current.

## In progress
- Nothing.

## Next steps
0. Open: git tags and GitHub releases for v0.6.0, v0.6.1 and v0.6.2; private vulnerability reporting is on since 2026-12-23. Lint has 15 old errors. Per-component CSS, `ws` advisory via wrangler. Firefox does not launch on this Mac; CI covers it.
2. User: enable private vulnerability reporting; screen reader pass; Safari / touch dragging on a real phone.
3. Older: native review of Arabic/Tamil; check Cloudflare Web Analytics; try homepage AI prompt with a real agent.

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
- 0.6.0: run_worker_first is now true (headers on every response), so every page view counts as a Worker request.
- 0.6.0: CSP allows unsafe-inline scripts (Next static export inlines data). The security page links GitHub private advisories: USER must enable that in repo settings.
- 0.6.0: HSTS includeSubDomains covers subdomains of design.fruitlabs.online only.
- 0.6.0: the guide/MCP update rule now says report, do not auto-upgrade (matches the new init default). Same user confirmation as init.
- 0.6.0: Worker rate limit is in memory per isolate (60 burst, 2/s per IP); no Cloudflare binding to configure.
- USER TO CONFIRM: 0.6.0 init no longer writes the auto-update rule by default (reverses the 2026-12-03 decision, for safety); --auto-update keeps it.
- 0.6.0: init asks "Go ahead?" only in an interactive terminal; --yes, pipes and agents are not asked.
- 0.6.0: DatePicker/Calendar with a locale now start the week as that locale does (en-US Sunday); without a locale still Monday.
- 0.6.0: react-hook-form: register() for native inputs, Controller for composite controls.
- 0.6.0: tokens.json entry names stay unprefixed (new "cssPrefix": "fd-"); only CSS variables got --fd-, so Dart/RN names are unchanged.
- 0.6.0: because the CSS is layered, an app's unlayered resets (a{color}, button{...}) now override components. Documented in migration notes.
- 0.6.0: clearing a single Select or an allowEmpty ToggleGroup now emits "" (was undefined, which flipped controlled mode).
- Accessibility: automated checks pass; no manual screen reader audit.
- npm org `fruit-labs` exists (owner: user `fruit-labs-org`).

## Roadmap done, awaiting user review (user asked 2026-12-03; all static; no Figma)
- [x] 1 e2e: interaction, axe a11y, screenshots  - [x] 2 TypeScript source (screenshots unchanged)  - [x] 3 props tables + 28 extra examples
- [x] 4 page templates  - [x] 5 theme builder  - [x] 6 `init` CLI  - [x] 7 RTL + i18n

## Log
- 2026-12-23: design 0.6.2 and design-mcp 0.3.2 live on npm, fresh installs match the tested build; site deployed (Worker version ca39daef). Open, small: the site search keeps its old text after Escape, and typing on reopening adds to it.
- 2026-12-23: 0.6.2 + design-mcp 0.3.2: focus on open before the next key, SearchField keeps text typed before hydration, CommandPalette strings through the locale (Tamil and Arabic need a native check).
- 2026-12-23: 0.6.1 + design-mcp 0.3.1 published to npm (PR #3, ce0c236), registry install checked, site deployed (Worker version f06aea37) and checked live. Linux baselines come from the CI workflow (`update_snapshots`), reviewed before commit. Publish to npm before deploying the site.
- 2026-12-13: Perf fixes: PURE marks (TypingIndicator 18 to 0.8 KB), Select windowing over 100 options, Table sort/selection, chart large series, Floating listeners, static cache header, release notes dated. 328 chromium/webkit e2e + 222 visual + unit + budgets pass.
- 2026-12-10: 0.6.0 phase 10 (ESM one file per module so Button is 2.9 KB; scripts/budgets, api-report, smoke; Firefox+WebKit projects; new ci.yml) and finish docs. Mac: 328 e2e (chromium+webkit), 222 visual, smoke next/vite/monorepo pass.
- 2026-12-10: 0.6.0 phase 9 (security headers + CSP, 139 pages clean in wrangler dev; 6 docs pages, SECURITY.md, CODE_OF_CONDUCT.md; registry split into fruit-base + per-module CSS). Playwright Chromium had to be reinstalled.
- 2026-12-10: 0.6.0 phase 8 (MCP snapshot + version, /api/v/, contract test, Worker limits). Versions bumped: design 0.6.0, design-mcp 0.3.0. 0.5.2 docs archived from the live site.
- 2026-12-10: 0.6.0 phase 7 (init CLI: more entry files, monorepo, exact version, --cwd/--yes/--auto-update).
- 2026-12-10: 0.6.0 phase 6 (theme persistence, theme-script entry without "use client").
- 2026-12-10: 0.6.0 phase 5 (Table features, form controls + hidden inputs in src/control.ts, dates in src/date.ts, e2e/forms.spec.mjs).
- 2026-12-10: 0.6.0 phase 4 (@layer, --fd- tokens, tokens-legacy.css, Tailwind v4 e2e; tailwindcss is a root devDependency). Site CSS is also in @layer fruit. 273 e2e, 222 visual pass.
- 2026-12-10: 0.6.0 phases 2 (empty-props SSR) and 3 (portals, src/portal.ts, no new dependency). e2e fixtures in e2e/fixtures are bundled by e2e/server.mjs. Visual test now centres previews (popups flip).
- 2026-12-10: 0.6.0 phase 1 (types, refs, native attrs, Table<T>, Dialog aliases). 270 e2e, 222 visual pass.
- 2026-12-10: Enterprise-readiness audit as a user (npm 0.5.2, MCP 0.2.1, live site). Top gaps: types reject aria-*/data-*/ref (runtime accepts them), no refs, no portals for overlays, unlayered CSS + token names clash with Tailwind v4/shadcn (--radius-*, --accent, --font-sans), Table has no controlled sort/server mode/virtualization/generics, DatePicker has no name/error/disabled, init rules auto-update to @latest, stdio MCP fetches live docs (no offline, no version pin), no security headers on site, shadcn item ships whole 70KB CSS, tokens.css header says v0.3.1. Not fixed yet.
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
- 2026-12-10: Released design 0.6.0 + design-mcp 0.3.0 to npm and deployed b667fba (Worker version 6872c236, Cloudflare account vishandcode@gmail.com); live site verified.
