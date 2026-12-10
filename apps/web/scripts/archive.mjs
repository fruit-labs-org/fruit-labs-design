// Keeps this release's docs, served at /api/v/<version>/ after the next one ships. Run after `pnpm build`, before releasing.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const web = fileURLToPath(new URL('..', import.meta.url));
const data = join(web, '../../packages/mcp/data');
const files = readdirSync(data, { recursive: true }).filter((f) => f.endsWith('.json')).sort();
const bundle = Object.fromEntries(files.map((f) => [f, JSON.parse(readFileSync(join(data, f), 'utf8'))]));
const { version } = bundle['version.json'];
writeFileSync(join(web, `api-archive/${version}.json`), JSON.stringify(bundle));
console.log(`archived ${files.length} files as ${version}`);
