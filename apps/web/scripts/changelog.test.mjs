import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { changelog } from './changelog.mjs';

test('reads versions, dates and plain text changes', () => {
  const data = changelog('# Changelog\n\nIntro.\n\n## Unreleased\n\nNot out.\n\n- A `x` fix.\n\n## Website 2026-02-01\n\n- Page.\n\n## 0.2.0 (2026-01-02)\n\n### Library (pkg 0.2.0)\n\n- **Breaking:** see [docs](/d).\n\n1. Step.\n\n## 0.1.0\n\n- First.\n');
  assert.deepEqual(data, { product: 'Fruit Design', version: '0.2.0', updated: '2026-02-01', entries: [
    { version: 'Unreleased', date: null, changes: ['A x fix.'] },
    { version: 'Website', date: '2026-02-01', changes: ['Page.'] },
    { version: '0.2.0', date: '2026-01-02', changes: ['Library: Breaking: see docs.', 'Library: Step.'] },
    { version: '0.1.0', date: null, changes: ['First.'] },
  ] });
});

test('the real changelog matches the published version', () => {
  const root = new URL('../../../', import.meta.url);
  const data = changelog(readFileSync(new URL('CHANGELOG.md', root), 'utf8'));
  assert.equal(data.version, JSON.parse(readFileSync(new URL('packages/react/package.json', root), 'utf8')).version);
  for (const e of data.entries) assert.ok(e.version && e.changes.length, e.version);
});
