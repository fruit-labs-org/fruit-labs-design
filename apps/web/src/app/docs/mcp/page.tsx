import type { Metadata } from 'next';
import { PageHead } from '@/components/PageHead';
import { Code } from '@/components/Code';
import { SITE } from '@/lib/site';

export const metadata: Metadata = { title: 'MCP server for React UI components', description: 'Give Claude Code, Cursor and other coding agents live component docs, props, examples and design tokens.' };

export default function Mcp() {
  return (
    <>
      <PageHead crumb="Docs" color="grape" title="MCP server" lead={<>Your agent can search components and read their props, examples and tokens.</>} />
      <h2>Remote (nothing to install)</h2>
      <Code>{`claude mcp add --transport http fruit-design ${SITE}/mcp`}</Code>
      <p>Cursor and other clients:</p>
      <Code>{`{
  "mcpServers": {
    "fruit-design": { "url": "${SITE}/mcp" }
  }
}`}</Code>
      <h2>Local (runs on your machine)</h2>
      <Code>{`{
  "mcpServers": {
    "fruit-design": { "command": "npx", "args": ["-y", "@fruit-labs/design-mcp@latest"] }
  }
}`}</Code>
      <h2>Tools</h2>
      <div className="tablewrap">
        <table className="doc">
          <tbody>
            <tr><td><code>list_components</code></td><td>All components, optionally by group</td></tr>
            <tr><td><code>search_components</code></td><td>Find a component by what it does</td></tr>
            <tr><td><code>get_component</code></td><td>Guidelines, props, example and install command</td></tr>
            <tr><td><code>get_tokens</code></td><td>Colour, type, spacing and radius tokens</td></tr>
            <tr><td><code>get_custom_styles</code></td><td>How to change border radius, colours, fonts and shadows</td></tr>
            <tr><td><code>get_changelog</code></td><td>Latest version and what changed</td></tr>
            <tr><td><code>get_guide</code></td><td>Install steps and usage rules</td></tr>
          </tbody>
        </table>
      </div>
      <p>Every tool takes an optional <code>version</code>. The local server uses the <code>@fruit-labs/design</code> version installed in your project. Each release is also at <code>/api/v/&lt;version&gt;/</code>.</p>
      <h2>Offline, limits and access</h2>
      <ul>
        <li>The local server ships with a copy of the docs. It uses the network only to look for newer ones, and works without it.</li>
        <li>The remote server takes requests up to 64&nbsp;KB and about 2 a second per IP address.</li>
        <li>It allows any origin (<code>Access-Control-Allow-Origin: *</code>) on purpose: it only reads public docs, uses no cookies and keeps no data, so another site can do nothing with it that it could not do directly.</li>
      </ul>
      <h2>Updates</h2>
      <ul>
        <li>Component docs are read from this site, so new releases appear without any change on your side.</li>
        <li>The remote server updates when the site is deployed. The local one uses <code>@latest</code> and updates when your agent restarts it.</li>
        <li><code>get_changelog</code> tells your agent whether your installed library is behind. It tells you when there is a newer version; it upgrades on its own only if your project rules say so.</li>
      </ul>
    </>
  );
}
