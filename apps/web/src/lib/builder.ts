// Theme builder model: one `Look` in, CSS variables, theme.css, tokens.json and an AI prompt out.
import { contrast } from './theme';
import { PROMPT } from './prompt';
import { SITE } from './site';
import { LANGS, ui, type Lang } from './locales';

export const ROLES = {
  bg: 'Page background', surface: 'Cards and menus', panel: 'Sidebar and bars', field: 'Fields and fills',
  line: 'Lines and borders', text: 'Text', muted: 'Secondary text',
  success: 'Success', warning: 'Warning', danger: 'Danger',
} as const;
export type Role = keyof typeof ROLES;
export type Colours = Record<Role, string>;

export type Look = {
  accent: string; light: Colours; dark: Colours;
  font: string; size: number; lang: Lang;
  nav: 'left' | 'right' | 'top' | 'bottom'; layout: 'fixed' | 'floating'; labels: 'both' | 'icons' | 'text';
  width: number; side: number; spacing: 'compact' | 'comfortable' | 'spacious';
  radius: number; buttons: 'round' | 'match'; borders: boolean;
  shadow: 'none' | 'soft' | 'medium' | 'strong'; glass: boolean; blur: number; opacity: number;
  motion: 'none' | 'low' | 'medium';
};

/** Full-screen page width. */
export const FULL = 1920;

export const FONTS: Record<string, string> = {
  'DM Sans': 'DM+Sans', Inter: 'Inter', Figtree: 'Figtree', 'Plus Jakarta Sans': 'Plus+Jakarta+Sans', Manrope: 'Manrope',
  'Instrument Sans': 'Instrument+Sans', Onest: 'Onest', Geist: 'Geist', System: '',
};
const stack = (font: string, extra = '') => `${FONTS[font] ? `"${font}", ` : ''}${extra ? `"${extra}", ` : ''}-apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif`;
export const fontUrl = (font: string) => (FONTS[font] ? `https://fonts.googleapis.com/css2?family=${FONTS[font]}:wght@400;500;600;700&display=swap` : '');

/** Extra font for scripts the chosen font doesn't cover. */
export const scriptFontUrl = (lang: Lang) => (LANGS[lang].font ? `https://fonts.googleapis.com/css2?family=${LANGS[lang].font.replace(/ /g, '+')}:wght@400;500;600;700&display=swap` : '');

// The library's own colours (packages/tokens/tokens.css).
const LIGHT: Colours = { bg: '#F3F3F6', surface: '#FFFFFF', panel: '#FFFFFF', field: '#EBEBEF', line: '#E2E2E8', text: '#1C1C1F', muted: '#5E5E66', success: '#22A34A', warning: '#F5A300', danger: '#D41F35' };
const DARK: Colours = { bg: '#0B0B0D', surface: '#1C1C1F', panel: '#1C1C1F', field: '#2A2A2E', line: '#38383D', text: '#F5F5F7', muted: '#AEAEB4', success: '#3DD068', warning: '#FFCC33', danger: '#D41F35' };

export const DEFAULT: Look = {
  accent: '#0A66FF', light: LIGHT, dark: DARK, font: 'DM Sans', size: 100, lang: 'en',
  nav: 'left', layout: 'floating', labels: 'both', width: 1280, side: 240, spacing: 'comfortable',
  radius: 22, buttons: 'round', borders: true, shadow: 'soft', glass: false, blur: 24, opacity: 78, motion: 'low',
};

// ---- Colour helpers ----
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (c: number[]) => '#' + c.map((n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0')).join('').toUpperCase();
const mix = (a: string, b: string, t: number) => { const x = rgb(a), y = rgb(b); return hex(x.map((n, i) => n + (y[i] - n) * t)); };
const rgba = (h: string, a: number) => `rgba(${rgb(h).join(',')},${a})`;
function readable(c: string, bg: string, toward: string) {
  let out = c;
  for (let i = 1; i <= 20 && contrast(out, bg) < 4.5; i++) out = mix(c, toward, i * 0.05);
  return out;
}
const onColour = (c: string) => (contrast(c, '#FFFFFF') >= 3.5 ? '#FFFFFF' : '#1C1C1F');

function hsl(h: number, s: number, l: number) {
  const a = (s / 100) * Math.min(l / 100, 1 - l / 100);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    return 255 * (l / 100 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)));
  };
  return hex([f(0), f(8), f(4)]);
}

