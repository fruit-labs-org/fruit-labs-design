import type { Metadata } from 'next';
import { PageHead } from '@/components/PageHead';
import tokens from '../../../../../../packages/tokens/tokens.json';

export const metadata: Metadata = { title: 'Foundations', description: "Fruit Design foundations: colour tokens, typography, spacing, radius and elevation in light and dark." };

type Color = { name: string; value: { light: string; dark: string } | string; usage?: string };

export default function Foundations() {
  const colors = tokens.color.tokens as Color[];
  return (
    <>
      <PageHead crumb="Docs" color="grape" title="Foundations" lead={<>Content first, chrome floats. Round and concentric. Quiet by default. Both themes, always.</>} />
      <h2>Colour</h2>
      <p>Swatches follow the current theme.</p>
      <div className="swatches">
        {colors.map((c) => (
          <div className="swatch" key={c.name}>
            <i style={{ background: `var(--fd-${c.name})` }} />
            <div><code>--fd-{c.name}</code></div>
          </div>
        ))}
      </div>
      <h2>Type</h2>
      <p>DM Sans. Display: 34/41, 28/34, 22/28, 20/25. Text: 17/22, 16/21, 15/20, 13/18, 12/16, 11/13. Desktop body is 15, phone body is 17.</p>
      <h2>Space and shape</h2>
      <p>4pt grid. Radius: 6 checkbox, 10 menu item, 14 field, 22 card, 30 modal, pill for buttons and chips.</p>
      <h2>Accessibility</h2>
      <p>Text has at least 4.5:1 contrast in both themes (<code>--fd-label-3</code> is for non-essential text only). Touch targets are at least 44px. Status never relies on colour alone. Motion respects reduced-motion settings.</p>
      <h2>Voice</h2>
      <p>Plain and short. Buttons are verbs. Toasts are past tense. Errors say how to fix the problem.</p>
    </>
  );
}
