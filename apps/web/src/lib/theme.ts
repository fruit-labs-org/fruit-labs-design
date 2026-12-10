// Derives a full accent set from one colour, keeping text contrast at WCAG AA.
type RGB = [number, number, number];
const toRgb = (hex: string): RGB => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as RGB;
const toHex = (c: RGB) => '#' + c.map((n) => Math.round(n).toString(16).padStart(2, '0')).join('').toUpperCase();
const mix = (a: RGB, b: RGB, t: number): RGB => a.map((n, i) => n + (b[i] - n) * t) as RGB;
const lum = (c: RGB) => {
  const [r, g, b] = c.map((n) => (n / 255 <= 0.03928 ? n / 255 / 12.92 : ((n / 255 + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const contrast = (a: string, b: string) => {
  const [hi, lo] = [lum(toRgb(a)), lum(toRgb(b))].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
// Move the colour toward black (or white) until it reads on the given background.
const readable = (hex: string, bg: string, toward: RGB) => {
  let c = toRgb(hex);
  for (let i = 0; i < 20 && contrast(toHex(c), bg) < 4.5; i++) c = mix(c, toward, 0.1);
  return toHex(c);
};

export type Choice = { accent: string; radius: number; font: string };
export const fonts = {
  'DM Sans': '"DM Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif',
  System: '-apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif',
  Serif: 'Georgia, "Times New Roman", serif',
  Mono: 'ui-monospace, SFMono-Regular, Menlo, monospace',
};

export function build({ accent, radius, font }: Choice) {
  const onAccent = contrast(accent, '#FFFFFF') >= contrast(accent, '#000000') ? '#FFFFFF' : '#000000';
  const [r, g, b] = toRgb(accent);
  const colors = (dark: boolean) => ({
    '--fd-accent': accent.toUpperCase(),
    '--fd-on-accent': onAccent,
    '--fd-accent-tint': `rgba(${r},${g},${b},${dark ? 0.2 : 0.12})`,
    '--fd-accent-ink': dark ? readable(accent, '#1C1C1F', [255, 255, 255]) : readable(accent, '#F3F3F6', [0, 0, 0]),
  });
  const shape = {
    ...Object.fromEntries(Object.entries({ xs: 6, sm: 10, md: 14, lg: 22, xl: 30 }).map(([k, v]) => [`--fd-radius-${k}`, `${Math.round(v * radius)}px`])),
    '--fd-font-sans': fonts[font as keyof typeof fonts],
  };
  const block = (sel: string, vars: Record<string, string>) => `${sel} {\n${Object.entries(vars).map(([k, v]) => `  ${k}: ${v};`).join('\n')}\n}`;
  const css = [
    '/* Import after @fruit-labs/design/tokens.css */',
    block(':root, [data-theme="light"]', { ...colors(false), ...shape }),
    block('[data-theme="dark"]', colors(true)),
    `@media (prefers-color-scheme: dark) {\n${block(':root:not([data-theme])', colors(true))}\n}`,
  ].join('\n\n');
  return { light: { ...colors(false), ...shape }, dark: { ...colors(true), ...shape }, css };
}
