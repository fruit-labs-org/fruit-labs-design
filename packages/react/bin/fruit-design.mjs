#!/usr/bin/env node
// npx @fruit-labs/design init [--cwd <dir>] [--dry-run] [--yes] [--no-install] [--auto-update]
import { execSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { createInterface } from 'node:readline/promises';

const SITE = 'https://design.fruitlabs.online';
const VERSION = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version;
const USAGE = `Usage: npx @fruit-labs/design init [options]
  --cwd <dir>    the app folder (default: here)
  --dry-run      show what would change
  --yes          do not ask before writing
  --no-install   do not run the package manager
  --auto-update  let coding agents upgrade the library on their own`;

const [command, ...args] = process.argv.slice(2);
const flag = (f) => args.includes(f);
const fail = (message) => { console.error(message); process.exit(1); };
if (command !== 'init') {
  console.log(USAGE);
  process.exit(command ? 1 : 0);
}
const at = args.indexOf('--cwd');
if (at !== -1 && !args[at + 1]) fail('--cwd needs a folder.');
const root = resolve(at === -1 ? '.' : args[at + 1]);
const dry = flag('--dry-run');
const asking = !dry && !flag('--yes') && process.stdin.isTTY && process.stdout.isTTY;

const has = (...p) => existsSync(join(...p));
const read = (...p) => readFileSync(join(...p), 'utf8');
if (!has(root, 'package.json')) fail(`No package.json in ${root}. Run this in your app folder, or pass --cwd.`);

async function ask(question) {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const answer = await rl.question(question);
  rl.close();
  return answer.trim();
}

// Where the styles are imported, by framework.
const ENTRIES = [
  'src/app/layout.tsx', 'app/layout.tsx', 'src/app/layout.jsx', 'app/layout.jsx', // Next.js app router
  'src/pages/_app.tsx', 'pages/_app.tsx', 'src/pages/_app.jsx', 'pages/_app.jsx', // Next.js pages router
  'app/root.tsx', 'app/root.jsx', // Remix, React Router
  'src/routes/__root.tsx', 'app/routes/__root.tsx', 'src/routes/__root.jsx', // TanStack Router and Start
  'src/main.tsx', 'src/main.jsx', 'src/index.tsx', 'src/index.jsx', 'src/main.ts', 'src/main.js', // Vite and friends
];
function entryOf(dir) {
  const entry = ENTRIES.find((f) => has(dir, f));
  if (entry) return entry;
  // Astro: a layout, preferably one named Layout or Base.
  if (!has(dir, 'src/layouts')) return;
  const layouts = readdirSync(join(dir, 'src/layouts')).filter((f) => f.endsWith('.astro')).sort();
  const layout = layouts.find((f) => /^(base)?layout\.astro$/i.test(f)) ?? layouts[0];
  return layout && `src/layouts/${layout}`;
}
const workspaceApps = () => ['apps', 'packages'].flatMap((group) => (has(root, group) ? readdirSync(join(root, group)).sort().map((n) => `${group}/${n}`) : []))
  .filter((d) => has(root, d, 'package.json') && entryOf(join(root, d)));

// A monorepo root has no entry of its own: use the one app that does, or ask which.
let app = root;
if (!entryOf(root)) {
  const apps = workspaceApps();
  if (apps.length === 1) app = join(root, apps[0]);
  else if (apps.length > 1) {
    const list = apps.map((a, i) => `  ${i + 1}. ${a}`).join('\n');
    if (!asking) fail(`More than one app here. Run again with --cwd, one of:\n${list}`);
    const pick = apps[Number(await ask(`Which app?\n${list}\nNumber: `)) - 1];
    if (!pick) fail('No such number. Nothing was changed.');
    app = join(root, pick);
  }
}

const done = [];
const todo = [];
const steps = [];
const rel = (dir, f) => (dir === root ? f : `${dir.slice(root.length + 1)}/${f}`);
const write = (dir, f, text, what) => {
  steps.push(() => writeFileSync(join(dir, f), text));
  done.push(`${what} (${rel(dir, f)})`);
};

// 1. Install the package, at exactly this version
const pkg = JSON.parse(read(app, 'package.json'));
const deps = { ...pkg.dependencies, ...pkg.devDependencies };
if (!deps['@fruit-labs/design']) {
  const locks = [['pnpm-lock.yaml', 'pnpm add -E'], ['yarn.lock', 'yarn add -E'], ['bun.lock', 'bun add -E'], ['bun.lockb', 'bun add -E'], ['package-lock.json', 'npm install -E']];
  // A workspace keeps its lockfile at the root.
  let found;
  for (let dir = app; !found; dir = dirname(dir)) {
    found = locks.find(([f]) => has(dir, f));
    if (dirname(dir) === dir) break;
  }
  const add = `${found?.[1] ?? 'npm install -E'} @fruit-labs/design@${VERSION}`;
  if (flag('--no-install')) todo.push(`Run${app === root ? '' : ` in ${rel(app, '')}`}: ${add}`);
  else {
    steps.push(() => execSync(add, { cwd: app, stdio: 'inherit' }));
    done.push(`Installed with "${add}"`);
  }
}

// 2. Import the styles once
const entry = entryOf(app);
const imports = "import '@fruit-labs/design/tokens.css';\nimport '@fruit-labs/design/styles.css';\n";
if (!entry) todo.push(`Add to your entry file:\n${imports}`);
else if (!read(app, entry).includes('@fruit-labs/design/styles.css')) {
  const source = read(app, entry);
  // Keep what must stay first: Astro's opening fence, or a 'use client' directive.
  const first = entry.endsWith('.astro') ? source.match(/^---\r?\n/)?.[0] : source.match(/^(['"])use (client|strict)\1;?\n/)?.[0];
  const next = entry.endsWith('.astro') && !first ? `---\n${imports}---\n${source}` : (first ?? '') + imports + source.slice(first?.length ?? 0);
  write(app, entry, next, 'Imported the styles');
}

// 3. Rules for coding agents
const upgrade = flag('--auto-update')
  ? `- Before UI work, compare the installed version with ${SITE}/api/version.json. If older, update to @latest, then build and check the screens. If something breaks, go back to the old version. Always tell the user what changed.`
  : `- Do not upgrade on your own; report when a newer version exists (${SITE}/api/version.json).`;
const rules = `
## UI: Fruit Design
- Build UI with components from @fruit-labs/design and its CSS variables (--fd-*). Do not hand-build a component the library has.
- Docs for agents: ${SITE}/llms-full.txt, or the "fruit-design" MCP server. Never invent props.
- Check light, dark and a 375px width.
${upgrade}
`;
const text = (f) => (has(root, f) ? read(root, f) : '');
const missing = (s) => !s.includes('## UI: Fruit Design');
const agents = text('AGENTS.md');
if (missing(agents)) write(root, 'AGENTS.md', agents + rules, 'Added agent rules');
// A CLAUDE.md that does not import AGENTS.md needs them too.
const claude = text('CLAUDE.md');
if (claude && !claude.includes('@AGENTS.md') && missing(claude)) write(root, 'CLAUDE.md', claude + rules, 'Added agent rules');

// 4. MCP server for the project
let mcp;
try {
  mcp = has(root, '.mcp.json') ? JSON.parse(read(root, '.mcp.json')) : {};
} catch {
  todo.push('.mcp.json is not valid JSON; add the fruit-design server yourself.');
}
if (mcp && !mcp.mcpServers?.['fruit-design']) {
  mcp.mcpServers = { ...mcp.mcpServers, 'fruit-design': { type: 'http', url: `${SITE}/mcp` } };
  write(root, '.mcp.json', JSON.stringify(mcp, null, 2) + '\n', 'Added the MCP server');
}

const list = (items) => items.map((d) => `  - ${d}`).join('\n');
if (asking && steps.length) {
  console.log(`\nWill do:\n${list(done)}`);
  if (/^n/i.test(await ask('Go ahead? (Y/n) '))) fail('Nothing was changed.');
}
if (!dry) steps.forEach((step) => step());
console.log(`\n${dry ? 'Would do' : 'Done'}:\n${list(done) || '  - Nothing: already set up'}`);
if (todo.length) console.log(`\nStill to do:\n${list(todo)}`);
