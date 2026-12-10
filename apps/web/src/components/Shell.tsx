'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { CommandPalette, IconButton, Toaster, useHotkey } from '@fruit-labs/design';
import pkg from '../../../../packages/react/package.json';
import { Logo } from '@/components/Logo';
import { Toc } from '@/components/Toc';
import { berryOf, components, docs, groups, REPO } from '@/lib/site';

const { version } = pkg;

export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const home = path === '/';
  // Full width, without the docs sidebar and table of contents.
  const wide = home || path === '/theme-builder/';
  useHotkey('k', () => setSearch(true));
  useEffect(() => { setMenu(false); setSearch(false); }, [path]);

  useEffect(() => {
    const side = document.querySelector('.side');
    const here = side?.querySelector<HTMLElement>('[aria-current]');
    if (side && here && here.offsetTop > side.clientHeight - 80) side.scrollTop = here.offsetTop - side.clientHeight / 2;
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setMenu(false);
    addEventListener('keydown', esc);
    return () => removeEventListener('keydown', esc);
  }, [path, menu]);

  const toggleTheme = () => {
    const root = document.documentElement;
    const dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    root.dataset.theme = dark ? 'light' : 'dark';
    localStorage.setItem('fd-theme', root.dataset.theme);
  };
  const go = (href: string) => () => { setSearch(false); router.push(href); };
  const commands = [
    { label: 'Docs', items: docs.map((d) => ({ label: d.title, onSelect: go(d.href) })) },
    { label: 'Components', items: components.map((c) => ({ label: c.name, keywords: c.keywords, onSelect: go(`/components/${c.slug}/`) })) },
  ];
  const link = (href: string, label: string) => (
    <Link key={href} href={href} aria-current={path === href ? 'page' : undefined}>{label}</Link>
  );

  return (
    <div className={path === '/theme-builder/' ? 'home studio' : wide ? 'home' : undefined}>
      <a className="skip" href="#main">Skip to content</a>
      <header className="top">
        <span className="menu-btn">
          <IconButton icon={menu ? 'xmark' : 'menu'} label={menu ? 'Close menu' : 'Menu'} onClick={() => setMenu(!menu)} />
        </span>
        <Link className="brand" href="/"><Logo height={30} /></Link>
        <Link className="top-link" href="/docs/installation/" aria-current={path.startsWith('/docs/') ? 'true' : undefined}>Docs</Link>
        <Link className="top-link" href="/components/" aria-current={path.startsWith('/components/') ? 'true' : undefined}>Components</Link>
        <Link className="top-link" href="/templates/" aria-current={path.startsWith('/templates/') ? 'true' : undefined}>Templates</Link>
        <Link className="top-link" href="/theme-builder/" aria-current={path === '/theme-builder/' ? 'true' : undefined}>Theme builder</Link>
        <a className="top-link" href={REPO}>GitHub</a>
        <IconButton icon="search" label="Search (⌘K)" onClick={() => setSearch(true)} />
        <IconButton icon="moon" label="Switch light or dark" onClick={toggleTheme} />
      </header>
      <div className={wide ? undefined : 'layout'}>
        <nav className={`side${menu ? ' open' : ''}`} aria-label="Documentation" hidden={wide && !menu}>
          <p className="side-title">Guides</p>
          {docs.map((d) => link(d.href, d.title))}
          <p className="side-title">Components</p>
          {link('/components/', 'All components')}
          {groups.map((g) => {
            const current = g.items.some((c) => path === `/components/${c.slug}/`);
            return (
              <details key={`${g.group}${current}`} open={current}>
                <summary><i className={`sdot dot-${berryOf(g.group)}`} />{g.group}<span>{g.items.length}</span></summary>
                {g.items.map((c) => link(`/components/${c.slug}/`, c.name))}
              </details>
            );
          })}
        </nav>
        <main id="main" tabIndex={-1}>{children}</main>
        {!wide && <Toc />}
      </div>
      <footer className="foot">
        <div>
          <Logo height={28} />
          <p>Designed and developed by <a href="https://github.com/ms-vishwanath">Vishwanath</a>, open-source contributor.</p>
          <p>v{version} · MIT licensed code. © Fruit Labs.</p>
        </div>
        <nav aria-label="Footer">
          <Link href="/docs/installation/">Docs</Link>
          <Link href="/components/">Components</Link>
          <Link href="/docs/mcp/">MCP</Link>
          <Link href="/changelog/">Changelog</Link>
          <a href="/llms.txt">llms.txt</a>
          <a href={REPO}>GitHub</a>
          <Link href="/trademark/">Name and logo policy</Link>
        </nav>
      </footer>
      <CommandPalette open={search} onClose={() => setSearch(false)} groups={commands} placeholder="Search docs and components" />
      <Toaster />
    </div>
  );
}
