import test from 'node:test';
import assert from 'node:assert/strict';
import * as React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import * as fd from '../dist/index.js';

const h = React.createElement;

test('messages replace built-in text, English stays the default', () => {
  const pager = h(fd.Pagination, { pageCount: 3, defaultPage: 1 });
  assert.match(renderToStaticMarkup(pager), /aria-label="Next page"/);
  const hi = renderToStaticMarkup(h(fd.LocaleProvider, { messages: { 'Next page': 'अगला', 'Page {n}': 'पृष्ठ {n}' } }, pager));
  assert.match(hi, /aria-label="अगला"/);
  assert.match(hi, /aria-label="पृष्ठ 2"/);
});

test('CommandPalette: the empty text and the key hints are translated', () => {
  const palette = h(fd.CommandPalette, { open: true, contained: true, groups: [] });
  const en = renderToStaticMarkup(palette);
  for (const text of ['No results for “”', '↑↓ to navigate', '↵ to select', 'esc to close']) assert.ok(en.includes(text), text);
  const fr = renderToStaticMarkup(h(fd.LocaleProvider, { messages: { 'No results for “{query}”': 'Rien pour « {query} »', '↑↓ to navigate': '↑↓ naviguer', '↵ to select': '↵ choisir', 'esc to close': 'esc fermer' } }, palette));
  for (const text of ['Rien pour «  »', '↑↓ naviguer', '↵ choisir', 'esc fermer']) assert.ok(fr.includes(text), text);
});