export const SWATCHES = [
  '#0A66FF', '#7A4DFF', '#D11D33', '#F07A00', '#1B8A3E',
  ...[25, 40, 52, 64].flatMap((l) => [0, 30, 60, 110, 150, 175, 200, 225, 260, 290, 330].map((h) => hsl(h, 70, l))),
  ...[0, 12, 30, 55, 75, 90, 96, 100].map((l) => hsl(0, 0, l)),
];

// ---- Ready-made themes: name, accent, hue of the surfaces, how tinted they are ----
const PRESETS: [string, string, number, number][] = [
  ['Graphite', '#52525B', 240, 5], ['Slate', '#475569', 215, 16], ['Stone', '#78716C', 30, 8], ['Mono', '#27272A', 0, 0],
  ['Forest', '#248A3D', 135, 14], ['Emerald', '#059669', 160, 18], ['Mint', '#0F9D7A', 165, 24], ['Sage', '#5F7F5F', 100, 10],
  ['Olive', '#6B7A1E', 70, 18], ['Lime', '#4D7C0F', 85, 22], ['Teal', '#0D9488', 175, 20], ['Lagoon', '#0E7490', 192, 28],
  ['Cyan', '#0891B2', 195, 20], ['Sky', '#0284C7', 202, 26], ['Ocean', '#2563EB', 220, 30], ['Navy', '#1D4ED8', 225, 42],
  ['Cobalt', '#3451D1', 232, 26], ['Indigo', '#4F46E5', 242, 24], ['Iris', '#6D5BD0', 250, 20], ['Violet', '#7C3AED', 262, 26],
  ['Grape', '#9333EA', 272, 30], ['Plum', '#86338E', 295, 22], ['Orchid', '#C026D3', 292, 24], ['Magenta', '#C81E83', 322, 24],
  ['Rose', '#E11D48', 345, 22], ['Blossom', '#DB2777', 332, 34], ['Cherry', '#BE123C', 350, 30], ['Crimson', '#C62828', 0, 24],
  ['Brick', '#A63D2A', 12, 22], ['Coral', '#E05A47', 8, 32], ['Sunset', '#EA580C', 22, 30], ['Amber', '#B45309', 35, 28],
  ['Honey', '#A16207', 45, 34], ['Sand', '#92763B', 40, 22], ['Coffee', '#7B5238', 25, 20], ['Mocha', '#8B5E4B', 18, 14],
  ['Midnight', '#5B7CFA', 230, 36], ['Nord', '#4C7899', 218, 17], ['Dracula', '#7C5CD6', 232, 15],
];

export type Theme = { name: string; accent: string; light: Colours; dark: Colours };
export const THEMES: Theme[] = [
  { name: 'Fruit (default)', accent: DEFAULT.accent, light: LIGHT, dark: DARK },
  ...PRESETS.map(([name, accent, h, s]) => ({
    name, accent,
    light: { ...LIGHT, bg: hsl(h, s, 96), surface: '#FFFFFF', panel: hsl(h, s, 98), field: hsl(h, s, 93), line: hsl(h, s, 89), text: hsl(h, Math.min(s, 25), 12), muted: hsl(h, Math.min(s, 10), 38) },
    dark: { ...DARK, bg: hsl(h, s, 7), surface: hsl(h, s, 11), panel: hsl(h, s, 9), field: hsl(h, s, 17), line: hsl(h, s, 22), text: hsl(h, Math.min(s, 15), 96), muted: hsl(h, Math.min(s, 10), 70) },
  })),
];

