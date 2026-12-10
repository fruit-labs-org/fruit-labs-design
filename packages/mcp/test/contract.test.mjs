// What get_component says a component takes is what the published types say.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { handle } from '../src/core.js';

const at = (p) => fileURLToPath(new URL(p, import.meta.url));
const dts = at('../../react/dist/types/types.d.ts');
const load = async (path) => JSON.parse(readFileSync(at(`../data/${path}`), 'utf8'));
const own = { Combobox: 'AutocompleteProps' };

test('get_component lists exactly the props in the built .d.ts', async () => {
  const program = ts.createProgram([dts], { strict: false, skipLibCheck: true, jsx: ts.JsxEmit.ReactJSX, moduleResolution: ts.ModuleResolutionKind.Node10 });
  const checker = program.getTypeChecker();
  const exported = new Map(checker.getExportsOfModule(checker.getSymbolAtLocation(program.getSourceFile(dts))).map((s) => [s.name, s]));
  // Members declared by this library, not the native attributes every component also takes.
  const declared = (type) => (type.types && type.flags & ts.TypeFlags.Union
    ? type.types.flatMap(declared)
    : checker.getPropertiesOfType(type).filter((p) => p.declarations?.some((d) => d.getSourceFile().fileName.endsWith('dist/types/types.d.ts') && !/^(Native|Svg)Attributes$/.test(d.parent.name?.text))).map((p) => p.name));

  const wrong = [];
  for (const { name, slug } of await load('components.json')) {
    const res = await handle({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'get_component', arguments: { name: slug } } }, load);
    const block = res.result.content[0].text.match(/## Props\n\n```ts\n([\s\S]*?)\n```/)?.[1] ?? '';
    const listed = block.split('\n').filter(Boolean).map((l) => l.match(/^['"]?([\w-]+)['"]?\??:/)[1]).sort();
    const symbol = exported.get(own[name] ?? `${name}Props`);
    const real = symbol ? [...new Set(declared(checker.getDeclaredTypeOfSymbol(symbol)))].sort() : [];
    if (listed.join() !== real.join()) wrong.push(`${name}: missing [${real.filter((p) => !listed.includes(p))}] extra [${listed.filter((p) => !real.includes(p))}]`);
  }
  assert.deepEqual(wrong, []);
});
