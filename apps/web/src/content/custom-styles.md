# Custom styles

Fruit Design is styled with CSS variables. Change a variable once and every component follows. Put your changes in a file that loads after the Fruit Design styles.

```css
/* theme.css */
@import '@fruit-labs/design/tokens.css';
@import '@fruit-labs/design/styles.css';

:root {
  --fd-radius-md: 8px;
}
```

The library's CSS is in `@layer fruit` (the variables in `fruit.tokens`), so plain CSS of yours always wins over it, whatever the selector. That includes global resets such as `a { color: inherit }` or `button { background: none }`: put those in a layer declared before `fruit`.

With Tailwind CSS v4 (and shadcn/ui), declare the layer order once, so Tailwind's reset stays below the components and its utilities above them:

```css
@layer theme, base, fruit, components, utilities;
@import "tailwindcss";
@import "@fruit-labs/design/tokens.css";
@import "@fruit-labs/design/styles.css";
```

Every variable starts with `--fd-`, so none of them clash with Tailwind or shadcn.

Want to click instead of type? Use the theme builder at https://design.fruitlabs.online/themes/ and copy the CSS it makes.

## Border radius

Each size controls a family of components.

- `--fd-radius-xs` (6px): checkboxes and small details
- `--fd-radius-sm` (10px): menu items and small icons
- `--fd-radius-md` (14px): fields, selects and callouts
- `--fd-radius-lg` (22px): cards, tables, calendars and popovers
- `--fd-radius-xl` (30px): modals and large panels
- `--fd-radius-pill` (999px): buttons, chips and calendar days

Softer corners:

```css
:root {
  --fd-radius-xs: 8px;
  --fd-radius-sm: 14px;
  --fd-radius-md: 18px;
  --fd-radius-lg: 28px;
  --fd-radius-xl: 36px;
}
```

Square corners, buttons included:

```css
:root {
  --fd-radius-xs: 0px;
  --fd-radius-sm: 0px;
  --fd-radius-md: 0px;
  --fd-radius-lg: 0px;
  --fd-radius-xl: 0px;
  --fd-radius-pill: 0px;
}
```

Always write a unit, such as `0px`. A plain `0` breaks the calculations. Round things such as switches, avatars and radio buttons stay round.

## Colours

Set the light and dark values. `--fd-accent-ink` is the accent used for text, so keep its contrast at 4.5:1 or more.

```css
:root, [data-theme="light"] {
  --fd-accent: #7A4DFF;
  --fd-accent-ink: #6236E0;
  --fd-accent-tint: rgba(122, 77, 255, 0.12);
}
[data-theme="dark"] {
  --fd-accent: #7A4DFF;
  --fd-accent-ink: #B9A3FF;
  --fd-accent-tint: rgba(159, 128, 255, 0.2);
}
@media (prefers-color-scheme: dark) {
  :root:not([data-theme]) {
    --fd-accent: #7A4DFF;
    --fd-accent-ink: #B9A3FF;
    --fd-accent-tint: rgba(159, 128, 255, 0.2);
  }
}
```

## Font and shadows

```css
:root {
  --fd-font-sans: 'Inter', system-ui, sans-serif;
  --fd-shadow-card: none;
}
```

Load the font in your app first.

## One part of the page

Set the variables on any element. Only what is inside it changes.

```css
.checkout {
  --fd-accent: #157A35;
  --fd-accent-ink: #146F30;
  --fd-radius-pill: 12px;
}
```

## One component

Most components take `className`, and some take `style`. Each component page lists its props.

```jsx
<Button className="buy">Buy now</Button>
```

```css
.buy.fd-btn {
  --fd-radius-pill: 10px;
  letter-spacing: 0.02em;
}
```

Use your own class together with the `fd-` class, so your rule wins. Do not edit files in `node_modules`: an update removes your changes.
