// Drives the stdio server with the official MCP client against the built site data.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

const at = (p) => fileURLToPath(new URL(p, import.meta.url));

test('official client can use every tool', async () => {
  const client = new Client({ name: 'test', version: '1' });
  await client.connect(new StdioClientTransport({
    command: process.execPath, args: [at('../bin/fruit-design-mcp.js')],
    env: { FRUIT_DESIGN_URL: at('../../../apps/web/public/api') },
  }));
  const run = async (name, args = {}) => (await client.callTool({ name, arguments: args }));
  assert.equal((await client.listTools()).tools.length, 7);
  assert.match((await run('search_components', { query: 'date' })).content[0].text, /DatePicker/);
  assert.match((await run('get_component', { name: 'date-picker' })).content[0].text, /npx shadcn/);
  assert.match((await run('list_components', { group: 'forms' })).content[0].text, /TextField/);
  assert.match((await run('get_guide')).content[0].text, /Rules for coding agents/);
  assert.match((await run('get_custom_styles')).content[0].text, /--fd-radius-lg/);
  assert.match((await run('get_tokens')).content[0].text, /accent/);
  assert.equal((await run('get_component', { name: '../../package' })).isError, true);
  assert.match((await run('get_changelog')).content[0].text, /Latest version: \d+\.\d+\.\d+/);
  await client.close();
});

async function connect(t, options) {
  const client = new Client({ name: 'test', version: '1' });
  await client.connect(new StdioClientTransport({ command: process.execPath, args: [at('../bin/fruit-design-mcp.js')], ...options }));
  t.after(() => client.close());
  return async (name, args = {}) => (await client.callTool({ name, arguments: args })).content.map((c) => c.text).join('\n');
}

test('without a network it answers from the bundled snapshot', async (t) => {
  // Any fetch fails, as when offline.
  const offline = `data:text/javascript,globalThis.fetch=()=>Promise.reject(new Error('offline'))`;
  const run = await connect(t, { env: { NODE_OPTIONS: `--import="${offline}"` } });
  assert.match(await run('get_component', { name: 'Button' }), /^# Button/);
  assert.match(await run('get_changelog'), /Latest version: \d+\.\d+\.\d+/);
});

test('uses the docs of the installed version, and takes version', async (t) => {
  const project = mkdtempSync(join(tmpdir(), 'fd-mcp-'));
  const pkg = join(project, 'node_modules/@fruit-labs/design');
  mkdirSync(pkg, { recursive: true });
  writeFileSync(join(pkg, 'package.json'), '{"version":"0.5.2"}');
  const run = await connect(t, { cwd: project, env: { FRUIT_DESIGN_URL: at('../../../apps/web/public/api') } });
  assert.match(await run('get_custom_styles'), /`--radius-md`/); // 0.5.2 names, before the --fd- prefix
  assert.match(await run('get_custom_styles', { version: '0.6.0' }), /--fd-radius-md/);
  assert.match(await run('get_custom_styles', { version: '0.0.1' }), /no docs published for 0\.0\.1/);
  assert.match(await run('get_component', { name: 'Button', version: '../..' }), /version looks like/);
});

test('the Worker limits body size and request rate', async () => {
  const { default: worker } = await import('../../../worker/index.js');
  const post = (body, ip) => worker.fetch(new Request('https://x.test/mcp', { method: 'POST', body, headers: { 'CF-Connecting-IP': ip } }), {});
  assert.equal((await post('x'.repeat(70_000), 'a')).status, 413);
  const ping = '{"jsonrpc":"2.0","id":1,"method":"ping"}';
  const codes = [];
  for (let i = 0; i < 65; i++) codes.push((await post(ping, 'b')).status);
  assert.equal(codes[0], 200);
  assert.equal(codes.at(-1), 429);
  assert.equal((await post(ping, 'c')).status, 200);
});

test('the Worker adds security headers to every response', async () => {
  const { default: worker } = await import('../../../worker/index.js');
  const env = { ASSETS: { fetch: async () => new Response('<html></html>', { status: 404, headers: { 'Content-Type': 'text/html' } }) } };
  for (const [path, method] of [['/missing', 'GET'], ['/mcp', 'GET'], ['/mcp', 'OPTIONS']]) {
    const res = await worker.fetch(new Request(`https://x.test${path}`, { method }), env);
    assert.match(res.headers.get('Content-Security-Policy'), /frame-ancestors 'self'/);
    assert.equal(res.headers.get('X-Content-Type-Options'), 'nosniff');
    assert.match(res.headers.get('Strict-Transport-Security'), /max-age=31536000/);
  }
});
