# Fruit Design

Calm, glassy, rounded React components and CSS, light and dark. MIT licensed.

## Install (React 18+)

```bash
npm install @fruit-labs/design@latest
```

```jsx
import '@fruit-labs/design/tokens.css';
import '@fruit-labs/design/styles.css';
import { ThemeProvider, Button } from '@fruit-labs/design';
```

Or copy the source into your project with the shadcn CLI:

```bash
npx shadcn@latest add https://design.fruitlabs.online/r/all.json
```

## Rules for coding agents

- Never hand-roll a button, field, select, table, modal, menu, toast or chat UI that Fruit Design already has.
- Never use native select, date, time, range, colour or number inputs. Use Select, DatePicker, TimePicker, Slider, ColorPicker, NumberInput.
- Colours, spacing, radii and shadows come only from the CSS variables in tokens.css. No raw hex.
- Accent-coloured text uses --fd-accent-ink, never --fd-accent.
- One filled (primary) Button per view. Destructive confirms use ConfirmDialog tone="danger".
- Status always pairs colour with a word.
- Glass (GlassPanel) only for things floating above content.
- Icons come from <Icon name="…">. No emoji as icons.
- Every screen must work in light and dark.
- Every screen must fit a 320px width: nothing overlapping, clipped or sticking out.
- Never put a sentence beside a fixed-size item (meter, bars, icon group, button) in one flex row; stack it underneath. Use a field's `hint` and `error` props for helper text.
- Side-by-side fields use FormRow, or `repeat(auto-fit, minmax(min(100%, 220px), 1fr))`; never a fixed column count that stays on phones.
- Rows of buttons or controls need `flex-wrap: wrap`; text beside them needs `min-width: 0`.
- Password strength: use `PasswordField showStrength`; never build your own meter.

## Custom styles

Change border radius, colours, fonts and shadows with CSS variables in your own stylesheet, loaded after the Fruit Design styles. Call get_custom_styles or read https://design.fruitlabs.online/docs/custom-styles/. Keep units on radius values (`0px`, not `0`).

## Choosing components

Read the app's requirements, list each screen and what the user does on it, then search for a component for each need. Use the library's component whenever one exists.

## Mobile (Flutter, Expo, React Native)

No native components. Use the token files: https://design.fruitlabs.online/tokens/fruit_tokens.dart and https://design.fruitlabs.online/tokens/fruit-tokens.ts

## Updates and bugs

At the start of UI work, compare the installed version (`npm ls @fruit-labs/design`) with get_changelog or https://design.fruitlabs.online/api/version.json. If it is older, tell the user; upgrade only when they ask or the project's rules say to. After upgrading, build and check the screens, go back if something breaks and the changelog gives no simple fix, and say what changed. Copied (shadcn) source is not updated by npm: show the diff before overwriting local changes. If a component has a bug, check the changelog first; otherwise draft an issue for https://github.com/fruit-labs-org/fruit-labs-design/issues and file it only if the user agrees. Do not patch files in node_modules.

## Setup, languages and templates

- Quick setup: `npx @fruit-labs/design init` (installs, imports styles, adds agent rules and the MCP server).
- Translations and right-to-left: wrap the app in `<LocaleProvider locale="ar" dir="rtl" messages={{ 'Next page': '...' }}>`. Keys are the built-in English strings.
- Page templates: https://design.fruitlabs.online/templates/ (dashboard, ai-chat, sign-in, settings, pricing, onboarding). Theme builder: https://design.fruitlabs.online/themes/
