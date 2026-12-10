import type { Metadata } from 'next';
import { PageHead } from '@/components/PageHead';
import { Code } from '@/components/Code';

export const metadata: Metadata = { title: 'Testing apps built with Fruit Design', description: 'Query Fruit Design components by role, pass data-testid, and test overlays rendered in portals.' };

export default function Testing() {
  return (
    <>
      <PageHead crumb="Docs" color="grape" title="Testing" lead={<>Query by role and name, as a person would.</>} />
      <h2>Find things</h2>
      <p>Components use native elements and ARIA roles, so Testing Library and Playwright role queries work. <code>data-testid</code> and other attributes are forwarded to the component&apos;s main element.</p>
      <Code>{`render(<Button data-testid="save">Save</Button>);
screen.getByRole('button', { name: 'Save' });
screen.getByTestId('save');`}</Code>
      <h2>Overlays are in portals</h2>
      <p>Dialogs, menus, list boxes and tooltips render at the end of <code>body</code>, not inside the container <code>render</code> returns. Use <code>screen</code>:</p>
      <Code>{`const user = userEvent.setup();
await user.click(screen.getByRole('combobox', { name: 'Plan' }));
await user.click(await screen.findByRole('option', { name: 'Pro' }));`}</Code>
      <p>They appear after an effect, so use <code>findBy…</code>. To keep everything inside the container, for example for snapshots:</p>
      <Code>{`render(
  <PortalProvider container={false}>
    <MyScreen />
  </PortalProvider>,
);`}</Code>
      <h2>jsdom limits</h2>
      <p>jsdom has no layout: popup position, column resize and virtualized tables need a browser test. <code>ThemeProvider</code> calls <code>window.matchMedia</code>, which you may need to stub.</p>
    </>
  );
}
