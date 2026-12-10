# Fruit Design

Calm, glassy, rounded interfaces for web apps, desktop and phone — inspired by the feel of macOS 27 and iOS 27, built in light and dark. Version 0.3.2 (December 2026) — see Version history.

Fruit Design is three things that always travel together:

1. **Tokens** — `tokens.json` (source) compiled to CSS custom properties in `tokens.css`. Every color has a light and a dark value.
2. **Styles** — `fruit.css`: plain CSS classes (`.fd-btn`, `.fd-table`, `.fd-modal`…) that read only tokens. Works with any framework, or none.
3. **React components** — `fruit-design.js` (ES module) and `fruit-design.umd.js` (script tag, `window.FruitDesign`) with the same 111 components, plus types in `fruit-design.d.ts`.

### The files to copy — `dist/` (final names, nothing to rename)

| File | What it is |
| --- | --- |
| `dist/tokens.css` | All tokens as CSS variables: light (default), dark (`html[data-theme="dark"]`), and OS-following when no `data-theme` is set. **Required.** |
| `dist/fruit.css` | Component styles. **Required.** Load after tokens.css. |
| `dist/fruit-design.js` | React 18+ ES module. `import { Button } from './fruit-design'`. |
| `dist/fruit-design.d.ts` | TypeScript types for every component, `useForm`, `toast`. |
| `dist/fruit-design.umd.js` | Same components for `<script>` tags (`window.FruitDesign`). |
| `dist/tokens.json` | Token source, for Tailwind or native apps. |

