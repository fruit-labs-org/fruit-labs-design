import type { Metadata } from 'next';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PageHead } from '@/components/PageHead';
import { inline } from '@/lib/inline';
import { REPO } from '@/lib/site';
import { heading } from '../../../scripts/changelog.mjs';

export const metadata: Metadata = { title: 'Changelog', description: "Fruit Design releases and what changed in each version." };

const items = (b: string, marker: RegExp) => b.split(new RegExp(`\\n(?=${marker.source})`)).map((l, i) => <li key={i}>{inline(l.replace(marker, ''))}</li>);

export default function Changelog() {
  const blocks = readFileSync(join(process.cwd(), '../../CHANGELOG.md'), 'utf8').trim().split(/\n\n+/);
  return (
    <>
      {blocks.map((b, i) => {
        if (b.startsWith('# ')) return <PageHead key={i} crumb="Releases" color="tangerine" title={b.slice(2)} />;
        if (b.startsWith('## ')) {
          const { version, date } = heading(b.slice(3));
          return <h2 key={i}>{date ? `${version} (${date})` : version}</h2>;
        }
        if (b.startsWith('### ')) return <h3 key={i}>{inline(b.slice(4))}</h3>;
        if (b.startsWith('- ')) return <ul key={i}>{items(b, /- /)}</ul>;
        if (/^\d+\. /.test(b)) return <ol key={i}>{items(b, /\d+\. /)}</ol>;
        return <p key={i}>{inline(b)}</p>;
      })}
      <p>Also as <a href="/changelog.json">changelog.json</a>. Found a bug? <a href={`${REPO}/issues/new?template=bug.md`}>Report it on GitHub</a>.</p>
    </>
  );
}
