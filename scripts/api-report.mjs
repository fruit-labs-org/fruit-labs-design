// The public API as text: export names and a hash of each declaration file. A change must be committed on purpose.
//   node scripts/api-report.mjs            check against api-report.txt
//   node scripts/api-report.mjs --update   accept the current API
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';

const dist = new URL('../packages/react/dist/', import.meta.url);
const file = new URL('../api-report.txt', import.meta.url);
const names = Object.keys(await import(new URL('index.js', dist))).filter((n) => n !== 'version').sort();
const hashes = readdirSync(new URL('types/', dist)).filter((f) => f.endsWith('.d.ts')).sort()
  .map((f) => `${createHash('sha256').update(readFileSync(new URL(`types/${f}`, dist), 'utf8').replace(/version = ["'][\d.]+["']/, 'version')).digest('hex').slice(0, 16)}  ${f}`);
const report = `# Exports\n${names.join('\n')}\n\n# Declarations (sha256)\n${hashes.join('\n')}\n`;

if (process.argv.includes('--update')) writeFileSync(file, report);
else {
  const old = readFileSync(file, 'utf8');
  if (old !== report) {
    const a = new Set(old.split('\n'));
    const b = new Set(report.split('\n'));
    for (const l of a) if (l && !b.has(l)) console.log(`- ${l}`);
    for (const l of b) if (l && !a.has(l)) console.log(`+ ${l}`);
    console.error('The public API changed. If that is intended: node scripts/api-report.mjs --update, and add a CHANGELOG line.');
    process.exit(1);
  }
  console.log(`API unchanged: ${names.length} exports.`);
}
