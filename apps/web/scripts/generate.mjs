// Writes the static machine-readable files: shadcn registry (/r), MCP data (/api), llms.txt, sitemap.
import { readFileSync, readdirSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { changelog } from './changelog.mjs';
import { splitCss } from './split-css.mjs';

const web = fileURLToPath(new URL('..', import.meta.url));
const lib = join(web, '../../packages/react');
const SITE = 'https://design.fruitlabs.online';
const read = (p) => readFileSync(p, 'utf8');
const components = JSON.parse(read(join(web, 'src/content/components.json')));
const pub = join(web, 'public');
for (const d of ['r', 'api']) {
  rmSync(join(pub, d), { recursive: true, force: true });
  mkdirSync(join(pub, d), { recursive: true });
}
mkdirSync(join(pub, 'api/components'), { recursive: true });
const write = (p, data) => writeFileSync(join(pub, p), typeof data === 'string' ? data : JSON.stringify(data, null, 2));

// export name -> source module, from the package's index.js
const moduleOf = {};
for (const [, names, mod] of read(join(lib, 'src/index.ts')).matchAll(/export \{ (.+?) \} from '\.\/(.+?)';/g))
  for (const n of names.split(', ')) moduleOf[n.split(' as ').pop()] = mod;

const deps = (mod, seen = new Set()) => {
  if (seen.has(mod)) return seen;
  seen.add(mod);
  for (const [, d] of read(join(lib, `src/${mod}.ts`)).matchAll(/from '\.\/([\w-]+)'/g)) deps(d, seen);
  return seen;
};
const libVersion = JSON.parse(read(join(lib, 'package.json'))).version;
const file = (path, target, header = '') => ({ path: target, target, type: 'registry:file', content: header + read(path).replace('(the version is added at build)', `v${libVersion}`) });
const item = (name, title, description, extra) => ({
  $schema: 'https://ui.shadcn.com/schema/registry-item.json', name, type: 'registry:component', title, description, ...extra,
});

const styles = item('styles', 'Fruit Design styles', 'Tokens and component CSS.', {
  files: [
    file(join(lib, '../tokens/tokens.css'), 'components/fruit/tokens.css'),
    file(join(lib, 'styles/fruit.css'), 'components/fruit/fruit.css'),
  ],
});
write('r/styles.json', styles);
const index = [styles];

const moduleFiles = (mods) => mods.map((m) => file(join(lib, `src/${m}.ts`), `components/fruit/${m}.ts`, m === 'types' ? '' : '// @ts-nocheck\n'));
const allModules = [...new Set(Object.values(moduleOf).flatMap((m) => [...deps(m)]))];
const all = item('all', 'Fruit Design', 'Every component, with styles and types.', {
  files: [
    ...moduleFiles(allModules),
    file(join(lib, 'src/index.ts'), 'components/fruit/index.ts', '// @ts-nocheck\n'),
    ...styles.files,
  ],
});
write('r/all.json', all);
index.push(all);

// Components bring their own CSS. What more than one of them uses is in fruit-base, so adding a second one overwrites nothing.
const BASE = ['utils', 'locale', 'types'];
const baseModules = [...new Set(BASE.flatMap((m) => [...deps(m)]))];
const sources = Object.fromEntries(allModules.map((m) => [m, read(join(lib, `src/${m}.ts`))]));
const css = splitCss(read(join(lib, 'styles/fruit.css')), sources, baseModules);
const text = (name, content) => ({ path: `components/fruit/${name}`, target: `components/fruit/${name}`, type: 'registry:file', content });
const base = item('fruit-base', 'Fruit Design base', 'Shared utilities, types, tokens and base CSS.', {
  files: [...moduleFiles(baseModules), styles.files[0], text('base.css', css.base)],
});
write('r/fruit-base.json', base);
index.push(base);
// utils is in every module's imports, but a module may not import it: each one pulls in the base CSS itself.
const withCss = (mod) => {
  const f = moduleFiles([mod])[0];
  const imports = `import './tokens.css';\nimport './base.css';\n${css[mod] ? `import './${mod}.css';\n` : ''}`;
  // 'use client' stays first.
  const content = f.content.replace(/^(\/\/ @ts-nocheck\n)?('use client';\n)?/, (_, check = '', client = '') => check + client + imports);
  return [{ ...f, content }, ...(css[mod] ? [text(`${mod}.css`, css[mod])] : [])];
};

const missing = [];
for (const c of components) {
  const mod = moduleOf[c.name];
  if (!mod) { missing.push(c.name); continue; }
  const it = item(c.slug, c.name, c.description, {
    registryDependencies: [`${SITE}/r/fruit-base.json`],
    files: [...deps(mod)].filter((m) => !baseModules.includes(m)).flatMap(withCss),
  });
  write(`r/${c.slug}.json`, it);
  index.push(it);
}
if (missing.length) throw new Error(`No export for: ${missing.join(', ')}`);
const templates = JSON.parse(read(join(web, 'src/content/templates.json')));
for (const t of templates) {
  const target = `components/templates/${t.slug}.jsx`;
  const it = { ...item(`template-${t.slug}`, `${t.title} template`, t.description, {
    dependencies: ['@fruit-labs/design'],
    files: [{ path: target, target, type: 'registry:file', content: read(join(web, `src/templates/${t.slug}.jsx`)) }],
  }), type: 'registry:block' };
  write(`r/${it.name}.json`, it);
  index.push(it);
}
write('r/registry.json', {
  $schema: 'https://ui.shadcn.com/schema/registry.json', name: 'fruit-design', homepage: SITE,
  items: index.map(({ files, $schema, ...i }) => ({ ...i, files: files.map(({ content, ...f }) => f) })),
});

// Examples are plain components: an agent copies them as they are.
const code = (name) => {
  const source = read(join(web, `src/demos/${name}.jsx`)).replace(/^'use client';\n/, '');
  if (/return \(function\b/.test(source)) throw new Error(`demos/${name}.jsx: write the component directly, not as return (function () {...})()`);
  return source;
};
const propsData = JSON.parse(read(join(web, 'src/generated/props.json')));
const examplesData = JSON.parse(read(join(web, 'src/generated/examples.json')));
const propsText = (name) => propsData[name]?.props.map((p) => `${p.name}${p.required ? '' : '?'}: ${p.type};${p.note ? ` // ${p.note}` : ''}`).join('\n');
const doc = (c) => [
  `# ${c.name}`, c.description,
  c.guidelines && `## Guidelines\n\n${c.guidelines}`,
  propsText(c.name) && `## Props\n\n\`\`\`ts\n${propsText(c.name)}\n\`\`\``,
  `## Example\n\n\`\`\`jsx\n${code(c.name)}\`\`\``,
  ...examplesData.filter((e) => e.name === c.name).map((e) => `## ${e.title}\n\n\`\`\`jsx\n${e.source}\`\`\``),
  `## Install\n\n\`\`\`bash\nnpx shadcn@latest add ${SITE}/r/${c.slug}.json\n\`\`\``,
].filter(Boolean).join('\n\n');

write('api/components.json', components.map(({ name, slug, group, description, keywords }) => ({ name, slug, group, description, keywords })));
for (const c of components)
  write(`api/components/${c.slug}.json`, { name: c.name, slug: c.slug, group: c.group, doc: doc(c) });
const { version } = JSON.parse(read(join(lib, 'package.json')));
write('api/version.json', { version, changelog: read(join(lib, '../../CHANGELOG.md')) });
write('changelog.json', changelog(read(join(lib, '../../CHANGELOG.md'))));
write('api/tokens.json', read(join(lib, '../tokens/tokens.json')));
const customStyles = read(join(web, 'src/content/custom-styles.md'));
write('api/custom-styles.json', { guide: customStyles });
write('api/guide.json', { guide: read(join(web, 'src/content/guide.md')) });

// Docs by version: /api/v/<version>/ holds earlier releases (apps/web/api-archive) and this one; /api/ is the latest.
const current = ['version.json', 'components.json', 'tokens.json', 'guide.json', 'custom-styles.json', ...components.map((c) => `components/${c.slug}.json`)];
const put = (dir, p, data) => {
  mkdirSync(dirname(join(dir, p)), { recursive: true });
  writeFileSync(join(dir, p), data);
};
const archive = join(web, 'api-archive');
for (const f of readdirSync(archive).filter((f) => f.endsWith('.json')))
  for (const [p, data] of Object.entries(JSON.parse(read(join(archive, f))))) put(join(pub, 'api/v', f.slice(0, -5)), p, JSON.stringify(data));
// The stdio MCP package ships this snapshot, so it works offline.
const snapshot = join(web, '../../packages/mcp/data');
rmSync(snapshot, { recursive: true, force: true });
for (const p of current) {
  const data = read(join(pub, 'api', p));
  put(join(pub, 'api/v', version), p, data);
  put(snapshot, p, data);
}

// Token files for mobile apps, generated from the same tokens.json as the web CSS.
const tokens = JSON.parse(read(join(lib, '../tokens/tokens.json')));
const camel = (n) => n.replace(/-(\w)/g, (_, c) => c.toUpperCase());
const px = (v) => parseFloat(v);
const toArgb = (v) => {
  let m = v.match(/^#([0-9a-f]{6})$/i);
  if (m) return `0xFF${m[1].toUpperCase()}`;
  m = v.match(/^rgba?\(([^)]+)\)$/);
  if (!m) throw new Error(`Unsupported colour: ${v}`);
  const [r, g, b, a = 1] = m[1].split(',').map(Number);
  return `0x${[Math.round(a * 255), r, g, b].map((n) => n.toString(16).padStart(2, '0')).join('').toUpperCase()}`;
};
const colour = (t, theme) => (typeof t.value === 'string' ? t.value : t.value[theme]);
const colours = tokens.color.tokens;
// Some colours are aliases such as var(--fd-accent): follow them.
const resolve = (v, theme) => {
  const m = v.match(/^var\(--fd-([\w-]+)\)$/);
  return m ? resolve(colour(colours.find((c) => c.name === m[1]), theme), theme) : v;
};
const sizes = [...tokens.spacing.tokens, ...tokens.radius.tokens].map((t) => [camel(t.name), px(t.value)]);
const header = '// Fruit Design tokens. Generated from tokens.json; do not edit.';
mkdirSync(join(pub, 'tokens'), { recursive: true });
const palette = (theme) => colours.map((t) => [camel(t.name), resolve(colour(t, theme), theme)]);
write('tokens/fruit-tokens.ts', [header,
  ...['light', 'dark'].map((th) => `export const ${th} = {\n${palette(th).map(([n, v]) => `  ${n}: '${v}',`).join('\n')}\n} as const;`),
  `export const size = {\n${sizes.map(([n, v]) => `  ${n}: ${v},`).join('\n')}\n} as const;`, ''].join('\n\n'));
write('tokens/fruit_tokens.dart', [header, "import 'dart:ui';",
  `class FruitColors {\n  const FruitColors({\n${colours.map((t) => `    required this.${camel(t.name)},`).join('\n')}\n  });\n\n${colours.map((t) => `  final Color ${camel(t.name)};`).join('\n')}\n\n${['light', 'dark'].map((th) => `  static const ${th} = FruitColors(\n${palette(th).map(([n, v]) => `    ${n}: Color(${toArgb(v)}),`).join('\n')}\n  );`).join('\n\n')}\n}`,
  `abstract final class FruitSize {\n${sizes.map(([n, v]) => `  static const double ${n} = ${v};`).join('\n')}\n}`, ''].join('\n\n'));
write('tokens/tokens.json', tokens);

write('llms.txt', `# Fruit Design\n\n> Calm, glassy, rounded React components and CSS, light and dark. MIT.\n\n- [Install and rules](${SITE}/llms-full.txt)\n${[['nextjs', 'Next.js App Router'], ['tailwind', 'Tailwind CSS and shadcn/ui'], ['testing', 'Testing'], ['accessibility', 'Accessibility'], ['security', 'Security'], ['migration', 'Migrate from 0.5 to 0.6']].map(([p, t]) => `- [${t}](${SITE}/docs/${p}/)`).join('\n')}\n\n## Components\n\n${components.map((c) => `- [${c.name}](${SITE}/api/components/${c.slug}.json): ${c.description}`).join('\n')}\n`);
write('llms-full.txt', [read(join(web, 'src/content/guide.md')), customStyles, ...components.map(doc)].join('\n\n---\n\n'));

const pages = ['', 'components', ...['installation', 'theming', 'custom-styles', 'foundations', 'forms', 'agents', 'mcp', 'mobile', 'i18n', 'nextjs', 'tailwind', 'testing', 'accessibility', 'security', 'migration'].map((p) => `docs/${p}`), ...components.map((c) => `components/${c.slug}`), 'trademark', 'changelog', 'templates', 'themes', 'theme-builder', ...JSON.parse(read(join(web, 'src/content/templates.json'))).map((t) => `templates/${t.slug}`)];
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${pages.map((p) => `<url><loc>${SITE}/${p}${p ? '/' : ''}</loc></url>`).join('')}</urlset>\n`);
// RFC 9116 wants an expiry date under a year away; every deploy moves it.
mkdirSync(join(pub, '.well-known'), { recursive: true });
write('.well-known/security.txt', `Contact: https://github.com/fruit-labs-org/fruit-labs-design/security/advisories/new\nExpires: ${new Date(Date.now() + 330 * 864e5).toISOString().slice(0, 10)}T00:00:00Z\nPreferred-Languages: en\nCanonical: ${SITE}/.well-known/security.txt\nPolicy: ${SITE}/docs/security/\n`);
write('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(`generated registry (${index.length}), api (${components.length}), llms.txt, sitemap`);