// ---- Ready-made layouts ----
export type Shape = Pick<Look, 'nav' | 'layout' | 'spacing' | 'labels' | 'radius' | 'buttons'>;
const cap = (w: string) => w[0].toUpperCase() + w.slice(1);
export const LAYOUTS: { name: string; look: Shape }[] = (['left', 'right', 'top', 'bottom'] as const).flatMap((nav) =>
  (['fixed', 'floating'] as const).flatMap((layout) => [
    ...(['compact', 'comfortable', 'spacious'] as const).flatMap((spacing) =>
      [false, true].map((square) => ({
        name: `${cap(nav)} · ${cap(layout)} · ${cap(spacing)}${square ? ' · Square' : ''}`,
        look: { nav, layout, spacing, labels: 'both', radius: square ? 0 : spacing === 'spacious' ? 22 : 10, buttons: square ? 'match' : 'round' } as Shape,
      })),
    ),
    ...(['icons', 'text'] as const).map((labels) => ({
      name: `${cap(nav)} · ${cap(layout)} · ${cap(labels)} only`,
      look: { nav, layout, spacing: 'compact', labels, radius: 10, buttons: 'round' } as Shape,
    })),
  ]),
);

// ---- CSS ----
export function colourVars(look: Look, mode: 'light' | 'dark'): Record<string, string> {
  const c = look[mode];
  const dark = mode === 'dark';
  const toward = dark ? '#FFFFFF' : '#000000';
  const alpha = look.opacity / 100;
  const s = (x: number) => Math.min(0.6, x * (dark ? 3 : 1)).toFixed(2);
  const [card, float] = {
    none: ['none', `0 6px 20px rgba(0,0,0,${s(0.1)})`],
    soft: [`0 1px 2px rgba(0,0,0,${s(0.05)}), 0 6px 20px rgba(0,0,0,${s(0.05)})`, `0 10px 30px rgba(0,0,0,${s(0.14)})`],
    medium: [`0 2px 6px rgba(0,0,0,${s(0.07)}), 0 14px 36px rgba(0,0,0,${s(0.1)})`, `0 14px 40px rgba(0,0,0,${s(0.18)})`],
    strong: [`0 4px 12px rgba(0,0,0,${s(0.1)}), 0 26px 60px rgba(0,0,0,${s(0.18)})`, `0 20px 56px rgba(0,0,0,${s(0.26)})`],
  }[look.shadow];
  return {
    '--fd-bg': c.bg, '--fd-surface': c.surface, '--fd-surface-2': mix(c.surface, c.text, 0.05), '--fd-surface-3': mix(c.surface, c.text, 0.1),
    '--panel': c.panel, '--fd-label': c.text, '--fd-label-2': c.muted, '--fd-label-3': mix(c.muted, c.surface, 0.2),
    '--fd-separator': c.line, '--fd-fill': c.field, '--fd-fill-2': mix(c.field, c.text, 0.08),
    '--fd-segment-selected': dark ? mix(c.surface, c.text, 0.25) : '#FFFFFF', '--fd-toggle-off': mix(c.surface, c.text, 0.14),
    '--fd-accent': look.accent, '--fd-on-accent': onColour(look.accent), '--fd-accent-tint': rgba(look.accent, dark ? 0.2 : 0.12),
    '--fd-accent-ink': readable(look.accent, mix(dark ? c.surface : c.bg, look.accent, dark ? 0.2 : 0.14), toward),
    '--fd-chart-1': look.accent,
    ...Object.fromEntries((['success', 'warning', 'danger'] as const).flatMap((k) => [
      [`--fd-${k}`, c[k]], [`--fd-${k}-ink`, readable(c[k], mix(dark ? c.surface : c.bg, c[k], dark ? 0.18 : 0.14), toward)], [`--fd-${k}-tint`, rgba(c[k], dark ? 0.18 : 0.12)],
    ])),
    '--fd-glass': rgba(c.panel, Math.max(0.4, alpha - 0.2)), '--fd-glass-strong': rgba(c.panel, alpha),
    '--fd-shadow-card': card, '--fd-shadow-float': float,
  };
}

