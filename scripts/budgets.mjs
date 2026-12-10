// Fails when the published files grow past their budgets. Run after `pnpm build`.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const lib = fileURLToPath(new URL('../packages/react/', import.meta.url));
const esbuild = createRequire(`${lib}package.json`)('esbuild');
const bundled = async (code) => (await esbuild.build({
  stdin: { contents: code, resolveDir: lib }, bundle: true, minify: true, format: 'esm', write: false,
  external: ['react', 'react-dom'], define: { 'process.env.NODE_ENV': '"production"' }, logLevel: 'error',
})).outputFiles[0].contents;

const KB = 1024;
const checks = [
  ['Full JS', await bundled("export * from './dist/index.js'"), 45],
  ['CSS (styles)', readFileSync(`${lib}dist/fruit.css`), 15],
  ['Button only', await bundled("export { Button } from './dist/index.js'"), 4],
];
let over = 0;
for (const [name, bytes, limit] of checks) {
  const size = gzipSync(bytes).length / KB;
  if (size > limit) over++;
  console.log(`${size > limit ? '✘' : '✓'} ${name}: ${size.toFixed(1)} KB gzipped (limit ${limit})`);
}
process.exit(over ? 1 : 0);
