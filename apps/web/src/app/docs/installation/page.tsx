import type { Metadata } from 'next';
import { PageHead } from '@/components/PageHead';
import { Code } from '@/components/Code';
import { SITE } from '@/lib/site';

export const metadata: Metadata = { title: 'Installation', description: "Install Fruit Design in React with npm, the init command or the shadcn CLI, or use its CSS and tokens in other web stacks." };

const css = `import '@fruit-labs/design/tokens.css';
import '@fruit-labs/design/styles.css';`;

export default function Installation() {
  return (
    <>
      <PageHead crumb="Docs" color="grape" title="Installation" lead={<>Pick your stack. React gets the components; everything else gets the tokens and CSS classes.</>} />

      <h2>One command</h2>
      <p>Installs the package, imports the styles, and adds agent rules and the MCP server. Add <code>--dry-run</code> to preview.</p>
      <Code>npx @fruit-labs/design init</Code>
      <h2>Install the package</h2>
      <Code>npm install @fruit-labs/design</Code>

      <h2>Next.js (App Router)</h2>
      <p>Import the CSS once in <code>app/layout.tsx</code>. The components are already marked as client components.</p>
      <Code>{`${css}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}`}</Code>

      <h2>Vite, Remix, React Router</h2>
      <Code>{`${css}
import { ThemeProvider, Button, Toaster, toast } from '@fruit-labs/design';

export default function App() {
  return (
    <ThemeProvider theme="system">
      <Button icon="plus" onClick={() => toast({ title: 'Project created' })}>New project</Button>
      <Toaster />
    </ThemeProvider>
  );
}`}</Code>

      <h2>Astro</h2>
      <Code>{`---
import '@fruit-labs/design/tokens.css';
import '@fruit-labs/design/styles.css';
import { DatePicker } from '@fruit-labs/design';
---
<DatePicker client:load label="Start date" />`}</Code>

      <h2>Copy the source (shadcn CLI)</h2>
      <p>The files land in <code>components/fruit/</code> in your project, so you can change them.</p>
      <Code>{`# everything
npx shadcn@latest add ${SITE}/r/all.json

# one component and what it needs
npx shadcn@latest add ${SITE}/r/button.json`}</Code>

      <h2>Vue, Svelte, Angular</h2>
      <p>Import the CSS and write the markup with the classes. Behaviour such as menus and focus trapping is yours to add.</p>
      <Code>{`${css}`}</Code>
      <Code>{`<button class="fd-btn fd-btn--filled">Continue</button>
<button class="fd-btn fd-btn--gray fd-btn--sm">Cancel</button>
<span class="fd-badge fd-badge--success"><span class="fd-badge-dot"></span>Active</span>
<div class="fd-input"><input placeholder="Search"></div>`}</Code>

      <h2>Plain HTML, Django, Rails, Laravel, PHP</h2>
      <Code>{`<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fruit-labs/design/dist/tokens.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fruit-labs/design/dist/fruit.css">

<button class="fd-btn fd-btn--filled">Continue</button>`}</Code>

      <h2>React from a script tag</h2>
      <Code>{`<script src="https://cdn.jsdelivr.net/npm/react@18.3.1/umd/react.production.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/react-dom@18.3.1/umd/react-dom.production.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/@fruit-labs/design/dist/fruit-design.umd.js"></script>
<div id="app"></div>
<script>
  const h = React.createElement, { Button } = window.FruitDesign;
  ReactDOM.createRoot(document.getElementById('app')).render(h(Button, null, 'Hello'));
</script>`}</Code>

      <h2>Font</h2>
      <p>Fruit Design uses DM Sans and falls back to the system font.</p>
      <Code>{`<link href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400..800&display=swap" rel="stylesheet">`}</Code>
    </>
  );
}
