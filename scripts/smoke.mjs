// Installs the packed library into fresh apps, the way a user does: build, strict type check, and hydrate with a quiet console.
//   pnpm build && pnpm test:smoke [next|vite|monorepo]
import { execFileSync, spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const lib = fileURLToPath(new URL('../packages/react', import.meta.url));
const work = mkdtempSync(join(tmpdir(), 'fd-smoke-'));
const sh = (cmd, args, cwd) => execFileSync([cmd, ...args].join(' '), { cwd, stdio: 'inherit', shell: true });
sh('pnpm', ['pack', '--pack-destination', work], lib);
const tarball = join(work, readdirSync(work).find((f) => f.endsWith('.tgz')));

const files = (dir, map) => {
  for (const [name, content] of Object.entries(map)) {
    mkdirSync(dirname(join(dir, name)), { recursive: true });
    writeFileSync(join(dir, name), typeof content === 'string' ? content : JSON.stringify(content, null, 2));
  }
};

// The same screen everywhere: state, a typed table, an overlay and a form control.
const app = `'use client';
import * as React from 'react';
import { Button, Modal, Select, Table, TextField, ThemeProvider, type TableColumn } from '@fruit-labs/design';

type Row = { id: number; name: string };
const columns: TableColumn<Row>[] = [{ key: 'name', header: 'Name', sortable: true, render: (r) => r.name }];

export function Screen() {
  const [open, setOpen] = React.useState(false);
  return (
    <ThemeProvider>
      <main>
        <h1>Smoke</h1>
        <TextField label="Email" name="email" data-testid="email" />
        <Select label="Plan" name="plan" options={['Free', 'Pro']} defaultValue="Free" onChange={(v) => v.toUpperCase()} />
        <Table<Row> caption="People" rows={[{ id: 1, name: 'Ada' }]} columns={columns} />
        <Button onClick={() => setOpen(true)}>Open</Button>
        <Modal open={open} onClose={() => setOpen(false)} title="Hello">Hydrated.</Modal>
      </main>
    </ThemeProvider>
  );
}
`;
const tsconfig = (extra = {}) => ({ compilerOptions: { strict: true, noEmit: true, jsx: 'react-jsx', module: 'esnext', moduleResolution: 'bundler', target: 'es2020', lib: ['dom', 'dom.iterable', 'es2022'], skipLibCheck: false, esModuleInterop: true, isolatedModules: true, ...extra }, include: ['**/*.ts', '**/*.tsx'], exclude: ['node_modules', '.next', 'dist'] });
const react = { react: '19.3.1', 'react-dom': '19.3.1' };
const types = { typescript: '^5.9.3', '@types/react': '^19', '@types/react-dom': '^19', '@types/node': '^24' };
const css = "import '@fruit-labs/design/tokens.css';\nimport '@fruit-labs/design/styles.css';\n";
const vite = (dir, dependency) => files(dir, {
  'package.json': { name: 'smoke-vite', private: true, type: 'module', scripts: { build: 'vite build', start: 'vite preview --port 4311 --strictPort' }, dependencies: { ...react, '@fruit-labs/design': dependency }, devDependencies: { ...types, vite: '^7', '@vitejs/plugin-react': '^5' } },
  'tsconfig.json': tsconfig({ types: ['vite/client'] }),
  'vite.config.ts': "import react from '@vitejs/plugin-react';\nimport { defineConfig } from 'vite';\nexport default defineConfig({ plugins: [react()] });\n",
  'index.html': '<!doctype html><html lang="en"><body><div id="root"></div><script type="module" src="/src/main.tsx"></script></body></html>',
  'src/Screen.tsx': app,
  'src/main.tsx': `import { createRoot } from 'react-dom/client';\n${css}import { Screen } from './Screen';\ncreateRoot(document.getElementById('root')!).render(<Screen />);\n`,
});

const apps = {
  next(dir) {
    files(dir, {
      'package.json': { name: 'smoke-next', private: true, scripts: { build: 'next build', start: 'next start -p 4311' }, dependencies: { ...react, next: '16.5.0', '@fruit-labs/design': `file:${tarball}` }, devDependencies: types },
      // Next's own declarations need skipLibCheck; the Vite apps check the library's without it.
      'tsconfig.json': tsconfig({ plugins: [{ name: 'next' }], skipLibCheck: true }),
      'app/Screen.tsx': app,
      'app/layout.tsx': `import { themeScript } from '@fruit-labs/design/theme-script';\n${css}
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><link rel="icon" href="data:," /><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body>{children}</body>
    </html>
  );
}
`,
      'app/page.tsx': "import { Badge } from '@fruit-labs/design';\nimport { Screen } from './Screen';\n// A server component can render library components with plain props.\nexport default function Page() {\n  return (<><Badge>Server</Badge><Screen /></>);\n}\n",
    });
    return dir;
  },
  vite(dir) {
    vite(dir, `file:${tarball}`);
    return dir;
  },
  monorepo(dir) {
    files(dir, { 'package.json': { name: 'smoke-mono', private: true }, 'pnpm-workspace.yaml': "packages:\n  - 'apps/*'\n  - 'packages/*'\nallowBuilds:\n  esbuild: true\n", 'packages/ui/package.json': { name: '@smoke/ui', version: '1.0.0', dependencies: { '@fruit-labs/design': `file:${tarball}` }, peerDependencies: react } });
    vite(join(dir, 'apps/web'), `file:${tarball}`);
    return join(dir, 'apps/web');
  },
};

async function hydrate(cwd) {
  const server = spawn('pnpm run start', { cwd, stdio: 'ignore', detached: true, shell: true });
  const browser = await chromium.launch();
  try {
    const url = 'http://localhost:4311/';
    for (let i = 0; i < 100; i++) {
      try { if ((await fetch(url)).ok) break; } catch { /* not up yet */ }
      await new Promise((r) => setTimeout(r, 200));
    }
    const page = await browser.newPage();
    const noise = [];
    page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) noise.push(m.text()); });
    page.on('pageerror', (e) => noise.push(e.message));
    await page.goto(url, { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: 'Open' }).click();
    await page.getByRole('dialog', { name: 'Hello' }).waitFor({ timeout: 5000 });
    if (noise.length) throw new Error(`Console is not quiet:\n${noise.join('\n')}`);
  } finally {
    await browser.close();
    process.kill(-server.pid);
  }
}

const wanted = process.argv.slice(2);
for (const [name, make] of Object.entries(apps)) {
  if (wanted.length && !wanted.includes(name)) continue;
  console.log(`\n=== ${name}`);
  const root = join(work, name);
  mkdirSync(root);
  const dir = make(root);
  if (name !== 'monorepo') files(root, { 'pnpm-workspace.yaml': 'allowBuilds:\n  esbuild: true\n  sharp: false\n' });
  sh('pnpm', ['install', '--no-frozen-lockfile'], root);
  sh('pnpm', ['run', 'build'], dir);
  sh('pnpm', ['exec', 'tsc', '--noEmit', '-p', 'tsconfig.json'], dir);
  await hydrate(dir);
  console.log(`✓ ${name}: builds, type checks strictly and hydrates quietly`);
}
rmSync(work, { recursive: true, force: true });
