// Reads the real prop types and examples, and writes data the pages import.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const web = fileURLToPath(new URL('..', import.meta.url));
const lib = join(web, '../../packages/react/src');
const file = ts.createSourceFile('types.ts', readFileSync(join(lib, 'types.ts'), 'utf8'), ts.ScriptTarget.Latest, true);
const interfaces = new Map(file.statements.filter(ts.isInterfaceDeclaration).map((n) => [n.name.text, n]));
const components = JSON.parse(readFileSync(join(web, 'src/content/components.json'), 'utf8'));

const aliases = new Map(file.statements.filter(ts.isTypeAliasDeclaration).map((n) => [n.name.text, n.type]));
const row = (m) => ({
  name: m.name.getText(),
  type: m.type.getText().replace(/\s+/g, ' '),
  required: !m.questionToken,
  note: (m.getSourceFile().text.slice(m.end).match(/^;?[ \t]*\/\/[ \t]*(.+)/)?.[1] ?? '').trim(),
});
// `type XProps = XBaseProps & ({ ... } | { ... })`: the base members, then each union member with its types joined.
const union = (node) => {
  const [base, branches] = node.types;
  const out = rows(base.typeName.getText());
  const merged = new Map();
  for (const branch of branches.type.types)
    for (const m of branch.members.filter(ts.isPropertySignature)) {
      const r = row(m);
      const seen = merged.get(r.name);
      if (!seen) merged.set(r.name, { ...r, types: new Set([r.type]) });
      else { seen.types.add(r.type); seen.required &&= r.required; }
    }
  return { inherits: out.inherits, props: [...[...merged.values()].map(({ types, ...r }) => ({ ...r, type: [...types].map((t) => (types.size > 1 && t.includes('=>') ? `(${t})` : t)).join(' | ') })), ...out.props] };
};
const rows = (name) => {
  const alias = aliases.get(name);
  if (alias && ts.isIntersectionTypeNode(alias)) return union(alias);
  const node = interfaces.get(name);
  if (!node) return null;
  const inherits = node.heritageClauses?.flatMap((c) => c.types.map((t) => t.getText())) ?? [];
  const own = node.members.filter(ts.isPropertySignature).map(row);
  // Members of a base interface in this file belong to the component too (native attributes are only named).
  for (const base of inherits.filter((b) => interfaces.has(b) && !/^(Native|Svg)Attributes/.test(b))) {
    const from = rows(base);
    own.push(...from.props.filter((p) => !own.some((o) => o.name === p.name)));
    inherits.splice(inherits.indexOf(base), 1, ...from.inherits);
  }
  return { inherits, props: own };
};
const alias = { Combobox: 'AutocompleteProps' };
const props = Object.fromEntries(components.map((c) => [c.name, rows(alias[c.name] ?? `${c.name}Props`)]).filter(([, v]) => v));

const examples = readdirSync(join(web, 'src/examples')).sort().map((f) => {
  const source = readFileSync(join(web, 'src/examples', f), 'utf8');
  const [name, n] = f.split('.');
  return { name, id: `${name}_${n}`, file: f, title: source.match(/\/\/ title: (.+)/)[1], source: source.replace(/^'use client';\n\/\/ title: .+\n/, '') };
});

mkdirSync(join(web, 'src/generated'), { recursive: true });
writeFileSync(join(web, 'src/generated/props.json'), JSON.stringify(props, null, 1));
writeFileSync(join(web, 'src/generated/examples.json'), JSON.stringify(examples.map(({ file, ...e }) => e), null, 1));
writeFileSync(join(web, 'src/generated/Example.tsx'), `'use client';
${examples.map((e) => `import ${e.id} from '@/examples/${e.file}';`).join('\n')}
import { Preview } from '@/components/Preview';

const all = { ${examples.map((e) => e.id).join(', ')} };

export function Example({ id }: { id: string }) {
  const C = all[id as keyof typeof all];
  return <Preview><C /></Preview>;
}
`);
console.log(`props for ${Object.keys(props).length}/${components.length} components, ${examples.length} extra examples`);
