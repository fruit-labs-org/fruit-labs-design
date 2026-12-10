// A missing required prop must never crash the page: every exported component server-renders with {}.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as React from 'react';
import { renderToString } from 'react-dom/server';
import * as fd from '../dist/index.js';

const components = Object.entries(fd).filter(([name, v]) => /^[A-Z][a-z]/.test(name) && (typeof v === 'function' || v?.$$typeof));

test('development names the missing prop', () => {
  const seen = [], warn = console.warn;
  console.warn = (m) => seen.push(m);
  renderToString(React.createElement(fd.FileItem, {}));
  console.warn = warn;
  assert.match(seen.join('\n'), /FileItem.*`name`/);
});

test('every component renders with no props', () => {
  assert.ok(components.length > 100);
  const warn = console.warn, error = console.error;
  console.warn = console.error = () => {};
  const failures = [];
  for (const [name, C] of components) {
    try { renderToString(React.createElement(C, {})); } catch (e) { failures.push(`${name}: ${e.message}`); }
  }
  console.warn = warn; console.error = error;
  assert.deepEqual(failures, []);
});
