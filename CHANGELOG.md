# Changelog

Versions follow semantic versioning. Before 1.0, a minor version (0.x) may contain breaking changes and a patch version only fixes and additions.

## 0.6.2 (2026-12-23)

Fixes. With design-mcp 0.3.2.

- `CommandPalette`, `Modal`, `ConfirmDialog` and `Drawer` take the focus as soon as they are on the page, so the first key you type is no longer lost.
- `SearchField` keeps text typed before the page is interactive: it calls `onChange` and `onSearch` for it and shows the clear button.
- `CommandPalette`: the "No results" text and the key hints can be translated. The new `LocaleProvider` keys are `No results for “{query}”`, `↑↓ to navigate`, `↵ to select` and `esc to close`.

## 0.6.1 (2026-12-23)

Fixes and performance. With design-mcp 0.3.1.

- **Check your tests:** `Calendar` and `DatePicker` days without a `LocaleProvider` locale are now named "Tue Dec 1 2026", not "Tue Dec 01 2026", so the name contains the number you see (WCAG 2.5.3). Days 10 to 31 and calendars with a locale keep their names.
- **Check your tests:** the `PhoneInput` country button is named "Country code: India IN +91", not "Country code: India +91". `FileUpload` with a `label` is named by the label and the title together, not the label alone.
- Importing one component no longer pulls in the rest of its module.
- `Select`, `MultiSelect` and `Autocomplete` draw only the visible rows of long flat lists (over 100 options), and the list now follows the keyboard.
- `Table`: text sorts by the rules of the `LocaleProvider` language (or the browser's) with numbers in order, empty values go last, and "select all" keeps rows selected on other pages. Selection is faster on large tables.
- `LineChart` and `Sparkline` handle very large series; charts no longer crash on them.
- Popups add their scroll and resize listeners once and update once per frame.
- `SearchField` shows one clear button in Chrome and Safari, not two.
- `Sidebar`: an item's `color` is a small square, not a wide bar.
- On phones: `ArtifactPanel` no longer puts its tabs over the title, an attached `ButtonGroup` stays on one line, and the search field in `AppHeader` gets its own row.
- `AppHeader` keeps the logo's width, and `CommandPalette` keeps its search text and "esc" key inside the panel. With `contained`, the palette sits 24px from the top of its box.
- `ChatMessage` leaves space between reasoning, tool calls and the reply.
- Field errors: the icon lines up with the text. `ColorPicker`: dark colours have an edge in dark mode.

## Website 2026-12-23

- The header blurs the page behind it, so text no longer shows through the menu.
- Foundations lists the real variable names (`--fd-accent`, not `--accent`).
- This page shows its headings, bold text and numbered steps correctly, and is also at `/changelog.json`.
- Component descriptions show code as code, without backticks.
- Copy buttons no longer sit on top of long lines of code, and the `init` command has one.
- The simple theme page labels its corner size slider, and the value no longer covers the colours on phones.
- On phones: no sideways scroll on the AI agents page, and MCP tool names stay on one line. On tablets, the homepage panels share a row.
- A new page opens at the top at once, without scrolling there. The "page not found" page has its own title.
- `/docs/` opens the installation guide, and there is a `security.txt`.
- Without JavaScript, live examples say why they are empty.
- Build files are cached for a year.

## 0.6.0 (2026-12-10)

With design-mcp 0.3.0.

### Library (@fruit-labs/design 0.6.0)

- **Breaking:** every CSS variable is now `--fd-*` (`--accent` is `--fd-accent`).
- **Breaking:** the CSS is in `@layer fruit` (variables in `fruit.tokens`), so unlayered styles in your app now win over it. Works beside Tailwind v4 and shadcn/ui.
- **Breaking:** overlays, dropdowns, tooltips and toasts mount in `document.body`, so `overflow: hidden` and `transform` no longer clip them. They flip at viewport edges. `PortalProvider` picks the mount node (`false` renders in place).
- Every component accepts a `ref` and the native attributes of the element it renders.
- `Table<Row>` is typed by its rows. `Select`, `DatePicker`, `Calendar`, `Slider` and `ToggleGroup` have real value types.
- `Dialog` and `AlertDialog` are aliases of `Modal` and `ConfirmDialog`.
- A missing required prop no longer crashes the page; development builds warn and name it.
- Escape closes only the top overlay, scroll lock is counted, the page behind a modal is `inert`, and focus returns to the trigger.
- `Table`: controlled sort, `manual` server mode, `loading`, `stickyHeader`, `pinFirstColumn`, `resizable`, `renderExpanded`, arrow-key row navigation and `virtualize`.
- Every form control takes `name`, `required`, `disabled`, `readOnly`, `error`, `hint` and `onBlur`, and submits through `FormData` (dates as ISO 8601).
- `Calendar` and `DatePicker` use the locale's month names, day names and week start, and take `timeZone`.
- `Form` focuses the first invalid field and, given `errors`, lists them with links.
- `ThemeProvider` remembers the choice (`storageKey`), and `@fruit-labs/design/theme-script` prevents a wrong-theme flash.
- The package ships one file per module, so unused components are dropped: importing only `Button` is about 3 KB gzipped (was the whole library).
- `init` finds Remix, TanStack, Astro and monorepo entry files, installs the exact version, and takes `--cwd`, `--yes` and `--auto-update`.
- **Changed:** the agent rules `init` writes now say not to upgrade on your own; `--auto-update` keeps the old behaviour.
- Fixed in right-to-left layouts: spacing, message bubbles, attached button groups, chart tooltips, table column alignment and file sizes follow the reading direction. (On the website since 2026-12-04.)

### MCP (@fruit-labs/design-mcp 0.3.0)

- Works offline from a bundled copy of the docs. Tools take `version`; by default the one installed in your project.
- Examples are plain components, and props match the published types.

### Website and registry

- Docs by version at `/api/v/<version>/`. The remote MCP server limits request size and rate.
- Security headers and a Content Security Policy.
- New pages: Next.js, Tailwind and shadcn, testing, accessibility, security, migration. `SECURITY.md` and a code of conduct.
- shadcn items install shared files once (`fruit-base`) and only the CSS the component needs.

### Migrating from 0.5

1. **Rename variables** in your CSS: `--accent` to `--fd-accent`, `--radius-md` to `--fd-radius-md`, `--font-sans` to `--fd-font-sans`, and so on for all of them. To move later, import `@fruit-labs/design/tokens-legacy.css`: it makes `var(--accent)` readable, but setting `--accent` restyles nothing. It is removed in 0.7.
2. **Check your resets.** Unlayered CSS such as `a { color: inherit }` or `* { padding: 0 }` now overrides the library. Put it in a layer declared before `fruit`: `@layer reset, fruit;`. With Tailwind v4: `@layer theme, base, fruit, components, utilities;`.
3. **Overlays are in portals.** CSS or tests that looked for them inside their parent need updating, or use `<PortalProvider container={false}>`.
4. With a `locale`, calendars start the week as that locale does (Sunday in `en-US`).
5. `ThemeProvider` without a `theme` prop remembers the choice.
6. Clearing a `Select` calls `onChange('')`.

## Website (2026-12-04)

- Theme builder: the language dropdown is in the preview bar, and every preview page is translated into Arabic.
- Theme builder: preview language (English, Tamil, Arabic with right-to-left), included in the exported prompt, CSS and tokens.

## 0.5.2 (2026-12-04)

- Fixed: the password strength meter's text no longer squeezes beside the bars; the bars span the field and the text sits below.
- Fixed on narrow screens: long field errors no longer spill into the next column; approval cards, dialog, modal, drawer and form buttons, table footers and command palette hints wrap cleanly; file sizes stay on one line.
- New layout rules for coding agents (320px width, helper text, side-by-side fields) in the guide.

## 0.5.1 (2026-12-03)

- `init` tells agents to keep the library on the latest version, check the app and report what changed.

## 0.5.0 (2026-12-03)

- `Calendar` and `DatePicker` ranges: drag across days, see the range while you choose it, and click one day twice for a one-day range.
- Calendar ranges have rounded ends instead of square cells.
- Every component's corners now follow the `--radius-*` variables. Defaults look the same.
- Custom styles guide, and `get_custom_styles` in the MCP server (0.2.0).

## 0.4.0 (2026-12-03)

- Source is now TypeScript; types are generated from it. The shadcn registry ships `.ts` files.
- `LocaleProvider` for translations, locale formats and right-to-left layout.
- `npx @fruit-labs/design init` sets up a project.
- Page templates, theme builder, props tables and more examples.
- Interaction, accessibility and screenshot tests.
- Fixed: `Calendar` opens on the month of `defaultValue`.
- Berry Trio logo.
- Packaged as `@fruit-labs/design`, with a shadcn registry, MCP server and docs site.
- Mobile token files for Flutter and React Native.

## 0.3.1

- Checkbox, Switch and RadioGroup show errors and hints; `useForm` treats `false` as empty for `required`.
- Previews fit a 375px screen.

## 0.3.0

- Forms recipe, many new inputs, layout, chart and overlay components.
- Removed `NativeSelect`; use `Select`.

## 0.2.0

- Default font changed from Inter to DM Sans.

## 0.1.0

- First release: tokens and 80 components, including agent UI.
