'use client';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import {
  Badge, Button, ColorPicker, Icon, LineChart, LocaleProvider, PortalProvider, ListRow, List, Modal, Progress, SearchField, SegmentedControl, Select,
  Pagination, Slider, StatTile, Switch, TextField, toast, useLocale,
} from '@fruit-labs/design';
import { extraScreens } from './BuilderScreens';
import { Code } from './Code';
import { templates } from '@/templates';
import {
  aiPrompt, clean, colourVars, componentRules, DEFAULT, FONTS, fontUrl, FULL, LAYOUTS, ROLES, shapeVars, SWATCHES,
  themeCss, THEMES, tokensJson, layoutText, scriptFontUrl, type Look, type Role,
} from '@/lib/builder';
import { app, LANGS, ui, type Lang } from '@/lib/locales';

const KEY = 'fd-builder';
const SAVED = 'fd-builder-saved';
type Saved = { name: string; look: Look };
type Mode = 'light' | 'dark';

const opts = (...values: string[]) => values.map((value) => ({ value, label: value[0].toUpperCase() + value.slice(1) }));
// `public` pages are seen before or outside the app, so they have no app bar by default.
const page = (value: string, label: string, group: 'App pages' | 'Public pages' = 'App pages') => ({ value, label, group });
const SCREENS = [
  page('dashboard', 'Dashboard'), page('analytics', 'Analytics'), page('team', 'Team table'), page('inbox', 'Inbox'),
  page('ai-chat', 'AI chat'), page('files', 'Files'), page('calendar', 'Calendar'), page('profile', 'Profile'),
  page('settings', 'Settings'), page('help', 'Help centre'),
  page('landing', 'Landing', 'Public pages'), page('pricing', 'Pricing', 'Public pages'), page('sign-in', 'Sign in', 'Public pages'),
  page('onboarding', 'Onboarding', 'Public pages'), page('checkout', 'Checkout', 'Public pages'), page('not-found', 'Page not found', 'Public pages'),
];
const isPublic = (screen: string) => SCREENS.find((s) => s.value === screen)?.group === 'Public pages';
const APP_BAR = [{ value: 'auto', label: 'App bar: automatic' }, { value: 'show', label: 'App bar: shown' }, { value: 'hide', label: 'App bar: hidden' }];

const icon = (label: string, shape: React.ReactNode) => (
  <span className="tb-device" title={label}>
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{shape}</svg>
    <span className="fd-sr">{label}</span>
  </span>
);
const glyph = (d: string) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);
const GROUPS = [
  { value: 'themes', label: 'Themes', count: THEMES.length, d: 'M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.700 19.400l1.200-6L3.400 9.300l6-.7z' },
  { value: 'layouts', label: 'Layouts', count: LAYOUTS.length, d: 'M3 3h18v18H3zM9 3v18M9 10h12' },
  { value: 'colours', label: 'Colours', count: Object.keys(ROLES).length + 1, d: 'M12 3s6 6.500 6 11a6 6 0 0 1-12 0c0-4.500 6-11 6-11z' },
  { value: 'text', label: 'Text', d: 'M4 7V5h16v2M12 5v14M9 19h6' },
  { value: 'layout', label: 'Layout', d: 'M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0M16 4v4M10 10v4M18 16v4' },
  { value: 'effects', label: 'Effects', d: 'M12 3v6M12 15v6M3 12h6M15 12h6M6 6l3 3M15 15l3 3M18 6l-3 3M9 15l-3 3' },
];
/** One page of items, with a count and page buttons so people can see there is more. */
function usePages<T>(items: T[], noun: string, reset: string, perPage = 8) {
  const [page, setPage] = useState(1);
  useEffect(() => setPage(1), [reset]);
  const pages = Math.max(1, Math.ceil(items.length / perPage));
  const now = Math.min(page, pages);
  const start = (now - 1) * perPage;
  const shown = items.slice(start, start + perPage);
  return {
    shown,
    count: <p className="tb-count" role="status">{items.length ? `Showing ${start + 1}–${start + shown.length} of ${items.length} ${noun}` : `No ${noun} found`}</p>,
    nav: pages > 1 && <Pagination label={`${noun} pages`} pageCount={pages} page={now} onChange={setPage} />,
  };
}