Copy the whole `dist/` folder to `src/design-system/fruit/`. (`components/bundle.*` and `components/index.d.ts` are the same code, kept for this page's previews.)

---

## Use it in your project

### For coding agents (Claude Code, Cursor, Codex, Copilot, Windsurf…)

Paste this block into your repo's agent instructions file (`CLAUDE.md`, `AGENTS.md`, `.cursor/rules/fruit-design.mdc`, or `.github/copilot-instructions.md`):

```md
## UI: Fruit Design
- All UI uses Fruit Design. Files live in `src/design-system/fruit/` (copied from the
  design system's `dist/` folder): tokens.css, fruit.css, fruit-design.js, fruit-design.d.ts.
- Import components from `@/design-system/fruit/fruit-design` — never hand-roll a
  button, field, select, table, modal, menu, toast or chat UI that already exists there.
- Never use native <select>, <input type="date|time|range|color|number"> or browser
  datalists: use Select / MultiSelect / Autocomplete / DatePicker / TimePicker / Slider /
  ColorPicker / NumberInput / CurrencyInput / PhoneInput.
- Forms: build with useForm + Form + FormRow (see the Forms section of the README).
  Mark required fields with `required`; errors say how to fix the problem.
- Sizes: md is the default. sm only in dense desktop UI (tables, toolbars, filters).
- Colors, spacing, radii, shadows: only `var(--token)` from tokens.css. No raw hex,
  no Tailwind palette colors, no new shadows. Text on bg/surface: --fd-label, --fd-label-2.
  Accent-colored text: --fd-accent-ink (never --fd-accent).
- Font: DM Sans (Google Fonts link in the README) via `var(--fd-font-sans)`. Never hard-code another font.
- Theme: `<ThemeProvider theme="system">` at the root (sets html[data-theme]).
  Every screen must work in light AND dark.
- One filled (primary) Button per view. Destructive confirms use ConfirmDialog tone="danger".
- Status always pairs color with a word (Badge tone + label).
- Glass (`GlassPanel`, `.fd-glass`) only for things floating above content:
  app header, tab bar, menus, command palette. Never for cards in the flow.
- Icons: `<Icon name="…">` from the set (Icon.names). No emoji as icons.
- Agent/AI screens: ChatMessage, PromptInput, ToolCall, Reasoning, AgentPlan,
  ApprovalCard, SourceList/Citation, DiffView, ArtifactPanel, AgentStatus.
- Read `fruit-design.d.ts` for props before using a component.
```

With **Claude Code** you can also hand it this design system's link and say *"install Fruit Design into this repo following its README"*: Claude reads this page, copies the files below into `src/design-system/fruit/` and adds the block above to `CLAUDE.md`.

### Option A — React app (Vite, Next.js, Remix, CRA)

1. Copy everything in `dist/` into `src/design-system/fruit/` (tokens.css, fruit.css, fruit-design.js, fruit-design.d.ts). No renaming.
2. Load the font once (or self-host DM Sans):
   ```html
   <link rel="preconnect" href="https://fonts.googleapis.com">
   <link href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400..800&display=swap" rel="stylesheet">
   ```
3. Import the CSS in your entry file and wrap the app:
   ```jsx
   import './design-system/fruit/tokens.css';
   import './design-system/fruit/fruit.css';
   import { ThemeProvider, Toaster, Button, toast } from './design-system/fruit/fruit-design';

   export default function App() {
     return (
       <ThemeProvider theme="system">
         <Button icon="plus" onClick={() => toast({ title: 'Project created' })}>New project</Button>
         <Toaster />
       </ThemeProvider>
     );
   }
   ```
   Next.js App Router: put the CSS imports in `app/layout.tsx` and add `'use client'` at the top of `fruit-design.js` (components use hooks).
4. Check: run the dev server, toggle `document.documentElement.dataset.theme = 'dark'` in the console, and confirm the page switches. This setup was verified in an empty Vite + React 18 project using only the `dist/` files.

### Option B — No build step (plain HTML, prototypes, internal tools)

```html
<link rel="stylesheet" href="tokens.css">
<link rel="stylesheet" href="fruit.css">
<script src="https://cdn.jsdelivr.net/npm/react@18.3.1/umd/react.production.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/react-dom@18.3.1/umd/react-dom.production.min.js"></script>
<script src="fruit-design.umd.js"></script>
<script>
  const h = React.createElement, { Button, ThemeProvider } = window.FruitDesign;
  ReactDOM.createRoot(document.getElementById('app')).render(h(ThemeProvider, null, h(Button, null, 'Hello')));
</script>
```

### Option C — CSS only (Vue, Svelte, Angular, Django/Rails templates)

Use `tokens.css` + `fruit.css` and write the markup with the classes. Behaviour (focus trap, menus) is yours to wire.

```html
<html data-theme="light">
<button class="fd-btn fd-btn--filled">Continue</button>
<button class="fd-btn fd-btn--gray fd-btn--sm">Cancel</button>
<span class="fd-badge fd-badge--success"><span class="fd-badge-dot"></span>Active</span>
<div class="fd-input"><input placeholder="Search"></div>
```

### Tailwind CSS

Keep tokens as the source and point Tailwind at them:

```js
// tailwind.config.js
export default {
  darkMode: ['selector', '[data-theme="dark"]'],
  theme: { extend: {
    colors: { bg: 'var(--fd-bg)', surface: 'var(--fd-surface)', 'surface-2': 'var(--fd-surface-2)', label: 'var(--fd-label)', 'label-2': 'var(--fd-label-2)',
      separator: 'var(--fd-separator)', fill: 'var(--fd-fill)', accent: 'var(--fd-accent)', 'accent-ink': 'var(--fd-accent-ink)', 'accent-tint': 'var(--fd-accent-tint)',
      success: 'var(--fd-success)', warning: 'var(--fd-warning)', danger: 'var(--fd-danger)' },
    borderRadius: { xs: '6px', sm: '10px', md: '14px', lg: '22px', xl: '30px' },
    boxShadow: { card: 'var(--fd-shadow-card)', float: 'var(--fd-shadow-float)', modal: 'var(--fd-shadow-modal)' },
    fontFamily: { sans: ['"DM Sans"', '-apple-system', 'system-ui', 'sans-serif'] } } },
};
```

### Theming

- `<html data-theme="light|dark">` switches every token. With no attribute, `tokens.css` follows `prefers-color-scheme`.
- Change the brand accent by overriding four tokens, e.g. Grape: `--fd-accent: #7A4DFF; --fd-accent-ink: #6236E0; --fd-accent-tint: rgba(122,77,255,.12)` (and dark values). Check 4.5:1 for `--fd-accent-ink` on `--fd-surface`.

---

## Forms

Every form uses the same recipe, so agents never invent their own:

```jsx
import { useForm, Form, FormRow, FormSection, TextField, PasswordField, Select, PhoneInput,
  CurrencyInput, Textarea, Checkbox, Button } from './design-system/fruit/fruit-design';

function CreateAccount() {
  const f = useForm({
    initialValues: { first: '', last: '', email: '', password: '', role: '', phone: '', ctc: null, terms: false },
    rules: {
      first: { required: 'Enter your first name.' },
      last: { required: 'Enter your last name.' },
      email: { required: 'Enter your email.', pattern: /^[^@\s]+@[^@\s]+\.[^@\s]+$/, patternMessage: 'Enter a full email address, like name@company.com.' },
      password: { required: 'Create a password.', minLength: 8 },
      role: { required: 'Choose a role.' },
      terms: { required: 'Accept the terms to continue.' }, // false counts as empty
    },
    onSubmit: async values => { await api.createAccount(values); }, // throw { fieldErrors } or an Error to show errors
  });
  return (
    <Form columns={2} title="Create account" description="Tell us about you." onSubmit={f.handleSubmit} error={f.errors._form}
      actions={<><Button variant="gray" onClick={f.reset}>Cancel</Button><Button type="submit" loading={f.submitting}>Create account</Button></>}>
      <TextField label="First name" autoComplete="given-name" {...f.field('first')} />
      <TextField label="Last name" autoComplete="family-name" {...f.field('last')} />
      <FormRow span="full"><TextField label="Work email" type="email" icon="mail" autoComplete="email" {...f.field('email')} /></FormRow>
      <PasswordField label="Password" autoComplete="new-password" showStrength {...f.field('password')} />
      <Select label="Role" options={['Designer', 'Engineer', 'Other']} {...f.field('role', 'value')} />
      <FormSection title="Contact & pay" columns={2}>
        <PhoneInput label="Mobile" defaultCountry="IN" value={f.values.phone} onChange={v => f.setValue('phone', v)} />
        <CurrencyInput label="Expected CTC" currency="INR" locale="en-IN" optional value={f.values.ctc} onChange={v => f.setValue('ctc', v)} />
      </FormSection>
      <FormRow span="full"><Textarea label="Bio" optional maxLength={200} showCount {...f.field('bio')} /></FormRow>
      <FormRow span="full"><Checkbox {...f.field('terms', 'checked')}>I accept the terms</Checkbox></FormRow>
    </Form>
  );
}
```

Rules:

- **Bindings:** `f.field(name)` for text inputs (event onChange), `f.field(name, 'value')` for Select, MultiSelect, Autocomplete, TagInput, RadioGroup, DatePicker, NumberInput (value onChange), `f.field(name, 'checked')` for Checkbox and Switch. Every binding carries `error` and `required`, and every one of these components shows the error under itself, so nothing fails silently.
- **Consent and choices:** a required Checkbox (terms) shows "Accept the terms to continue." under the box on submit; a required RadioGroup shows its error under the options. `false` counts as empty for `required`.
- **Required:** the `required` rule adds the red asterisk and `aria-required`. If most fields are required, mark the few optional ones with `optional` instead, and say "Fields marked * are required" in the description.
- **When errors show:** after a field loses focus, and for every field on submit. Submit moves focus to the first invalid field. Server errors: reject with `{ fieldErrors: { email: 'Already registered.' } }` or an `Error` (shown in a danger Callout at the top).
- **Error copy** says how to fix it: "Enter a full email address, like name@company.com", not "Invalid input".
- **Layout:** two columns on desktop, one under 640px (automatic). Wide fields (email, address, bio) get `FormRow span="full"`. Group with `FormSection`. Actions sit bottom-right: Cancel (gray) then the submit button (filled, `type="submit"`, `loading`).
- **Labels:** every control has a visible label (`label`), including FileUpload (`label` is visible; `title` changes the drop-zone text).

## Sizes and touch targets

| Size | Height | Use |
| --- | --- | --- |
| `sm` | Button 28 · inputs/selects 36 · Textarea, FileUpload, TagInput compact | Dense **desktop** UI only: table rows, toolbars, filter bars, inspectors. |
| `md` (default) | Button 36 · inputs/selects 44 | Everything else on web. |
| `lg` | Button 50 · inputs 52 | Phone-first screens, hero CTAs, sign-in. |

Touch rule: on touch screens (`pointer: coarse`) every `sm` button, icon button, page button, tag remove and input button automatically gets a 44×44 hit area without changing its look. Still prefer `md`/`lg` on phone layouts, and keep at least 8px between small targets.

## No native controls

All pickers and dropdowns are design components with the same look in every browser and both themes: Select (with optional search), MultiSelect, Autocomplete/Combobox, TagInput, DatePicker, Calendar, TimePicker, Slider (single or range), NumberInput, CurrencyInput, PhoneInput, ColorPicker, InputOTP. Text inputs and textareas use the real `<input>`/`<textarea>` inside the design shell (for autofill, IME and accessibility); checkboxes and radios keep a visually hidden native input for keyboard and screen-reader support.

## Version history

| Version | Date | Changes |
| --- | --- | --- |
| 0.3.2 | 2026-12-03 | **Brand:** official logo, Berry Trio. Mark, dark, one-colour black/white, horizontal and stacked lockups (wordmark outlined in DM Sans ExtraBold), app icons light/dark (SVG + 180/192/512/1024 PNG), favicons (SVG + 16/32/48 PNG). |
| 0.3.1 | 2026-12-03 | **Fixed:** Checkbox, Switch and RadioGroup now take `error`, `hint` and `required` and show the message under the control (aria-invalid + aria-describedby), so a missing terms box no longer fails silently; useForm treats `false` as empty for `required` and validates choice fields as they change; the recipe uses `{...f.field('terms', 'checked')}`. **Responsive:** AppHeader wraps (nav moves to its own scrolling row) under 760px; InputOTP cells shrink to fit 375px; ContextMenu keeps its menu inside the area; Container uses border-box. Every preview now fits a 375px screen. |
| 0.3.0 | 2026-12-03 | **Files:** `dist/` with final names, including `tokens.css` (light + dark + OS). **New:** PasswordField, prefix/suffix and attached add-ons on inputs, password show/hide and strength, clearable inputs, search tags in SearchField, searchable and multiple Select, MultiSelect, Autocomplete/Combobox, TagInput, NumberInput, CurrencyInput, PhoneInput, InputOTP, TimePicker, ColorPicker, custom Slider (range), useForm + Form + FormRow + FormSection, Stack, Grid, Container, Heading, Text, AspectRatio, ScrollArea, Collapsible, Toggle, ToggleGroup, ButtonGroup, ContextMenu, HoverCard, Menubar, Carousel, Rating, TreeView, BarChart, LineChart, DonutChart, Sparkline, chart tokens `chart-1…5`. **Changed:** `required`/`optional` on fields; sizes for Textarea, FileUpload, TagInput; FileUpload `label` is now visible (`ariaLabel` for hidden); Select height matches inputs (44); stricter TypeScript (no `[key: string]: any`). **Removed:** NativeSelect (use Select). |
| 0.2.0 | 2026-12-02 | Default font changed from Inter to DM Sans. |
| 0.1.0 | 2026-12-02 | First release: tokens, 80 components including agentic UI. |

Upgrading from 0.1/0.2: replace all files in `src/design-system/fruit/` with the new `dist/` files, swap any `NativeSelect` for `Select`, and swap the Inter font link for DM Sans.

---

## Logo — Berry Trio

Three overlapping berries (Cherry, Tangerine, Grape) with a Lime leaf. Every version (colour, dark, one-colour black/white, horizontal and stacked lockups, app icons, favicons) is in the **Logos** asset group as SVG and PNG; rules are in `assets/Logos/README.md`. In apps use `fruit-design-lockup.svg` (light) / `fruit-design-lockup-dark.svg` (dark) in the AppHeader `logo` slot, and the favicon set in `<head>`. Keep clear space of one leaf height; never recolour or retype it.

---

## Principles

1. **Content first, chrome floats.** Bars, menus and palettes are glass layers above content; content sits on solid surfaces.
2. **Round and concentric.** Controls are capsules. Inner radius = outer radius − padding (card 22 → inner tile 14).
3. **Quiet by default.** Neutral surfaces, one accent, one filled button per view. Color is for meaning.
4. **Both themes, always.** Nothing ships that was only checked in light.
5. **Say what happened.** Labels are verbs, confirmations are past tense, errors say how to fix.

## Color

| Role | Tokens | Rule |
| --- | --- | --- |
| Grounds | `bg`, `surface`, `surface-2`, `surface-3` | Page on `bg`; cards, modals, menus on `surface`; inset groups on `surface-2`. |
| Text | `label`, `label-2`, `label-3` | `label` primary, `label-2` secondary (passes 4.5:1 on bg & surface), `label-3` placeholder/chevrons only. |
| Lines & fills | `separator`, `fill`, `fill-2` | Hairlines; gray control fills; tracks and skeletons. |
| Accent (Blueberry) | `accent`, `on-accent`, `accent-tint`, `accent-ink` | Fill = `accent`; text on it = `on-accent`; accent-colored text = `accent-ink`. |
| Status | `success`/`warning`/`danger` + `-tint` + `-ink` | Fill for dots/icons, tint for backgrounds, ink for text. |
| Materials | `glass`, `glass-strong`, `scrim` | Glass with `blur-glass` + `glass-edge` + `shadow-float`. |
| Fruit accents | `fruit-cherry` … `fruit-plum` (9) | Icon tiles, avatars, illustration. Not for text or charts. |
| Charts | `chart-1` … `chart-5` | Series colors in fixed order. Validated for colour-blind separation and 3:1 contrast in light and dark. |

## Type

DM Sans (variable, optical sizes 9–40; falls back to the system UI font). Load it from Google Fonts or self-host it. Display: large-title 34/41 · 800, title-1 28/34, title-2 22/28, title-3 20/25. Text: headline 17/22 · 600, body 17/22, callout 16/21, subhead 15/20, footnote 13/18, caption-1 12/16, caption-2 11/13. Desktop web body is subhead (15); phone body is body (17). Tighten tracking as size grows. Use tabular numerals in tables and stats.

## Space, shape, elevation

- **Spacing** on a 4 pt grid: `space-1` 4 … `space-16` 64. Card padding 24, grid gaps 24, page margins 64 desktop / 16 phone. Touch targets ≥ 44.
- **Radius**: xs 6 (checkbox, keycap) · sm 10 (menu item, page button) · md 14 (field, callout) · lg 22 (card, menu, drawer) · xl 30 (modal, alert) · pill (buttons, chips, switches).
- **Elevation**: flat (hairline) → `shadow-card` (cards) → `shadow-float` (glass, menus, toasts) → `shadow-modal` (modals, drawers). No other shadows.
- **Layers**: `z-dropdown` 1000 · `z-sticky` 1100 · `z-drawer` 1200 · `z-modal` 1300 · `z-toast` 1400 · `z-tooltip` 1500.

## Iconography

One stroke set on a 24 grid, 2px stroke, round caps and joins, `currentColor`. Sizes: 16 inline, 18–20 in controls, 22–24 in bars. Icon-only buttons always carry an accessible label. No emoji as icons.

## Voice

Plain and short. Buttons are verbs ("Invite", "Delete project"). Toasts are past tense ("Project created"). Errors say what to do ("Use at least 8 characters"). Destructive dialogs name the object and the consequence. Placeholders like `[VALUE]` mark data the product must supply — never ship invented numbers.

## Accessibility

Text ≥ 4.5:1 in both themes (`label-3` only for non-essential text). Real `<button>`, `<a>`, `<input>`, `<label>`. Visible focus ring (2px accent). Modals trap focus and close on Esc. Status never relies on hue alone. Motion respects `prefers-reduced-motion`.

## Components (111)

- **Foundations:** Icon, ThemeProvider, GlassPanel
- **Layout & type:** Stack, Grid, Container, Heading, Text, AspectRatio, ScrollArea
- **Actions:** Button, IconButton, CopyButton, Toggle, ToggleGroup, ButtonGroup
- **Selection:** Switch, Checkbox, Radio, RadioGroup, SegmentedControl, Chip, Rating
- **Adjust:** Slider (single/range), Stepper, Progress, ProgressRing, Spinner
- **Forms:** Form, FormRow, FormSection, `useForm`, Field, TextField (prefix/suffix, add-ons, clearable), PasswordField, SearchField (search tags), Textarea, Select (searchable, multiple), MultiSelect, Autocomplete/Combobox, TagInput, NumberInput, CurrencyInput, PhoneInput, InputOTP, DatePicker, Calendar, TimePicker, ColorPicker, FileUpload, FileItem
- **Display:** Badge, CountBadge, Avatar, AvatarGroup, Kbd, Divider, Card, List, ListRow, StatTile, Accordion, Collapsible, Carousel
- **Data:** Table (sorting, selection, toolbar, footer, empty state), Pagination, TreeView
- **Charts:** BarChart, LineChart, DonutChart, Sparkline (palette `chart-1…5`, hover tooltips, legend, table view)
- **Feedback:** Callout, Banner, Toast, Toaster + `toast()`, Skeleton, EmptyState
- **Overlays:** Modal, ConfirmDialog, Drawer, Tooltip, Popover, HoverCard, Menu, ContextMenu, CommandPalette + `useHotkey()`
- **Navigation:** Tabs, Breadcrumbs, Steps, Pagination, AppHeader, Sidebar, TabBar, Menubar, Link
- **Content:** CodeBlock, Timeline
- **Agentic / AI:** ChatMessage, PromptInput, SuggestionChips, TypingIndicator, MessageActions, ToolCall, Reasoning, AgentPlan, ApprovalCard, SourceList, Citation, AttachmentChip, AgentStatus, ModelPicker, TokenMeter, DiffView, ConversationList, ArtifactPanel

### Agentic patterns

- **Chat screen:** ConversationList (left) · messages (ChatMessage with Reasoning, ToolCall, SourceList inside) · PromptInput pinned to the bottom · ArtifactPanel opens on the right when the agent produces a file.
- **Long-running agent:** AgentPlan shows the steps; AgentStatus in the header; ToolCall rows stream under the current step; Toast when done.
- **Human in the loop:** any write, spend, send or delete pauses on an ApprovalCard (DiffView for code). High risk is red and never auto-approved.
- **Empty start:** a short greeting, SuggestionChips with 3–4 tasks, PromptInput focused.

## Not included yet

Rich-text editor, virtualized tables, resizable panels and map views — bring your own and style them with the tokens. For charts beyond bar/line/donut, use the `chart-1…5` tokens in fixed order (never the fruit accents).
