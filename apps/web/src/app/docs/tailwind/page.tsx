import type { Metadata } from 'next';
import { PageHead } from '@/components/PageHead';
import { Code } from '@/components/Code';

export const metadata: Metadata = { title: 'Tailwind CSS and shadcn/ui', description: 'Use Fruit Design beside Tailwind CSS v4 and shadcn/ui: layer order, tokens and registry install.' };

export default function Tailwind() {
  return (
    <>
      <PageHead crumb="Docs" color="grape" title="Tailwind CSS and shadcn/ui" lead={<>They work together: the library stays in its own layer and its variables have their own prefix.</>} />
      <h2>Layer order</h2>
      <p>Declare it once, at the top of your global CSS. Tailwind&apos;s reset then stays below the components, and your utility classes win over them.</p>
      <Code>{`@layer theme, base, fruit, components, utilities;
@import "tailwindcss";
@import "@fruit-labs/design/tokens.css";
@import "@fruit-labs/design/styles.css";`}</Code>
      <Code>{`<Button className="rounded-none">Square</Button>`}</Code>
      <h2>Use the tokens as Tailwind colours</h2>
      <Code>{`@theme inline {
  --color-fd-surface: var(--fd-surface);
  --color-fd-label: var(--fd-label);
  --color-fd-accent: var(--fd-accent);
}
/* then: bg-fd-surface text-fd-label border-fd-accent */
@custom-variant dark (&:where([data-theme=dark], [data-theme=dark] *));`}</Code>
      <h2>With shadcn/ui</h2>
      <p>Nothing clashes: shadcn uses <code>--radius</code>, <code>--accent</code> and so on, this library <code>--fd-*</code>. To copy a component&apos;s source into your app:</p>
      <Code>{`npx shadcn@latest add https://design.fruitlabs.online/r/button.json`}</Code>
      <p>That adds <code>components/fruit/</code>: the shared <code>fruit-base</code> files once, then the component and its CSS. The copied files import their CSS themselves, which the Next.js App Router and Vite allow; the Next.js Pages Router does not, so use the npm package there.</p>
    </>
  );
}