const DEVICES = [
  { value: 'all', label: icon('All devices', <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>) },
  { value: 'phone', label: icon('Mobile', <><rect x="7" y="2" width="10" height="20" rx="2" /><path d="M11 18h2" /></>) },
  { value: 'tablet', label: icon('Tablet', <><rect x="4" y="2" width="16" height="20" rx="2" /><path d="M11 18h2" /></>) },
  { value: 'desktop', label: icon('Desktop', <><rect x="2" y="3" width="20" height="14" rx="2" /><path d="M8 21h8M12 17v4" /></>) },
];

// Screen sizes in CSS pixels. The preview renders at this size, then scales down to fit.
const size = (label: string, w: number, h: number) => ({ value: label, label: `${label} · ${w} × ${h}`, w, h });
const MODELS: Record<string, ReturnType<typeof size>[]> = {
  phone: [size('iPhone', 393, 852), size('iPhone SE', 375, 667), size('iPhone Pro Max', 440, 956), size('Android', 412, 915), size('Small Android', 360, 780)],
  tablet: [size('iPad Air', 820, 1180), size('iPad mini', 744, 1133), size('iPad Pro 13', 1032, 1376), size('Android tablet', 800, 1280), size('iPad landscape', 1180, 820)],
  desktop: [size('Laptop', 1440, 900), size('Small laptop', 1280, 800), size('MacBook Air 13', 1470, 956), size('MacBook Pro 14', 1512, 982), size('MacBook Pro 16', 1728, 1117), size('PC Full HD', 1920, 1080), size('2K', 2560, 1440), size('Big screen ultrawide', 3440, 1440), size('4K', 3840, 2160)],
};

// Every value in a Look is ASCII (names and codes), so btoa is safe.
const encode = (look: Look) => btoa(JSON.stringify(look));
function stored<T>(key: string, fallback: T): T {
  try { return JSON.parse(localStorage.getItem(key) ?? '') as T; } catch { return fallback; }
}

async function copy(text: string, what: string) {
  try {
    await navigator.clipboard.writeText(text);
    toast({ title: `${what} copied`, tone: 'success' });
  } catch {
    toast({ title: 'Could not copy', description: 'Open Export and select the text instead.', tone: 'danger' });
  }
}

function download(name: string, text: string) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text]));
  a.download = name;
  a.click();
  URL.revokeObjectURL(a.href);
}

