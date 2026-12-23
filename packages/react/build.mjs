import * as esbuild from 'esbuild';
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';

rmSync('dist', { recursive: true, force: true });
mkdirSync('dist');

// Type check, and write the declarations from the source.
execFileSync(process.execPath, [createRequire(import.meta.url).resolve('typescript/bin/tsc'), '-p', '.'], { stdio: 'inherit' });
writeFileSync('dist/index.d.ts', "export * from './types/index.js';\n");

// One file per module, so an app's bundler drops what it does not import. Each keeps its own 'use client'.
const modules = readdirSync('src').filter((f) => f.endsWith('.ts') && f !== 'types.ts');
await esbuild.build({ entryPoints: modules.map((f) => `src/${f}`), format: 'esm', outdir: 'dist', target: 'es2020', logLevel: 'warning' });
// Without these marks a bundler keeps every component of a module when you import one of them.
for (const f of modules.map((f) => `dist/${f.replace(/ts$/, 'js')}`))
  writeFileSync(f, readFileSync(f, 'utf8').replace(/^((?:const|var|let) \w+ = )(React\d*\.(?:forwardRef|createContext|memo)\()/gm, '$1/* @__PURE__ */ $2'));
// Node's ESM loader needs file extensions.
for (const f of modules.map((f) => `dist/${f.replace(/ts$/, 'js')}`))
  writeFileSync(f, readFileSync(f, 'utf8').replace(/(from )(['"])(\.\/[\w-]+)\2/g, '$1$2$3.js$2'));
const index = readFileSync('dist/index.js', 'utf8');
if (!/^['"]use client['"]/.test(index)) writeFileSync('dist/index.js', `'use client';\n${index}`);
// The theme script has no 'use client', for server components.
writeFileSync('dist/theme-script.d.ts', "export * from './types/theme-script.js';\n");

// <script> build: React comes from the page as window.React.
const globalReact = {
  name: 'global-react',
  setup(b) {
    b.onResolve({ filter: /^react$/ }, () => ({ path: 'react', namespace: 'g' }));
    b.onResolve({ filter: /^react-dom$/ }, () => ({ path: 'react-dom', namespace: 'g' }));
    b.onLoad({ filter: /.*/, namespace: 'g' }, (a) => ({ contents: a.path === 'react-dom' ? 'module.exports = window.ReactDOM' : 'module.exports = window.React', loader: 'js' }));
  },
};
await esbuild.build({
  entryPoints: ['src/index.ts'], bundle: true, format: 'iife', globalName: 'FruitDesign',
  outfile: 'dist/fruit-design.umd.js', define: { 'process.env.NODE_ENV': '"production"' }, plugins: [globalReact], target: 'es2020', logLevel: 'warning',
});

copyFileSync('src/types.ts', 'dist/types/types.d.ts');
// Node-style module resolution needs file extensions in declaration imports.
for (const f of readdirSync('dist/types')) {
  const p = `dist/types/${f}`;
  writeFileSync(p, readFileSync(p, 'utf8').replace(/(from |import\()(['"])(\.\/[\w-]+)\2/g, '$1$2$3.js$2'));
}
copyFileSync('styles/fruit.css', 'dist/fruit.css');
const { version } = JSON.parse(readFileSync('package.json', 'utf8'));
const tokens = readFileSync('../tokens/tokens.css', 'utf8').replace('(the version is added at build)', `v${version}`);
writeFileSync('dist/tokens.css', tokens);
// One-release compatibility for the 0.6.0 rename: old token names that point at the new ones.
const names = [...new Set([...tokens.matchAll(/(?<![\w-])--fd-([a-z0-9-]+)\s*:/g)].map((m) => m[1]))];
writeFileSync('dist/tokens-legacy.css', `/* Fruit Design v${version}: old token names, removed in 0.7. They can clash with Tailwind, so rename and drop this file.\n   Reading var(--accent) works; overriding it does not: override --fd-accent. */\n@layer fruit.tokens {\n:root, [data-theme] {\n${names.map((n) => `  --${n}: var(--fd-${n});`).join('\n')}\n}\n}\n`);
copyFileSync('../tokens/tokens.json', 'dist/tokens.json');
