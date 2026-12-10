import type { Metadata } from 'next';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Code } from '@/components/Code';
import Link from 'next/link';
import { Demo } from '@/components/Demo';
import { PageHead } from '@/components/PageHead';
import { ViewTabs } from '@/components/ViewTabs';
import { Example } from '@/generated/Example';
import examples from '@/generated/examples.json';
import allProps from '@/generated/props.json';
import { berryOf, components, REPO, SITE } from '@/lib/site';

type Params = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => components.map((c) => ({ slug: c.slug }));
const find = async ({ params }: Params) => {
  const { slug } = await params;
  return components.find((c) => c.slug === slug)!;
};

export async function generateMetadata(props: Params): Promise<Metadata> {
  const c = await find(props);
  return { title: `React ${c.name} component`, description: `${c.description} Free, open-source Fruit Design component with live example, code and props.` };
}

// Guidelines are a flat bullet list with `code` and **bold**.
const inline = (s: string) =>
  s.split(/(`[^`]+`|\*\*[^*]+\*\*)/).map((p, i) =>
    p.startsWith('`') ? <code key={i}>{p.slice(1, -1)}</code> : p.startsWith('**') ? <strong key={i}>{p.slice(2, -2)}</strong> : p,
  );

export default async function ComponentPage(props: Params) {
  const c = await find(props);
  const source = readFileSync(join(process.cwd(), `src/demos/${c.name}.jsx`), 'utf8').replace(/^'use client';\n/, '');
  const extra = examples.filter((e) => e.name === c.name);
  const api = (allProps as Record<string, { inherits: string[]; props: { name: string; type: string; required: boolean; note: string }[] }>)[c.name];
  return (
    <>
      <PageHead
        color={berryOf(c.group)}
        crumb={<><Link href="/components/">Components</Link> / <Link href={`/components/#${c.group.toLowerCase()}`}>{c.group}</Link></>}
        title={c.name}
        lead={c.description}
      />
      <h2 className="fd-sr" id="example">Example</h2>
      <ViewTabs name={c.name} preview={<Demo name={c.name} height={c.height} />} code={<Code>{source}</Code>} />
      {extra.map((e) => (
        <section key={e.id}>
          <h2>{e.title}</h2>
          <ViewTabs name={e.title} preview={<Example id={e.id} />} code={<Code>{e.source.trim()}</Code>} />
        </section>
      ))}
      <h2>Install</h2>
      <p>From npm:</p>
      <Code>{`npm install @fruit-labs/design\n\nimport { ${c.name} } from '@fruit-labs/design';`}</Code>
      <p>Or copy the TypeScript source into your project:</p>
      <Code>{`npx shadcn@latest add ${SITE}/r/${c.slug}.json`}</Code>
      {c.guidelines && (
        <>
          <h2>Guidelines</h2>
          <ul>{c.guidelines.split(/\n(?=- )/).map((l) => <li key={l}>{inline(l.replace(/^- /, ''))}</li>)}</ul>
        </>
      )}
      {api && (
        <>
          <h2>Props</h2>
          <div className="tablewrap" tabIndex={0} role="region" aria-label="Props">
            <table className="doc">
              <thead>
                <tr><th>Prop</th><th>Type</th><th>Required</th></tr>
              </thead>
              <tbody>
                {api.props.map((p) => (
                  <tr key={p.name}>
                    <td><code>{p.name}</code></td>
                    <td><code>{p.type}</code>{p.note && <div>{p.note}</div>}</td>
                    <td>{p.required ? 'Yes' : 'No'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {api.inherits.length > 0 && <p>Also accepts a <code>ref</code> and the native attributes of the element it renders, such as <code>id</code>, <code>name</code>, <code>aria-*</code> and <code>data-*</code>.</p>}
        </>
      )}
      <p><a href={`${REPO}/blob/main/apps/web/src/demos/${c.name}.jsx`}>Edit this example on GitHub</a></p>
    </>
  );
}
