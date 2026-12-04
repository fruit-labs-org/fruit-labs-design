# Changelog

Versions follow semantic versioning. Before 1.0, a minor version (0.x) may contain breaking changes and a patch version only fixes and additions.

## Unreleased

- Fixed in right-to-left layouts: spacing in tables, list rows, selects, toasts, tags and other components; message bubbles, attached button groups, chart tooltips, table column alignment and file sizes now follow the reading direction. On the website now; not yet on npm.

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
