import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const bin = fileURLToPath(new URL('../bin/fruit-design.mjs', import.meta.url));

test('init sets up a project once, and keeps what was there', () => {
  const dir = mkdtempSync(join(tmpdir(), 'fd-'));
  mkdirSync(join(dir, 'src'));
  writeFileSync(join(dir, 'package.json'), '{}');
  writeFileSync(join(dir, 'src/main.tsx'), "'use client';\nconsole.log(1);\n");
  writeFileSync(join(dir, 'AGENTS.md'), '# Mine\n');
  writeFileSync(join(dir, '.mcp.json'), '{"mcpServers":{"other":{"url":"x"}}}');
  const run = (...f) => execFileSync(process.execPath, [bin, 'init', '--no-install', ...f], { cwd: dir, encoding: 'utf8' });
  const file = (f) => readFileSync(join(dir, f), 'utf8');

  run('--dry-run');
  assert.equal(file('AGENTS.md'), '# Mine\n');
  run();
  assert.match(file('src/main.tsx'), /^'use client';\nimport '@fruit-labs\/design\/tokens.css';/);
  assert.match(file('AGENTS.md'), /^# Mine\n[\s\S]*## UI: Fruit Design/);
  assert.deepEqual(Object.keys(JSON.parse(file('.mcp.json')).mcpServers), ['other', 'fruit-design']);
  const before = file('src/main.tsx') + file('AGENTS.md');
  assert.match(run(), /already set up/);
  assert.equal(file('src/main.tsx') + file('AGENTS.md'), before);
  assert.ok(existsSync(join(dir, '.mcp.json')));
});

const pkgVersion = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version;
function project(files) {
  const dir = mkdtempSync(join(tmpdir(), 'fd-'));
  for (const [name, text] of Object.entries({ 'package.json': '{}', ...files })) {
    mkdirSync(dirname(join(dir, name)), { recursive: true });
    writeFileSync(join(dir, name), text);
  }
  const run = (...f) => execFileSync(process.execPath, [bin, 'init', '--no-install', ...f], { cwd: dir, encoding: 'utf8', stdio: 'pipe' });
  return { dir, run, file: (f) => readFileSync(join(dir, f), 'utf8') };
}
const imported = /import '@fruit-labs\/design\/styles.css';/;

for (const [framework, entry] of [
  ['Next.js app router', 'app/layout.tsx'],
  ['Next.js pages router', 'pages/_app.tsx'],
  ['Remix / React Router', 'app/root.tsx'],
  ['TanStack Router', 'src/routes/__root.tsx'],
  ['Vite', 'src/main.tsx'],
]) {
  test(`init finds the entry file: ${framework}`, () => {
    const p = project({ [entry]: 'export default 1;\n' });
    p.run();
    assert.match(p.file(entry), imported);
  });
}

test('init writes Astro imports inside the frontmatter', () => {
  const p = project({ 'src/layouts/Layout.astro': '---\nconst a = 1;\n---\n<slot />\n', 'src/layouts/Other.astro': '<slot />\n' });
  p.run();
  assert.match(p.file('src/layouts/Layout.astro'), /^---\nimport '@fruit-labs\/design\/tokens.css';\nimport [^\n]+\nconst a = 1;/);
  assert.doesNotMatch(p.file('src/layouts/Other.astro'), imported);
});

test('init in a monorepo uses the only app, and asks for --cwd when there are several', () => {
  const one = project({ 'pnpm-lock.yaml': '', 'apps/web/package.json': '{}', 'apps/web/src/main.tsx': 'x\n', 'packages/lib/package.json': '{}' });
  const out = one.run();
  assert.match(one.file('apps/web/src/main.tsx'), imported);
  assert.match(out, new RegExp(`Run in apps/web/: pnpm add -E @fruit-labs/design@${pkgVersion.replaceAll('.', '\\.')}`));
  assert.match(one.file('AGENTS.md'), /## UI: Fruit Design/);

  const two = project({ 'apps/a/package.json': '{}', 'apps/a/src/main.tsx': 'x\n', 'apps/b/package.json': '{}', 'apps/b/app/layout.tsx': 'x\n' });
  assert.throws(() => two.run('--yes'), /--cwd/);
  assert.equal(two.file('apps/a/src/main.tsx'), 'x\n');
  two.run('--cwd', 'apps/b');
  assert.match(two.file('apps/b/app/layout.tsx'), imported);
});

test('agent rules: no self-upgrade unless --auto-update; CLAUDE.md gets them unless it imports AGENTS.md', () => {
  const p = project({ 'CLAUDE.md': '# Claude\n' });
  p.run();
  assert.match(p.file('AGENTS.md'), /Do not upgrade on your own/);
  assert.match(p.file('CLAUDE.md'), /^# Claude\n[\s\S]*Do not upgrade on your own/);

  const auto = project({ 'CLAUDE.md': '@AGENTS.md\n' });
  auto.run('--auto-update');
  assert.match(auto.file('AGENTS.md'), /update to @latest/);
  assert.equal(auto.file('CLAUDE.md'), '@AGENTS.md\n');
});
