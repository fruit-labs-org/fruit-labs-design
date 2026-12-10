import type { Metadata } from 'next';
import { PageHead } from '@/components/PageHead';
import { Code } from '@/components/Code';

export const metadata: Metadata = { title: 'React theming with CSS variables and dark mode', description: 'Theme Fruit Design with CSS variables: light and dark mode, accent colour, radius and fonts.' };

export default function Theming() {
  return (
    <>
      <PageHead crumb="Docs" color="grape" title="Theming" lead={<>Every colour has a light and a dark value, held in CSS variables.</>} />
      <h2>Light and dark</h2>
      <p>Set <code>data-theme</code> on <code>html</code>. Without it, the tokens follow the operating system.</p>
      <Code>{`<html data-theme="dark">`}</Code>
      <h2>Your accent colour</h2>
      <p>Override the accent tokens. Check that <code>--fd-accent-ink</code> has 4.5:1 contrast on <code>--fd-surface</code>.</p>
      <Code>{`:root {
  --fd-accent: #7A4DFF;
  --fd-accent-ink: #6236E0;
  --fd-accent-tint: rgba(122, 77, 255, 0.12);
}`}</Code>
      <p>For border radius, fonts and more, see <a href="/docs/custom-styles/">Custom styles</a>.</p>
      <h2>Remember the choice, without a flash</h2>
      <p><code>ThemeProvider</code> stores the choice in <code>localStorage</code> under <code>fd-theme</code> (change it with <code>storageKey</code>; <code>null</code> stores nothing). <code>useTheme()</code> returns the current theme and a setter. With server rendering, put <code>themeScript</code> in <code>head</code> so the first paint already has the right theme.</p>
      <Code>{`// app/layout.tsx (Next.js App Router)
import { ThemeProvider } from '@fruit-labs/design';
import { themeScript } from '@fruit-labs/design/theme-script'; // a server component can import this
import '@fruit-labs/design/tokens.css';
import '@fruit-labs/design/styles.css';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}`}</Code>
      <p>Leave <code>theme</code> unset if people choose it in your app: a <code>theme</code> prop always wins. A custom key also needs <code>themeScript.replace('fd-theme', 'your-key')</code>.</p>
      <h2>Tailwind CSS</h2>
      <p>See <a href="/docs/tailwind/">Tailwind CSS and shadcn/ui</a>.</p>
    </>
  );
}
