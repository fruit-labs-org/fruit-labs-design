// The shadcn items install and bundle: base once, then only the component's own CSS.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const at = (p) => fileURLToPath(new URL(p, import.meta.url));
const item = (name) => JSON.parse(readFileSync(at(`../../../apps/web/public/r/${name}.json`), 'utf8'));
const esbuild = createRequire(at('../../react/package.json'))('esbuild');

test('add button, then date-picker: both bundle, and no file differs between them', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'fd-reg-'));
  const written = new Map();
  for (const name of ['fruit-base', 'button', 'date-picker']) {
    for (const f of item(name).files) {
      assert.ok(!written.has(f.target) || written.get(f.target) === f.content, `${f.target} would be overwritten`);
      written.set(f.target, f.content);
      mkdirSync(dirname(join(dir, f.target)), { recursive: true });
      writeFileSync(join(dir, f.target), f.content);
    }
  }
  writeFileSync(join(dir, 'app.js'), "import { Button } from './components/fruit/actions';\nimport { DatePicker } from './components/fruit/pickers-and-upload';\nconsole.log(Button, DatePicker);\n");
  const out = await esbuild.build({ entryPoints: [join(dir, 'app.js')], bundle: true, write: false, outdir: join(dir, 'out'), external: ['react', 'react-dom'], logLevel: 'silent' });
  const css = out.outputFiles.find((f) => f.path.endsWith('.css')).text;
  assert.match(css, /\.fd-btn/);
  assert.match(css, /\.fd-cal/);
  assert.doesNotMatch(css, /\.fd-carousel|\.fd-rating|\.fd-reasoning/);
  assert.ok(css.length < readFileSync(at('../../react/styles/fruit.css'), 'utf8').length);
});
