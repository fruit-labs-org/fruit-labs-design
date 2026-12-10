// Serves the static export for tests, and the pages in e2e/fixtures bundled against the built package.
import { createServer } from 'node:http';
import { readdirSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../apps/web/out', import.meta.url));
const lib = fileURLToPath(new URL('../packages/react', import.meta.url));
const fixtures = fileURLToPath(new URL('./fixtures', import.meta.url));
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json', '.woff2': 'font/woff2', '.txt': 'text/plain' };

const esbuild = createRequire(join(lib, 'package.json'))('esbuild');
const built = new Map();
async function fixture(name) {
  if (!readdirSync(fixtures).includes(`${name}.jsx`)) return null;
  if (!built.has(name)) {
    const out = await esbuild.build({
      entryPoints: [join(fixtures, `${name}.jsx`)], bundle: true, write: false, format: 'esm', jsx: 'automatic',
      alias: { '@fruit-labs/design': join(lib, 'dist/index.js') }, nodePaths: [join(lib, 'node_modules')],
      define: { 'process.env.NODE_ENV': '"production"' },
    });
    built.set(name, out.outputFiles[0].text);
  }
  return built.get(name);
}
// A fixture with a .css file beside it gets it compiled by Tailwind and loaded first.
async function tailwind(name) {
  const { compile } = await import('tailwindcss');
  const require = createRequire(import.meta.url);
  const css = await readFile(join(fixtures, `${name}.css`), 'utf8');
  const compiler = await compile(css, {
    base: fixtures,
    loadStylesheet: async () => ({ base: fixtures, content: await readFile(require.resolve('tailwindcss/index.css'), 'utf8') }),
  });
  const source = await readFile(join(fixtures, `${name}.jsx`), 'utf8');
  return compiler.build([...new Set(source.match(/[\w:./[\]-]+/g))]);
}
const page = (name) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${name}</title>
${readdirSync(fixtures).includes(`${name}.css`) ? `<link rel="stylesheet" href="/__fixtures__/${name}.css">` : ''}
<link rel="stylesheet" href="/__fixtures__/lib/tokens.css"><link rel="stylesheet" href="/__fixtures__/lib/fruit.css"><style>body{margin:0}</style></head>
<body><div id="root"></div><script type="module" src="/__fixtures__/${name}.js"></script></body></html>`;

createServer(async (req, res) => {
  let path = decodeURIComponent(req.url.split('?')[0]);
  if (path.startsWith('/__fixtures__/')) {
    const rest = path.slice('/__fixtures__/'.length);
    const send = (type, body) => (res.writeHead(200, { 'content-type': type }), res.end(body));
    if (rest === 'lib/tokens.css' || rest === 'lib/fruit.css') return send('text/css', await readFile(join(lib, 'dist', rest.slice(4))));
    if (rest.endsWith('.css')) return send('text/css', await tailwind(rest.slice(0, -4).replace(/[^\w-]/g, '')));
    const name = rest.replace(/(\.js|\/)$/, '');
    const code = /^[\w-]+$/.test(name) ? await fixture(name) : null;
    if (code) return rest.endsWith('.js') ? send('text/javascript', code) : send(types['.html'], page(name));
  }
  if (path.endsWith('/')) path += 'index.html';
  try {
    const body = await readFile(join(root, path));
    res.writeHead(200, { 'content-type': types[extname(path)] ?? 'application/octet-stream' });
    res.end(body);
  } catch {
    res.writeHead(404).end('Not found');
  }
}).listen(4173);