export function StudioBuilder() {
  const [look, setLook] = useState<Look>(DEFAULT);
  const [ready, setReady] = useState(false);
  const [tab, setTab] = useState('themes');
  const [mode, setMode] = useState<Mode>('light');
  const [screen, setScreen] = useState('dashboard');
  const [device, setDevice] = useState('desktop');
  const [appBar, setAppBar] = useState('auto');
  const bar = appBar === 'show' || (appBar === 'auto' && !isPublic(screen));
  const [file, setFile] = useState('prompt');
  const [exporting, setExporting] = useState(false);
  const [pdfModes, setPdfModes] = useState('both');
  const [printing, setPrinting] = useState(false);
  const [models, setModels] = useState<Record<string, string>>({});
  const all = device === 'all';
  const sizes = MODELS[device] ?? [];
  const model = sizes.find((m) => m.value === models[device]) ?? sizes[0];

  // Always start at the top: on reload, and when the preview page or device changes. Some preview pages
  // focus a field or scroll to their last message, which would otherwise drag the whole window with them.
  useEffect(() => {
    history.scrollRestoration = 'manual';
    return () => { history.scrollRestoration = 'auto'; };
  }, []);
  useEffect(() => {
    const top = () => {
      window.scrollTo({ top: 0, behavior: 'instant' });
      document.querySelectorAll('.tb-main, .tb-all').forEach((el) => el.scrollTo({ top: 0, behavior: 'instant' }));
    };
    top();
    const later = [50, 250].map((ms) => setTimeout(top, ms));
    return () => later.forEach(clearTimeout);
  }, [screen, device, ready]);

  // A shared link wins over the design saved in this browser.
  useEffect(() => {
    let shared: unknown;
    try { shared = location.hash.startsWith('#t=') ? JSON.parse(atob(location.hash.slice(3))) : undefined; } catch { /* bad link */ }
    setLook(clean(shared ?? stored(KEY, DEFAULT)));
    const root = document.documentElement.dataset.theme;
    setMode(root === 'dark' || (!root && matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light');
    if (matchMedia('(max-width: 600px)').matches) setDevice('phone');
    setReady(true);
  }, []);
  useEffect(() => { if (ready) localStorage.setItem(KEY, JSON.stringify(look)); }, [look, ready]);
  useEffect(() => {
    for (const url of [fontUrl(look.font), scriptFontUrl(look.lang)]) {
      if (!url || document.querySelector(`link[href="${url}"]`)) continue;
      document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: url }));
    }
  }, [look.font, look.lang]);

  const set = (change: Partial<Look>) => setLook((l) => ({ ...l, ...change }));
  const share = () => copy(`${location.origin}${location.pathname}#t=${encode(look)}`, 'Share link');
  const files: Record<string, { name: string; text: string }> = {
    prompt: { name: 'prompt.md', text: aiPrompt(look) },
    css: { name: 'theme.css', text: themeCss(look) },
    json: { name: 'tokens.json', text: tokensJson(look) },
  };

  return (
    <>
      <div className="tb">
        <section className="tb-controls" aria-label="Design controls">
          <h1 className="tb-title">Theme builder</h1>
          <div className="tb-bar">
            <Button icon="copy" onClick={() => copy(files.prompt.text, 'Prompt')}>Copy prompt</Button>
            <Button variant="gray" icon="copy" onClick={() => copy(files.css.text, 'CSS tokens')}>Copy CSS</Button>
            <Button variant="gray" icon="link" onClick={share}>Share link</Button>
            <Button variant="gray" icon="download" onClick={() => setExporting(true)}>Export</Button>
            <Button variant="plain" onClick={() => { setLook(DEFAULT); history.replaceState(null, '', location.pathname); }}>Reset all</Button>
          </div>
          <div className="tb-tabs" role="group" aria-label="Settings group">
            {GROUPS.map((g) => (
              <button key={g.value} className="tb-tab" aria-pressed={tab === g.value} onClick={() => setTab(g.value)}>
                {glyph(g.d)}
                <span>{g.label}</span>
                {g.count && <small>{g.count}</small>}
              </button>
            ))}
          </div>
          {tab === 'themes' && <Themes look={look} set={set} />}
          {tab === 'layouts' && <Layouts look={look} set={set} />}
          {tab === 'colours' && <ColoursPanel look={look} set={set} mode={mode} setMode={setMode} />}
          {tab === 'text' && (
            <>
              <Select label="Font" options={Object.keys(FONTS)} value={look.font} onChange={(font: string) => set({ font })} />
              <Range label="Interface size" min={85} max={120} step={5} value={look.size} unit="%" onChange={(size) => set({ size })} />
            </>
          )}
          {tab === 'layout' && (
            <>
              <Pick label="Navigation position" value={look.nav} options={opts('left', 'right', 'top', 'bottom')} onChange={(nav) => set({ nav: nav as Look['nav'] })} />
              <Pick label="Navigation style" value={look.layout} options={opts('fixed', 'floating')} onChange={(layout) => set({ layout: layout as Look['layout'] })} />
              <Pick label="Menu shows" value={look.labels} options={[{ value: 'both', label: 'Both' }, { value: 'icons', label: 'Icons' }, { value: 'text', label: 'Text' }]} onChange={(labels) => set({ labels: labels as Look['labels'] })} />
              <Pick label="Spacing" value={look.spacing} options={[{ value: 'compact', label: 'Compact' }, { value: 'comfortable', label: 'Cosy' }, { value: 'spacious', label: 'Spacious' }]} onChange={(spacing) => set({ spacing: spacing as Look['spacing'] })} />
              <Range label="Page width" min={960} max={FULL} step={80} value={look.width} format={(v) => (v >= FULL ? 'Full screen' : `${v}px`)} onChange={(width) => set({ width })} />
              <Range label="Sidebar width" min={200} max={320} step={10} value={look.side} unit="px" onChange={(side) => set({ side })} />
              <Range label="Corner radius" min={0} max={32} step={2} value={look.radius} unit="px" onChange={(radius) => set({ radius })} />
              <Pick label="Button shape" value={look.buttons} options={[{ value: 'round', label: 'Round' }, { value: 'match', label: 'Match corners' }]} onChange={(buttons) => set({ buttons: buttons as Look['buttons'] })} />
              <Switch label="Borders around cards" showLabel checked={look.borders} onChange={(borders) => set({ borders })} />
            </>
          )}
          {tab === 'effects' && (
            <>
              <Pick label="Shadows" value={look.shadow} options={opts('none', 'soft', 'medium', 'strong')} onChange={(shadow) => set({ shadow: shadow as Look['shadow'] })} />
              <Pick label="Animation" value={look.motion} options={opts('none', 'low', 'medium')} onChange={(motion) => set({ motion: motion as Look['motion'] })} />
              <Switch label="Frosted glass" showLabel checked={look.glass} onChange={(glass) => set({ glass })} />
              <Range label="Blur" min={0} max={48} step={2} value={look.blur} unit="px" disabled={!look.glass} onChange={(blur) => set({ blur })} />
              <Range label="Panel opacity" min={40} max={100} step={2} value={look.opacity} unit="%" disabled={!look.glass} onChange={(opacity) => set({ opacity })} />
            </>
          )}
        </section>

        <section className="tb-stage" aria-label="Preview">
          <div className="tb-stage-bar">
            <Select ariaLabel={`Preview page, ${SCREENS.length} choices`} options={SCREENS} value={screen} onChange={(v: string) => setScreen(v)} />
            <Select ariaLabel="Preview mode" options={[{ value: 'light', label: 'Light mode' }, { value: 'dark', label: 'Dark mode' }]} value={mode} onChange={(v: string) => setMode(v as Mode)} />
            <Select ariaLabel="Preview language" options={Object.entries(LANGS).map(([value, l]) => ({ value, label: l.label }))} value={look.lang} onChange={(lang: string) => set({ lang: lang as Lang })} />
            <Select ariaLabel="App bar" options={APP_BAR} value={appBar} onChange={(v: string) => setAppBar(v)} />
            <SegmentedControl label="Preview size" options={DEVICES} value={device} onChange={setDevice} />
            {!all && <Select ariaLabel={`Screen size, ${sizes.length} choices`} options={sizes} value={model.value} onChange={(v: string) => setModels((m) => ({ ...m, [device]: v }))} />}
          </div>
          {all ? (
            <div className="tb-all">
              {Object.entries(MODELS).map(([kind, list]) => (
                <section key={kind}>
                  <h2>{{ phone: 'Mobile', tablet: 'Tablet', desktop: 'Laptop and desktop' }[kind]} · {list.length}</h2>
                  <div className="tb-all-grid">
                    {list.map((m) => (
                      <div key={m.value} className="tb-card">
                        <div inert className="tb-card-view">
                          <Canvas look={look} mode={mode} screen={screen} bar={bar} device={kind} width={m.w} height={m.h} ready={ready} />
                        </div>
                        <button aria-label={`Open ${m.value}, ${m.w} by ${m.h}`} onClick={() => { setModels((x) => ({ ...x, [kind]: m.value })); setDevice(kind); }}>{m.value}</button>
                      </div>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          ) : (
            <Canvas look={look} mode={mode} screen={screen} bar={bar} device={device} width={model.w} height={model.h} ready={ready} />
          )}
        </section>
      </div>

      <Modal open={exporting} size="lg" title="Export your design" onClose={() => setExporting(false)}>
        <div className="tb-export">
          <h3>Download as PDF</h3>
          <p>Your colours and style first, then all {SCREENS.length} preview pages on desktop, tablet and mobile. In the print window, choose “Save as PDF”.</p>
          <div className="tb-row">
            <SegmentedControl label="PDF colour modes" options={[{ value: 'both', label: 'Light and dark' }, { value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }]} value={pdfModes} onChange={setPdfModes} />
            <Button icon="download" disabled={printing} onClick={() => { setExporting(false); setPrinting(true); }}>Download as PDF</Button>
          </div>
          <h3>Code and prompt</h3>
          <p>The prompt sets up Fruit Design and applies this exact look and layout. Everything stays in your browser.</p>
          <div className="tb-row">
            <SegmentedControl label="File" options={[{ value: 'prompt', label: 'AI prompt' }, { value: 'css', label: 'theme.css' }, { value: 'json', label: 'tokens.json' }]} value={file} onChange={setFile} />
            <Button variant="gray" icon="download" onClick={() => download(files[file].name, files[file].text)}>Download {files[file].name}</Button>
          </div>
          <Code>{files[file].text}</Code>
        </div>
      </Modal>
      {printing && <PrintBook look={look} modes={pdfModes === 'both' ? ['light', 'dark'] : [pdfModes as Mode]} appBar={appBar} onDone={() => setPrinting(false)} />}
    </>
  );
}

type Props = { look: Look; set: (change: Partial<Look>) => void };

function Pick({ label, ...rest }: { label: string; value: string; options: { value: string; label: string }[]; onChange: (v: string) => void }) {
  return (
    <div className="tb-field">
      <span>{label}</span>
      <SegmentedControl label={label} {...rest} />
    </div>
  );
}

function Range({ label, unit, format, ...rest }: { label: string; min: number; max: number; step: number; value: number; unit?: string; format?: (v: number) => string; disabled?: boolean; onChange: (v: number) => void }) {
  return (
    <div className="tb-field">
      <span>{label}</span>
      <Slider label={label} showValue format={format ?? ((v: number) => `${v}${unit}`)} {...rest} />
    </div>
  );
}

function Themes({ look, set }: Props) {
  const [query, setQuery] = useState('');
  const [mine, setMine] = useState<Saved[]>([]);
  const [name, setName] = useState('');
  const [adding, setAdding] = useState(false);
  useEffect(() => {
    const list = stored<Saved[]>(SAVED, []);
    setMine(Array.isArray(list) ? list.filter((t) => t?.name).map((t) => ({ name: t.name, look: clean(t.look) })) : []);
  }, []);
  const keep = (next: Saved[]) => { setMine(next); localStorage.setItem(SAVED, JSON.stringify(next)); };
  const found = THEMES.filter((t) => t.name.toLowerCase().includes(query.toLowerCase()));
  const { shown, count, nav } = usePages(found, 'themes', query);
  return (
    <>
      <SearchField aria-label="Search themes" placeholder="Search themes" value={query} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setQuery(e.target.value)} />
      {count}
      <div className="tb-grid">
        {shown.map(({ name: label, accent, light, dark }) => (
          <button key={label} className="tb-tile" aria-pressed={look.accent === accent && look.dark.bg === dark.bg} onClick={() => set({ accent, light, dark })}>
            <span className="tb-dots" aria-hidden="true">{[accent, light.bg, dark.surface].map((c, i) => <i key={i} style={{ background: c }} />)}</span>
            {label}
          </button>
        ))}
      </div>
      {nav}
      <h2 className="tb-sub">My designs</h2>
      <Button variant="gray" icon="plus" onClick={() => setAdding(true)}>Save current design</Button>
      {mine.length > 0 && (
        <List>
          {mine.map((t) => (
            <ListRow key={t.name} title={t.name} chevron={false} trailing={
              <span className="tb-row">
                <Button size="sm" variant="plain" onClick={() => set(t.look)}>Apply</Button>
                <Button size="sm" variant="plain" aria-label={`Delete ${t.name}`} onClick={() => keep(mine.filter((x) => x.name !== t.name))}><Icon name="trash" size={16} /></Button>
              </span>
            } />
          ))}
        </List>
      )}
      <Modal open={adding} size="sm" title="Save current design" onClose={() => setAdding(false)}>
        <form className="tb-form" onSubmit={(e) => {
          e.preventDefault();
          if (!name.trim()) return;
          keep([...mine.filter((t) => t.name !== name.trim()), { name: name.trim(), look }]);
          setName('');
          setAdding(false);
        }}>
          <TextField label="Name" maxLength={40} value={name} onChange={(e) => setName(e.target.value)} />
          <Button type="submit" block disabled={!name.trim()}>Save</Button>
        </form>
      </Modal>
    </>
  );
}

function Layouts({ look, set }: Props) {
  const [position, setPosition] = useState<string>('all');
  const found = LAYOUTS.filter((l) => position === 'all' || l.look.nav === position);
  const { shown, count, nav } = usePages(found, 'layouts', position, 6);
  return (
    <>
      <SegmentedControl label="Position" options={opts('all', 'left', 'right', 'top', 'bottom')} value={position} onChange={setPosition} />
      {count}
      <div className="tb-grid">
        {shown.map(({ name, look: shape }) => (
          <button key={name} className="tb-tile" aria-pressed={(Object.keys(shape) as (keyof typeof shape)[]).every((k) => look[k] === shape[k])} onClick={() => set(shape)}>
            <span className="tb-mini" aria-hidden="true" data-nav={shape.nav} data-floating={shape.layout === 'floating'} data-labels={shape.labels}><i /></span>
            {position === 'all' ? name : name.slice(name.indexOf('·') + 2)}
          </button>
        ))}
      </div>
      {nav}
    </>
  );
}

function ColoursPanel({ look, set, mode, setMode }: Props & { mode: Mode; setMode: (m: Mode) => void }) {
  const [open, setOpen] = useState<Role | 'accent'>('accent');
  const rows: [Role | 'accent', string][] = [['accent', 'Accent'], ...(Object.entries(ROLES) as [Role, string][])];
  return (
    <>
      <SegmentedControl label="Colours for" options={[{ value: 'light', label: 'Light mode' }, { value: 'dark', label: 'Dark mode' }]} value={mode} onChange={(m: string) => setMode(m as Mode)} />
      {rows.map(([role, label]) => {
        const value = role === 'accent' ? look.accent : look[mode][role];
        return (
          <div key={role}>
            <button className="tb-colour" aria-expanded={open === role} onClick={() => setOpen(role)}>
              <i style={{ background: value }} aria-hidden="true" />{label}<code>{value}</code>
            </button>
            {open === role && (
              <ColorPicker key={`${role}${mode}`} label={role === 'accent' ? 'Accent, both modes' : `${label}, ${mode} mode`} swatches={SWATCHES} value={value}
                onChange={(hex: string) => {
                  if (!/^#[0-9a-f]{6}$/i.test(hex)) return;
                  set(role === 'accent' ? { accent: hex.toUpperCase() } : { [mode]: { ...look[mode], [role]: hex.toUpperCase() } });
                }} />
            )}
          </div>
        );
      })}
    </>
  );
}

const NAV = [
  { icon: 'home', label: 'Home' }, { icon: 'chart', label: 'Reports' }, { icon: 'person', label: 'People' }, { icon: 'settings', label: 'Settings' },
];

const PRINT_DEVICES = [
  { kind: 'desktop', name: 'Desktop', model: MODELS.desktop[0], box: [620, 408] },
  { kind: 'tablet', name: 'Tablet', model: MODELS.tablet[0], box: [270, 408] },
  { kind: 'phone', name: 'Mobile', model: MODELS.phone[0], box: [168, 408] },
];

/** The PDF: laid out off screen, then handed to the browser's print window ("Save as PDF"). */
function PrintBook({ look, modes, appBar, onDone }: { look: Look; modes: Mode[]; appBar: string; onDone: () => void }) {
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    let live = true;
    const title = document.title;
    const finish = () => done.current();
    window.addEventListener('afterprint', finish);
    toast({ title: 'Preparing your PDF…' });
    // Give previews time to measure, draw charts and load the font.
    const timer = setTimeout(async () => {
      await document.fonts.ready;
      if (!live) return;
      document.title = 'fruit-design-theme';
      window.print();
    }, 1500);
    return () => {
      live = false;
      clearTimeout(timer);
      window.removeEventListener('afterprint', finish);
      document.title = title;
    };
  }, []);
  const colours = (mode: Mode) => [['Accent', look.accent], ...(Object.keys(ROLES) as Role[]).map((r) => [ROLES[r], look[mode][r]])];
  return createPortal(
    <div className="tb-book" inert aria-hidden="true">
      <section className="tb-sheet">
        <h1>Your theme</h1>
        {(['light', 'dark'] as const).map((mode) => (
          <div key={mode}>
            <h2>{mode === 'light' ? 'Light' : 'Dark'} mode colours</h2>
            <div className="tb-swatches">
              {colours(mode).map(([label, value]) => (
                <div key={label}><i style={{ background: value }} /><b>{label}</b><code>{value.toUpperCase()}</code></div>
              ))}
            </div>
          </div>
        ))}
        <h2>Layout and style</h2>
        <ul>{layoutText(look).split('\n').map((line) => <li key={line}>{line.slice(2)}</li>)}</ul>
      </section>
      {modes.flatMap((mode) => SCREENS.map((s) => (
        <section key={`${mode}-${s.value}`} className="tb-sheet">
          <h2>{s.label} · {mode === 'light' ? 'Light' : 'Dark'} mode</h2>
          <div className="tb-shots">
            {PRINT_DEVICES.map((d) => (
              <figure key={d.kind} style={{ width: d.box[0] }}>
                <figcaption>{d.name} · {d.model.value}</figcaption>
                <div style={{ height: d.box[1] }}>
                  <Canvas look={look} mode={mode} screen={s.value} bar={appBar === 'show' || (appBar === 'auto' && !isPublic(s.value))} device={d.kind} width={d.model.w} height={d.model.h} ready />
                </div>
              </figure>
            ))}
          </div>
        </section>
      )))}
    </div>,
    document.body,
  );
}

/**
 * The preview pages (and the shared templates) are written in English. Swap their text in place, so the
 * templates and the exported code stay untouched. Remount the subtree to go back to English.
 */
function useTranslated(ref: React.RefObject<HTMLElement | null>, messages: Record<string, string> | undefined, page: string) {
  useEffect(() => {
    const root = ref.current;
    if (!root || !messages) return;
    const swap = (text: string) => {
      const key = text.trim();
      return Object.hasOwn(messages, key) && messages[key] !== key ? text.replace(key, messages[key]) : text;
    };
    const run = () => {
      const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      while (walk.nextNode()) {
        const node = walk.currentNode;
        const next = swap(node.nodeValue ?? '');
        if (next !== node.nodeValue) node.nodeValue = next;
      }
      root.querySelectorAll<HTMLInputElement>('[placeholder]').forEach((el) => {
        const next = swap(el.placeholder);
        if (next !== el.placeholder) el.placeholder = next;
      });
    };
    run();
    const watch = new MutationObserver(run);
    watch.observe(root, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['placeholder'] });
    return () => watch.disconnect();
  }, [ref, messages, page]);
}

/** A small app shell wearing the design: the same variables and rules that get exported. */
function Canvas({ look, mode, screen, bar, device, width, height, ready }: { look: Look; mode: Mode; screen: string; bar: boolean; device: string; width: number; height: number; ready: boolean }) {
  const phone = device === 'phone';
  const Screen = extraScreens[screen] ?? templates[screen];
  const box = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState(0);
  useEffect(() => {
    const el = box.current!;
    const measure = () => setFit(Math.min(1, el.clientWidth / width, el.clientHeight / height));
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    measure();
    return () => watch.disconnect();
  }, [width, height]);
  // Interface size shrinks or grows the layout inside the same screen.
  const zoom = look.size / 100;
  const { dir } = LANGS[look.lang];
  const say = (text: string) => app[look.lang]?.[text] ?? text;
  const content = useRef<HTMLDivElement>(null);
  useTranslated(content, app[look.lang], `${look.lang}-${screen}`);
  const style = { ...colourVars(look, mode), ...shapeVars(look), colorScheme: mode, width: width / zoom, height: height / zoom, transform: `scale(${fit * zoom})` } as CSSProperties;
  return (
    <>
      <div className="tb-fit" ref={box}>
        <div className="tb-screen" style={{ width: width * fit, height: height * fit }}>
          <div className="tb-canvas" lang={look.lang} dir={dir} data-theme={mode} data-nav={phone ? 'bottom' : look.nav} data-floating={look.layout === 'floating'} data-labels={phone ? 'both' : look.labels} data-phone={phone} data-device={device} data-public={isPublic(screen)} style={style}>
            <PortalProvider container={false}>
            <LocaleProvider locale={look.lang === 'en' ? undefined : look.lang} messages={look.lang === 'en' ? undefined : { ...ui[look.lang], ...app[look.lang] }} className="tb-lang">
            <style>{componentRules(look, '.tb-canvas')}</style>
            {bar && (
              <div className="tb-side">
                <b>{look.labels === 'icons' && !phone ? 'A' : 'Acme'}</b>
                {NAV.map((n, i) => (
                  <span key={n.label} className="tb-link" data-active={i === 0}>
                    <Icon name={n.icon} size={18} /><span>{say(n.label)}</span>
                  </span>
                ))}
              </div>
            )}
            <div className="tb-main">
              <div className="tb-page" key={`${look.lang}-${screen}`} ref={content}>{ready && (screen === 'dashboard' ? <Dashboard /> : <Screen />)}</div>
            </div>
            </LocaleProvider>
            </PortalProvider>
          </div>
        </div>
      </div>
      <p className="tb-size">{width} × {height}, shown at {Math.round(fit * 100)}%</p>
    </>
  );
}

function Dashboard() {
  const [on, setOn] = useState(true);
  const { t } = useLocale();
  return (
    <div className="tb-dash">
      <div className="tb-head">
        <h2>{t('Overview')}</h2>
        <Badge tone="success" dot>{t('Live')}</Badge>
        <Button size="sm" icon="plus">{t('New project')}</Button>
      </div>
      <div className="tb-stats">
        <StatTile label={t('Revenue')} value="$48.2k" delta="12%" trend="up" good />
        <StatTile label={t('Active users')} value="3,912" delta="4%" trend="up" good />
        <StatTile label={t('Churn')} value="1.8%" delta="0.3%" trend="down" good />
      </div>
      <div className="fd-card">
        <LineChart labels={['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'].map((m) => t(m))} series={[{ name: t('Revenue'), data: [21, 26, 24, 33, 39, 48] }]} />
      </div>
      <div className="fd-card tb-form">
        <TextField label={t('Invite a teammate')} placeholder={t('name@company.com')} />
        <Switch label={t('Weekly summary email')} showLabel checked={on} onChange={setOn} />
        <Progress label={t('Storage used')} value={62} />
        <div className="tb-row">
          <Button>{t('Send invite')}</Button>
          <Button variant="tinted">{t('Copy link')}</Button>
          <Button variant="gray">{t('Cancel')}</Button>
        </div>
      </div>
    </div>
  );
}
