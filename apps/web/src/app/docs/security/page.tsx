import type { Metadata } from 'next';
import { PageHead } from '@/components/PageHead';

export const metadata: Metadata = { title: 'Security', description: 'How to report a vulnerability in Fruit Design, and what the library does and does not do.' };

export default function Security() {
  return (
    <>
      <PageHead crumb="Docs" color="grape" title="Security" lead={<>How to report a problem, and what to expect from the library.</>} />
      <h2>Report a vulnerability</h2>
      <p>Please report it privately through <a href="https://github.com/fruit-labs-org/fruit-labs-design/security/advisories/new">GitHub security advisories</a>, not in a public issue. Include the version, how to reproduce it and what an attacker could do.</p>
      <h2>Supported versions</h2>
      <p>Fixes go into the latest release. Before 1.0 there are no back-ports.</p>
      <h2>What the library does</h2>
      <ul>
        <li>No runtime dependencies besides React. No network requests and no tracking.</li>
        <li>It stores one thing in the browser: the theme choice, if you use <code>ThemeProvider</code>.</li>
        <li>Text you pass is rendered as text. Links you pass are used as given, so check URLs that come from users.</li>
        <li><code>themeScript</code> is a fixed inline script. With a strict Content Security Policy, allow it with a hash or nonce.</li>
      </ul>
      <p>This website sends no cookies. It uses cookie-free Cloudflare Web Analytics.</p>
    </>
  );
}
