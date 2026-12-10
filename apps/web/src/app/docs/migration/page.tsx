import type { Metadata } from 'next';
import { PageHead } from '@/components/PageHead';
import { Code } from '@/components/Code';

export const metadata: Metadata = { title: 'Migrate from 0.5 to 0.6', description: 'Breaking changes in Fruit Design 0.6 and how to update.' };

export default function Migration() {
  return (
    <>
      <PageHead crumb="Docs" color="grape" title="Migrate from 0.5 to 0.6" lead={<>Three changes can affect your app: variable names, CSS layers and overlays in portals.</>} />
      <h2>1. CSS variables start with --fd-</h2>
      <p>Every variable was renamed, so none clash with Tailwind or shadcn/ui. <code>--accent</code> is now <code>--fd-accent</code>, <code>--radius-md</code> is <code>--fd-radius-md</code>, <code>--font-sans</code> is <code>--fd-font-sans</code>, and so on for all of them. Rename them in your CSS:</p>
      <Code>{`# macOS; on Linux drop the ''
grep -rlE 'var\\(--|^\\s*--' src --include='*.css' --include='*.tsx' | xargs sed -i '' -E \\
  's/--(accent|bg|surface|label|separator|fill|glass|success|warning|danger|radius|shadow|font|space)([-a-z0-9]*)/--fd-\\1\\2/g'`}</Code>
      <p>Check the diff: the pattern also matches variables of your own with those names. Review it before you commit. To move later, import <code>tokens-legacy.css</code>, which makes the old names readable (<code>var(--accent)</code> works; setting <code>--accent</code> does not restyle anything). It is removed in 0.7.</p>
      <Code>{`import '@fruit-labs/design/tokens.css';
import '@fruit-labs/design/tokens-legacy.css'; // temporary
import '@fruit-labs/design/styles.css';`}</Code>
      <h2>2. The CSS is in layers</h2>
      <p>Component CSS is in <code>@layer fruit</code> and variables in <code>@layer fruit.tokens</code>. Any unlayered CSS of yours now wins over the library, including resets such as <code>a {'{'} color: inherit {'}'}</code> or <code>* {'{'} padding: 0 {'}'}</code>. Move resets into a layer declared before <code>fruit</code>:</p>
      <Code>{`@layer reset, fruit;
@layer reset { a { color: inherit } }`}</Code>
      <h2>3. Overlays render in portals</h2>
      <p>Modals, drawers, menus, popovers, tooltips, list boxes, date pickers and toasts now render at the end of <code>body</code>. CSS or tests that looked for them inside their parent need updating. <code>{'<PortalProvider container={false}>'}</code> renders them in place, as before.</p>
      <h2>Smaller changes</h2>
      <ul>
        <li>Prop types are stricter and accurate. <code>aria-*</code>, <code>data-*</code>, <code>ref</code> and native attributes are accepted and forwarded.</li>
        <li>With a <code>locale</code>, calendars start the week as that locale does (Sunday in <code>en-US</code>).</li>
        <li><code>ThemeProvider</code> without a <code>theme</code> prop now remembers the choice.</li>
        <li>Clearing a <code>Select</code> calls <code>onChange(&apos;&apos;)</code>.</li>
        <li><code>init</code> installs an exact version and no longer tells agents to upgrade on their own.</li>
      </ul>
      <p>All changes are in the <a href="/changelog/">changelog</a>.</p>
    </>
  );
}
