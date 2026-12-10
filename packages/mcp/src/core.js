// Minimal MCP (JSON-RPC 2.0) for read-only docs tools. `load(path)` returns the parsed JSON the site publishes.
export const VERSION = '0.3.0';
const PROTOCOLS = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05'];
const SITE = 'https://design.fruitlabs.online';

const str = (description) => ({ type: 'string', description });
const version = str('Fruit Design version, e.g. 0.5.2. Default: the installed one if known, else the latest.');
const schema = (properties = {}, required = []) => ({ type: 'object', properties: { ...properties, version }, required });
const readOnly = { readOnlyHint: true };

export const tools = [
  { name: 'list_components', description: 'List Fruit Design components, optionally filtered by group.', inputSchema: schema({ group: str('Group name, e.g. Forms or Agentic') }), annotations: readOnly },
  { name: 'search_components', description: 'Find Fruit Design components by name or purpose.', inputSchema: schema({ query: str('What you need, e.g. "date" or "chat input"') }, ['query']), annotations: readOnly },
  { name: 'get_component', description: 'Guidelines, props, example code and install command for one component.', inputSchema: schema({ name: str('Component name or slug, e.g. DatePicker') }, ['name']), annotations: readOnly },
  { name: 'get_tokens', description: 'Fruit Design colour, type, spacing and radius tokens as JSON.', inputSchema: schema(), annotations: readOnly },
  { name: 'get_custom_styles', description: 'How to change border radius, colours, fonts and shadows with CSS variables.', inputSchema: schema(), annotations: readOnly },
  { name: 'get_changelog', description: 'Latest Fruit Design version and what changed. Compare with the installed version at the start of UI work; get_guide has the update rules.', inputSchema: schema(), annotations: readOnly },
  { name: 'get_guide', description: 'How to install Fruit Design and the rules for using it.', inputSchema: schema(), annotations: readOnly },
];

const line = (c) => `${c.name} (${c.group}): ${c.description}`;
const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');
// Checked before it becomes part of a path.
const SEMVER = /^\d{1,4}\.\d{1,4}\.\d{1,4}(-[0-9a-z.]{1,20})?$/i;

/** Loads from one version's docs, falling back to the latest and saying so. */
async function answer(name, args, load) {
  // The changelog is how an agent learns of newer releases, so it stays on the latest unless asked.
  const wanted = args.version ?? (name === 'get_changelog' ? undefined : load.defaultVersion);
  if (wanted === undefined) return [await call(name, args, load)];
  if (!SEMVER.test(String(wanted))) throw new Error('version looks like 0.5.2');
  let missing = false;
  const text = await call(name, args, async (path) => {
    if (!missing) {
      try { return await load(`v/${wanted}/${path}`); } catch { missing = true; }
    }
    return load(path);
  });
  return missing ? [text, `Note: no docs published for ${wanted}; this is the latest.`] : [text];
}

async function call(name, args, load) {
  if (name === 'get_guide') return (await load('guide.json')).guide;
  if (name === 'get_custom_styles') return (await load('custom-styles.json')).guide;
  if (name === 'get_changelog') {
    const { version, changelog } = await load('version.json');
    return `Latest version: ${version}\n\n${changelog}`;
  }
  if (name === 'get_tokens') return JSON.stringify(await load('tokens.json'));
  const all = await load('components.json');
  if (name === 'list_components') {
    const hits = args.group ? all.filter((c) => norm(c.group) === norm(args.group)) : all;
    return hits.length ? hits.map(line).join('\n') : `No group "${args.group}". Groups: ${[...new Set(all.map((c) => c.group))].join(', ')}`;
  }
  if (name === 'search_components') {
    const words = String(args.query ?? '').toLowerCase().split(/\s+/).filter(Boolean);
    const score = (c) => words.reduce((n, w) => n + (norm(c.name).includes(norm(w)) ? 3 : 0) + (`${c.group} ${c.keywords ?? ''} ${c.description}`.toLowerCase().includes(w) ? 1 : 0), 0);
    const hits = all.map((c) => [score(c), c]).filter(([s]) => s).sort((a, b) => b[0] - a[0]).slice(0, 12);
    return hits.length ? hits.map(([, c]) => line(c)).join('\n') : `Nothing matched "${args.query}". Try list_components.`;
  }
  if (name === 'get_component') {
    // Only slugs from the published list reach `load`, so a caller cannot choose the path.
    const c = all.find((c) => norm(c.name) === norm(args.name) || c.slug === args.name)
      ?? all.find((c) => String(c.keywords ?? '').split(' ').some((k) => k && norm(k) === norm(args.name)));
    if (!c) throw new Error(`No component "${args.name}". Use search_components.`);
    return (await load(`components/${c.slug}.json`)).doc;
  }
}

/** Handle one JSON-RPC message. Returns the response object, or null for notifications. */
export async function handle(msg, load) {
  const { id, method, params = {} } = msg ?? {};
  const ok = (result) => ({ jsonrpc: '2.0', id, result });
  const fail = (code, message) => ({ jsonrpc: '2.0', id: id ?? null, error: { code, message } });
  if (msg?.jsonrpc !== '2.0' || typeof method !== 'string') return fail(-32600, 'Invalid request');
  if (id === undefined) return null;
  switch (method) {
    case 'initialize':
      return ok({
        protocolVersion: PROTOCOLS.includes(params.protocolVersion) ? params.protocolVersion : PROTOCOLS[0],
        capabilities: { tools: {} },
        serverInfo: { name: 'fruit-design', version: VERSION },
        instructions: `Fruit Design UI docs (${SITE}). Call get_guide before writing UI.`,
      });
    case 'ping': return ok({});
    case 'tools/list': return ok({ tools });
    case 'tools/call': {
      const tool = tools.find((t) => t.name === params.name);
      if (!tool) return fail(-32602, `Unknown tool: ${params.name}`);
      try {
        const texts = await answer(tool.name, params.arguments ?? {}, load);
        return ok({ content: texts.map((text) => ({ type: 'text', text })) });
      } catch (e) {
        return ok({ content: [{ type: 'text', text: e.message }], isError: true });
      }
    }
    default: return fail(-32601, `Unknown method: ${method}`);
  }
}
