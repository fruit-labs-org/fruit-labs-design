import type { Metadata } from 'next';
import { PageHead } from '@/components/PageHead';
import { Code } from '@/components/Code';

export const metadata: Metadata = { title: 'Next.js App Router', description: 'Use Fruit Design in a Next.js App Router app: styles, server components and dark mode without a flash.' };

export default function NextJs() {
  return (
    <>
      <PageHead crumb="Docs" color="grape" title="Next.js" lead={<>The App Router: styles in the root layout, components anywhere, no theme flash.</>} />
      <h2>Set up</h2>
      <Code>{`npm install @fruit-labs/design
# or: npx @fruit-labs/design init`}</Code>
      <Code>{`// app/layout.tsx
import { ThemeProvider, Toaster } from '@fruit-labs/design';
import { themeScript } from '@fruit-labs/design/theme-script';
import '@fruit-labs/design/tokens.css';
import '@fruit-labs/design/styles.css';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <ThemeProvider>
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}`}</Code>
      <h2>Server and client components</h2>
      <p>The package is marked <code>&apos;use client&apos;</code>. A server component can render its components with plain props such as strings and numbers. Anything with a function, such as <code>onClick</code>, <code>render</code> or state, belongs in a file of your own that starts with <code>&apos;use client&apos;</code>.</p>
      <Code>{`'use client';
import { useState } from 'react';
import { Button, Modal } from '@fruit-labs/design';

export function Invite() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Invite</Button>
      <Modal open={open} onClose={() => setOpen(false)} title="Invite people">…</Modal>
    </>
  );
}`}</Code>
      <h2>Fonts</h2>
      <p>Set <code>--fd-font-sans</code> to your <code>next/font</code> variable:</p>
      <Code>{`:root { --fd-font-sans: var(--font-dm-sans), system-ui, sans-serif; }`}</Code>
    </>
  );
}
