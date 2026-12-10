# @fruit-labs/design-mcp

Read-only MCP server for [Fruit Design](https://design.fruitlabs.online). It ships with a copy of the docs, so it works offline, and checks the site for newer ones. Every tool takes an optional `version`; by default it is the `@fruit-labs/design` installed in your project.

```json
{ "mcpServers": { "fruit-design": { "command": "npx", "args": ["-y", "@fruit-labs/design-mcp@latest"] } } }
```

Or use the remote server: `https://design.fruitlabs.online/mcp`.

Tools: `get_guide`, `list_components`, `search_components`, `get_component`, `get_tokens`, `get_custom_styles`, `get_changelog`.

## Updates

- **Docs and components:** new releases show up without any change on your side.
- **The server itself:** the remote server updates on deploy. With `@latest`, the local one picks up new versions the next time your agent starts it.
- **The library:** agents report when a newer version exists. They upgrade on their own only if your rules say so (`npx @fruit-labs/design init --auto-update`).

Designed and developed by [Vishwanath](https://github.com/ms-vishwanath), open-source contributor.
