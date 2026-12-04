'use client';
import * as React from 'react';
import { useLocale } from './locale';
import type { TableProps } from './types';
import { Icon } from './icons';
import { Checkbox } from './selection';
import { cx, useControlled } from './utils';

// Element creation is left loose; the public prop types live in types.ts.
const h: any = React.createElement;
const useState = React.useState;
const useMemo = React.useMemo;

/* ---------- Data ---------- */
// 'left' and 'right' mean start and end, so columns follow the reading direction.
const alignOf = (a?: string) => (a === 'left' ? 'start' : a === 'right' ? 'end' : a);
function Table(props: TableProps) {
  const { t: tr } = useLocale();
  var cols = props.columns || [], rows = props.rows || [], key = props.rowKey || 'id';
  var sortS = useState(props.defaultSort || null), sort = sortS[0], setSort = sortS[1];
  var sel = useControlled(props.selected, [], props.onSelectionChange);
  var sorted = useMemo(function () {
    if (!sort) return rows;
    var c = cols.filter(function (x) { return x.key === sort.key; })[0]; var get = (c && c.sortValue) || function (r) { return r[sort.key]; };
    return rows.slice().sort(function (a, b) { var x = get(a), y = get(b); return (x > y ? 1 : x < y ? -1 : 0) * (sort.dir === 'desc' ? -1 : 1); });
  }, [rows, sort]);
  var allOn = rows.length && sel[0].length === rows.length, some = sel[0].length > 0 && !allOn;
  function toggle(id) { sel[1](sel[0].indexOf(id) !== -1 ? sel[0].filter(function (x) { return x !== id; }) : sel[0].concat([id])); }
  return h('div', { className: cx('fd-table-wrap', props.className), style: props.style },
    props.toolbar && h('div', { className: 'fd-table-toolbar' }, props.toolbar),
    h('div', { className: 'fd-table-scroll' }, h('table', { className: cx('fd-table', props.density === 'compact' && 'fd-table--compact') },
      props.caption && h('caption', { className: 'fd-sr' }, props.caption),
      h('thead', null, h('tr', null,
        props.selectable && h('th', { className: 'fd-cell-check' }, h(Checkbox, { label: tr('Select all rows'), checked: !!allOn, indeterminate: some, onChange: function () { sel[1](allOn ? [] : rows.map(function (r) { return r[key]; })); } })),
        cols.map(function (c) {
          var s = sort && sort.key === c.key ? sort.dir : null;
          return h('th', { key: c.key, scope: 'col', style: { width: c.width, textAlign: alignOf(c.align) }, 'aria-sort': s ? (s === 'asc' ? 'ascending' : 'descending') : undefined },
            c.sortable ? h('button', { type: 'button', onClick: function () { setSort(s === 'asc' ? { key: c.key, dir: 'desc' } : s === 'desc' ? null : { key: c.key, dir: 'asc' }); } }, c.header, h(Icon, { name: s === 'desc' ? 'chevronDown' : s === 'asc' ? 'chevronUp' : 'updown', size: 12, strokeWidth: 2.4 })) : c.header);
        }))),
      h('tbody', null, sorted.length ? sorted.map(function (r) {
        var id = r[key], on = sel[0].indexOf(id) !== -1;
        return h('tr', { key: id, 'aria-selected': props.selectable ? (on ? 'true' : 'false') : undefined, onClick: props.onRowClick ? function () { props.onRowClick(r); } : undefined, style: props.onRowClick ? { cursor: 'pointer' } : null },
          props.selectable && h('td', { className: 'fd-cell-check', onClick: function (e) { e.stopPropagation(); } }, h(Checkbox, { label: tr('Select row'), checked: on, onChange: function () { toggle(id); } })),
          cols.map(function (c) { return h('td', { key: c.key, className: c.align === 'right' ? 'fd-num' : undefined, style: { textAlign: alignOf(c.align) } }, c.render ? c.render(r) : r[c.key]); }));
      }) : h('tr', null, h('td', { colSpan: cols.length + (props.selectable ? 1 : 0), className: 'fd-table-empty' }, props.empty || tr('No results')))))),
    props.footer && h('div', { className: 'fd-table-foot' }, props.footer));
}

export { Table };
