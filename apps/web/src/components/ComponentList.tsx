'use client';
import { useState } from 'react';
import Link from 'next/link';
import { SearchField } from '@fruit-labs/design';
import { inline } from '@/lib/inline';
import { berryOf, groups } from '@/lib/site';

export function ComponentList() {
  const [q, setQ] = useState('');
  const match = (s: string) => s.toLowerCase().includes(q.trim().toLowerCase());
  const shown = groups
    .map((g) => ({ ...g, items: g.items.filter((c) => match(`${c.name} ${c.keywords ?? ''} ${c.description} ${g.group}`)) }));
  const total = shown.reduce((n, g) => n + g.items.length, 0);
  return (
    <>
      <div className="finder">
        <SearchField aria-label="Filter components" placeholder="Filter components" value={q} onChange={(e) => setQ(e.target.value)} onClear={() => setQ("")} />
        <span role="status">{q ? `${total} found` : ''}</span>
      </div>
      {total === 0 && <p>Nothing matches “{q}”. Try a shorter word.</p>}
      {shown.map((g) => (
        <section key={g.group} id={g.group.toLowerCase()} hidden={!g.items.length}>
          <h2><i className={`dot-${berryOf(g.group)} sdot`} />{g.group}</h2>
          <div className="cards">
            {g.items.map((c) => (
              <Link className={`card tip-${berryOf(g.group)}`} key={c.slug} href={`/components/${c.slug}/`}>
                <strong>{c.name}</strong>
                <p>{inline(c.description)}</p>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </>
  );
}