const px = (n: number) => `${Math.round(n)}px`;
export function shapeVars(look: Look): Record<string, string> {
  const r = look.radius;
  const pad = { compact: 16, comfortable: 24, spacious: 32 }[look.spacing];
  return {
    '--fd-radius-xs': px(r * 0.27), '--fd-radius-sm': px(r * 0.45), '--fd-radius-md': px(r * 0.64), '--fd-radius-lg': px(r), '--fd-radius-xl': px(r * 1.36),
    '--button-radius': look.buttons === 'round' ? '999px' : px(r * 0.45),
    '--card-padding': px(pad), '--gap': px({ compact: 12, comfortable: 16, spacious: 24 }[look.spacing]),
    '--border-width': look.borders ? '1px' : '0px',
    '--fd-blur-glass': px(look.glass ? look.blur : 0),
    '--page-width': look.width >= FULL ? '100%' : px(look.width), '--sidebar-width': px(look.side),
    '--motion': { none: '0s', low: '.15s', medium: '.3s' }[look.motion],
    '--fd-font-sans': stack(look.font, LANGS[look.lang].font),
  };
}

/** Rules that make the components follow the choices tokens alone can't carry. `p` scopes them (preview). */
export function componentRules(look: Look, p = '') {
  const at = (sel: string) => `${p ? `${p} ` : 'html:root '}${sel}`;
  const rules = [
    `${at('.fd-btn')} { border-radius: var(--button-radius); transition-duration: var(--motion); }`,
    `${at('.fd-card.fd-card')} { padding: var(--card-padding); border: var(--border-width) solid var(--fd-separator); }`,
  ];
  if (look.glass) rules.push(`${at('.fd-card.fd-card')} { background: var(--fd-glass-strong); -webkit-backdrop-filter: blur(var(--fd-blur-glass)) saturate(180%); backdrop-filter: blur(var(--fd-blur-glass)) saturate(180%); }`);
  if (look.motion === 'none') rules.push(`${at('*')} { animation: none !important; transition: none !important; }`);
  return rules.join('\n');
}

const block = (sel: string, vars: Record<string, string>) => `${sel} {\n${Object.entries(vars).map(([k, v]) => `  ${k}: ${v};`).join('\n')}\n}`;

export function themeCss(look: Look) {
  const urls = [fontUrl(look.font), scriptFontUrl(look.lang)].filter(Boolean);
  const dark = colourVars(look, 'dark');
  return [
    '/* Fruit Design theme. Import after @fruit-labs/design/tokens.css and styles.css. */',
    urls.map((url) => `@import url('${url}');`).join('\n'),
    block(':root, [data-theme="light"]', colourVars(look, 'light')),
    block('[data-theme="dark"]', dark),
    `@media (prefers-color-scheme: dark) {\n${block(':root:not([data-theme])', dark)}\n}`,
    block(':root', shapeVars(look)),
    `body { background: var(--fd-bg); color: var(--fd-label); font-family: var(--fd-font-sans);${look.size === 100 ? '' : ` zoom: ${look.size / 100};`} }`,
    componentRules(look),
  ].filter(Boolean).join('\n\n') + '\n';
}

const layoutKeys = ['nav', 'layout', 'labels', 'width', 'side', 'spacing'] as const;

export function tokensJson(look: Look) {
  return JSON.stringify({
    light: colourVars(look, 'light'),
    dark: colourVars(look, 'dark'),
    shape: shapeVars(look),
    layout: Object.fromEntries(layoutKeys.map((k) => [k, look[k]])),
    look,
  }, null, 2) + '\n';
}

