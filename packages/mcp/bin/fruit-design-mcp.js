#!/usr/bin/env node
// Local (stdio) MCP server. Answers from the docs bundled with the package; the network is only for newer or other versions.
import { createInterface } from 'node:readline';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { handle } from '../src/core.js';

// A set FRUIT_DESIGN_URL (a URL or a folder) is the only source.
const own = process.env.FRUIT_DESIGN_URL;
const base = own ?? 'https://design.fruitlabs.online/api/';
const bundled = fileURLToPath(new URL('../data/', import.meta.url));
const json = (file) => JSON.parse(readFileSync(file, 'utf8'));
const snapshot = !own && existsSync(join(bundled, 'version.json')) ? json(join(bundled, 'version.json')).version : null;

const remote = async (path) => {
  if (!/^https?:/.test(base)) return json(join(base, path));
  const res = await fetch(new URL(path, base), { signal: AbortSignal.timeout(4000) });
  if (!res.ok) throw new Error(`Could not load ${path}: HTTP ${res.status}`);
  return res.json();
};

const parts = (v) => v.split(/[.-]/).slice(0, 3).map(Number);
const after = (a, b) => { const [x, y] = [parts(a), parts(b)]; const i = x.findIndex((n, k) => n !== y[k]); return i !== -1 && x[i] > y[i]; };
// Asked once an hour whether the site has a newer release than the bundled one.
let check = { at: 0, newer: Promise.resolve(false) };
const newer = () => {
  if (Date.now() - check.at > 3600_000) check = { at: Date.now(), newer: remote('version.json').then((v) => after(v.version, snapshot), () => false) };
  return check.newer;
};

const load = async (path) => {
  if (!snapshot) return remote(path);
  const [, version, rest] = path.match(/^v\/([^/]+)\/(.+)$/) ?? [null, null, path];
  const local = () => json(join(bundled, rest));
  if (version && version !== snapshot) return remote(path);
  if (!(await newer())) return local();
  return remote(path).catch(local);
};

/** The version installed in the project the agent runs in. */
function installed(dir = process.cwd()) {
  for (;;) {
    const file = join(dir, 'node_modules/@fruit-labs/design/package.json');
    if (existsSync(file)) {
      try { return json(file).version; } catch { return undefined; }
    }
    if (dirname(dir) === dir) return undefined;
    dir = dirname(dir);
  }
}
load.defaultVersion = installed();

createInterface({ input: process.stdin }).on('line', async (text) => {
  if (!text.trim()) return;
  let res;
  try {
    res = await handle(JSON.parse(text), load);
  } catch {
    res = { jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } };
  }
  if (res) process.stdout.write(`${JSON.stringify(res)}\n`);
});
