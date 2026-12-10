import type { Metadata } from 'next';
import { PageHead } from '@/components/PageHead';

export const metadata: Metadata = { title: 'Accessibility', description: 'What Fruit Design aims for, what is tested and what is not yet.' };

export default function Accessibility() {
  return (
    <>
      <PageHead crumb="Docs" color="grape" title="Accessibility" lead={<>The target is WCAG 2.2 level AA. This page says what is checked and what is not.</>} />
      <h2>What is tested</h2>
      <ul>
        <li>axe runs on every component preview and the main pages, in light and dark, with the WCAG 2.0 and 2.1 A and AA rules. Serious and critical findings fail the build.</li>
        <li>Keyboard behaviour of the overlays, menus, list boxes, table rows, column resize and forms is tested in a real browser engine.</li>
        <li>Overlays trap focus, close with Escape (top one only) and return focus to where it was.</li>
      </ul>
      <h2>Known gaps</h2>
      <ul>
        <li>No manual screen reader audit yet (NVDA, JAWS, VoiceOver, TalkBack).</li>
        <li>No testing on a real phone. Touch behaviour is checked only in desktop browser engines.</li>
        <li>axe cannot check many WCAG criteria, including most of those new in 2.2. Passing it is not conformance.</li>
        <li>Charts give a text summary, not a data table. Add the table yourself when the numbers matter.</li>
        <li>Your colours, labels and content are yours to check.</li>
      </ul>
      <p>Found a problem? <a href="https://github.com/fruit-labs-org/fruit-labs-design/issues">Open an issue</a>.</p>
    </>
  );
}