export function layoutText(look: Look) {
  const side = look.nav === 'left' || look.nav === 'right';
  return [
    `- Navigation: ${look.layout} ${side ? `sidebar on the ${look.nav}, ${look.side}px wide` : `bar at the ${look.nav}`}, showing ${{ both: 'icons and text', icons: 'icons only (keep accessible names)', text: 'text only' }[look.labels]}.`,
    `- On phones (375px) use a top bar and a bottom TabBar instead.`,
    `- Page width: ${look.width >= FULL ? 'full screen' : `max ${look.width}px, centred`}.`,
    `- Density: ${look.spacing} (card padding var(--card-padding), gaps var(--gap)).`,
    `- Corners: ${look.radius}px cards, ${look.buttons === 'round' ? 'pill' : 'matching, not pill'} buttons.`,
    `- Cards: ${look.borders ? '1px borders' : 'no borders'}, ${look.shadow} shadow${look.glass ? `, frosted glass (${look.blur}px blur, ${look.opacity}% opacity)` : ''}.`,
    `- Motion: ${look.motion}; always respect prefers-reduced-motion.`,
    `- Font: ${look.font}${look.size === 100 ? '' : `, interface scaled to ${look.size}%`}.`,
    `- Language: ${LANGS[look.lang].name} (${look.lang}), ${LANGS[look.lang].dir === 'rtl' ? 'right-to-left' : 'left-to-right'}.`,
  ].join('\n');
}

function languageText(look: Look) {
  if (look.lang === 'en') return '';
  const { name, dir } = LANGS[look.lang];
  return `
Write all of the app's own text in ${name}. Use CSS logical properties. Wrap the app in LocaleProvider,
which translates the components' built-in text, and set lang="${look.lang}" dir="${dir}" on <html>:

\`\`\`jsx
import { LocaleProvider } from '@fruit-labs/design';

const messages = ${JSON.stringify(ui[look.lang], null, 2)};

<LocaleProvider locale="${look.lang}" dir="${dir}" messages={messages}>
  <App />
</LocaleProvider>
\`\`\`
`;
}

export function aiPrompt(look: Look) {
  return `${PROMPT}

Then apply my design from the Fruit Design theme builder (${SITE}/theme-builder/).

Layout and style:
${layoutText(look)}
${languageText(look)}
Save this as theme.css and import it once, after the Fruit Design tokens.css and styles.css.
Use only these variables for colour, radius, spacing and shadow; never hard-code values.

\`\`\`css
${themeCss(look)}\`\`\``;
}

// ---- Share links and saved designs: never trust what comes in ----
export function clean(raw: unknown): Look {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const isHex = (v: unknown): v is string => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v);
  const one = <T,>(v: unknown, all: readonly T[], d: T) => (all.includes(v as T) ? (v as T) : d);
  const num = (v: unknown, min: number, max: number, d: number) => (typeof v === 'number' && v >= min && v <= max ? v : d);
  const colours = (v: unknown, d: Colours) => Object.fromEntries((Object.keys(ROLES) as Role[]).map((k) => {
    const x = (v as Partial<Colours> | undefined)?.[k];
    return [k, isHex(x) ? x : d[k]];
  })) as Colours;
  const D = DEFAULT;
  return {
    accent: isHex(r.accent) ? r.accent : D.accent, light: colours(r.light, D.light), dark: colours(r.dark, D.dark),
    font: one(r.font, Object.keys(FONTS), D.font), lang: one(r.lang, Object.keys(LANGS) as Lang[], D.lang), size: num(r.size, 85, 120, D.size),
    nav: one(r.nav, ['left', 'right', 'top', 'bottom'] as const, D.nav), layout: one(r.layout, ['fixed', 'floating'] as const, D.layout),
    labels: one(r.labels, ['both', 'icons', 'text'] as const, D.labels), width: num(r.width, 960, FULL, D.width), side: num(r.side, 200, 320, D.side),
    spacing: one(r.spacing, ['compact', 'comfortable', 'spacious'] as const, D.spacing), radius: num(r.radius, 0, 32, D.radius),
    buttons: one(r.buttons, ['round', 'match'] as const, D.buttons), borders: typeof r.borders === 'boolean' ? r.borders : D.borders,
    shadow: one(r.shadow, ['none', 'soft', 'medium', 'strong'] as const, D.shadow), glass: typeof r.glass === 'boolean' ? r.glass : D.glass,
    blur: num(r.blur, 0, 48, D.blur), opacity: num(r.opacity, 40, 100, D.opacity), motion: one(r.motion, ['none', 'low', 'medium'] as const, D.motion),
  };
}
