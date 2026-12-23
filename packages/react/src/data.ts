'use client';
import * as React from 'react';
import { useLocale, isRtl } from './locale';
import { Spinner } from './actions';
import type { TableProps } from './types';
import { Icon } from './icons';
import { Checkbox } from './selection';
import { attrs, cx, useControlled } from './utils';

// Element creation is left loose; the public prop types live in types.ts.
const h: any = React.createElement;
const useState = React.useState;
const useMemo = React.useMemo;
const useEffect = React.useEffect;
const useRef = React.useRef;

/* ---------- Data ---------- */
// 'left' and 'right' mean start and end, so columns follow the reading direction.
const alignOf = (a?: string) => (a === 'left' ? 'start' : a === 'right' ? 'end' : a);
const OVERSCAN = 8;
// Text sorts as the reader's language does ("a" before "Z", "item 2" before "item 10"); empty values go last.
const blank = (v: any) => v === null || v === undefined || v === '' || (typeof v === 'number' && isNaN(v));
function compare(x: any, y: any, collator: Intl.Collator) {
  if (typeof x === 'string' && typeof y === 'string') return collator.compare(x, y);
  return x > y ? 1 : x < y ? -1 : 0;
}
function TableImpl(props: TableProps, ref: React.Ref<HTMLDivElement>) {
  const { t: tr, locale } = useLocale();
  var cols = props.columns || [], rows: any[] = props.rows || [], key: any = props.rowKey || 'id';
  var idOf = function (r: any) { return typeof key === 'function' ? key(r) : r[key]; };
  var sortS = useControlled(props.sort, props.defaultSort || null, props.onSortChange), sort = sortS[0], setSort = sortS[1];
  var sel = useControlled(props.selected, [], props.onSelectionChange);
  var exp = useControlled(props.expanded, props.defaultExpanded || [], props.onExpandedChange);
  var wid = useControlled(props.columnWidths, props.defaultColumnWidths || {}, props.onColumnWidthsChange), widths = wid[0];
  var sorted = useMemo(function () {
    if (!sort || props.manual) return rows;
    var c = cols.filter(function (x) { return x.key === sort.key; })[0]; var get = (c && c.sortValue) || function (r: any) { return r[sort.key]; };
    var dir = sort.dir === 'desc' ? -1 : 1, collator = new Intl.Collator(locale, { numeric: true, sensitivity: 'base' });
    return rows.slice().sort(function (a, b) { var x = get(a), y = get(b); if (blank(x) || blank(y)) return blank(x) === blank(y) ? 0 : blank(x) ? 1 : -1; return compare(x, y, collator) * dir; });
  }, [rows, sort, props.manual, locale]);
  var picked = useMemo(function () { return new Set(sel[0]); }, [sel[0]]);
  var opened = useMemo(function () { return new Set(exp[0]); }, [exp[0]]);
  // The header checkbox covers the rows given to the table; rows selected on other pages are kept.
  var here = 0; if (props.selectable) for (var n = 0; n < rows.length; n++) if (picked.has(idOf(rows[n]))) here++;
  var allOn = rows.length > 0 && here === rows.length, some = here > 0 && !allOn;
  function toggleAll() {
    var ids = rows.map(idOf), drop = new Set(ids);
    sel[1](allOn ? sel[0].filter(function (x: any) { return !drop.has(x); }) : sel[0].concat(ids.filter(function (x: any) { return !picked.has(x); })));
  }
  function flip(list: any, id: any) { list[1](list[0].indexOf(id) !== -1 ? list[0].filter(function (x: any) { return x !== id; }) : list[0].concat([id])); }

  var virtual = !!props.virtualize, expandable = !!props.renderExpanded && !virtual, rowH = props.rowHeight || 52;
  var maxHeight = props.maxHeight || (virtual || props.stickyHeader ? 400 : undefined);
  var scroller = useRef<HTMLDivElement>(null), body = useRef<HTMLTableSectionElement>(null);
  var topS = useState(0), scrollTop = topS[0], viewS = useState(typeof maxHeight === 'number' ? maxHeight : 400), view = viewS[0];
  var activeS = useState(0), active = Math.min(activeS[0], Math.max(0, sorted.length - 1)), wanted = useRef(-1);
  useEffect(function () { if (virtual && scroller.current && scroller.current.clientHeight) viewS[1](scroller.current.clientHeight); }, [virtual, maxHeight]);
  var first = virtual ? Math.max(0, Math.min(Math.floor(scrollTop / rowH), sorted.length - 1) - OVERSCAN) : 0;
  var last = virtual ? Math.min(sorted.length, first + Math.ceil(view / rowH) + OVERSCAN * 2) : sorted.length;

  var navigate = props.rowNavigation !== undefined ? props.rowNavigation : !!props.onRowClick;
  function focusRow(i: number) {
    var el = body.current && body.current.querySelector<HTMLElement>('tr[data-row="' + i + '"]');
    if (el) { wanted.current = -1; el.focus(); }
  }
  useEffect(function () { if (wanted.current >= 0) focusRow(wanted.current); });
  function onRowKey(e: any, r: any, i: number, id: any) {
    if (e.target !== e.currentTarget) return;
    var to = e.key === 'ArrowDown' ? i + 1 : e.key === 'ArrowUp' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? sorted.length - 1 : null;
    if (to !== null) {
      e.preventDefault();
      to = Math.max(0, Math.min(sorted.length - 1, to));
      wanted.current = to; activeS[1](to);
      if (virtual && scroller.current && (to < first + OVERSCAN || to >= last - OVERSCAN)) { scroller.current.scrollTop = Math.max(0, to * rowH - view / 2); topS[1](scroller.current.scrollTop); }
      focusRow(to);
    } else if (e.key === 'Enter' && props.onRowClick) { e.preventDefault(); props.onRowClick(r); }
    else if (e.key === ' ' && props.selectable) { e.preventDefault(); flip(sel, id); }
  }

  function widthOf(c: any) { return widths[c.key] !== undefined ? widths[c.key] : c.width; }
  function resize(c: any, px: number) { var next = Object.assign({}, widths); next[c.key] = Math.max(60, Math.round(px)); wid[1](next); }
  function grip(c: any) {
    var label = typeof c.header === 'string' ? c.header : c.key;
    return h('span', { className: 'fd-col-resize', role: 'separator', tabIndex: 0, 'aria-orientation': 'vertical', 'aria-label': tr('Resize {name}', { name: label }),
      'aria-valuenow': typeof widthOf(c) === 'number' ? widthOf(c) : 0, 'aria-valuemin': 60, 'aria-valuemax': 1000,
      onKeyDown: function (e: any) {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
        e.preventDefault();
        var th = e.currentTarget.parentElement, dir = isRtl(th) ? -1 : 1;
        resize(c, th.offsetWidth + (e.key === 'ArrowRight' ? 16 : -16) * dir);
      },
      onPointerDown: function (e: any) {
        e.preventDefault();
        var handle = e.currentTarget, th = handle.parentElement, from = e.clientX, start = th.offsetWidth, dir = isRtl(th) ? -1 : 1;
        function move(ev: any) { resize(c, start + (ev.clientX - from) * dir); }
        function up() { handle.removeEventListener('pointermove', move); handle.removeEventListener('pointerup', up); }
        handle.setPointerCapture(e.pointerId);
        handle.addEventListener('pointermove', move); handle.addEventListener('pointerup', up);
      } });
  }

  var span = cols.length + (props.selectable ? 1 : 0) + (expandable ? 1 : 0);
  function row(r: any, i: number) {
    var id = idOf(r), on = picked.has(id), open = expandable && opened.has(id);
    var tr_ = h('tr', { key: id, 'data-row': i, 'aria-selected': props.selectable ? (on ? 'true' : 'false') : undefined, 'aria-rowindex': virtual ? i + 2 : undefined,
      tabIndex: navigate ? (i === active || (virtual && i === first && (active < first || active >= last)) ? 0 : -1) : undefined,
      onKeyDown: navigate ? function (e: any) { onRowKey(e, r, i, id); } : undefined, onFocus: navigate ? function (e: any) { if (e.target === e.currentTarget) activeS[1](i); } : undefined,
      onClick: props.onRowClick ? function () { props.onRowClick(r); } : undefined, style: { cursor: props.onRowClick ? 'pointer' : undefined, height: virtual ? rowH : undefined } },
      expandable && h('td', { className: 'fd-cell-expand', onClick: function (e: any) { e.stopPropagation(); } },
        h('button', { type: 'button', className: 'fd-input-btn', 'aria-expanded': open ? 'true' : 'false', 'aria-label': open ? tr('Collapse row') : tr('Expand row'), onClick: function () { flip(exp, id); } }, h(Icon, { name: open ? 'chevronDown' : 'chevronRight', size: 14, strokeWidth: 2.4 }))),
      props.selectable && h('td', { className: 'fd-cell-check', onClick: function (e: any) { e.stopPropagation(); } }, h(Checkbox, { label: tr('Select row'), checked: on, onChange: function () { flip(sel, id); } })),
      cols.map(function (c: any) { return h('td', { key: c.key, className: c.align === 'right' ? 'fd-num' : undefined, style: { textAlign: alignOf(c.align) } }, c.render ? c.render(r) : r[c.key]); }));
    if (!open) return tr_;
    return h(React.Fragment, { key: id }, tr_, h('tr', { className: 'fd-row-expanded' }, h('td', { colSpan: span }, props.renderExpanded(r))));
  }
  function spacer(name: string, n: number) { return n > 0 && h('tr', { key: name, 'aria-hidden': 'true', className: 'fd-table-spacer' }, h('td', { colSpan: span, style: { height: n * rowH } })); }
  var rowsOut = sorted.length ? [spacer('before', first)].concat(sorted.slice(first, last).map(function (r: any, i: number) { return row(r, first + i); }), [spacer('after', sorted.length - last)])
    : h('tr', null, h('td', { colSpan: span, className: 'fd-table-empty' }, props.loading ? tr('Loading') : props.empty || tr('No results')));

  var fixed = props.resizable && Object.keys(widths).length > 0;
  return h('div', attrs(props, { ref: ref, className: cx('fd-table-wrap', props.loading && 'fd-table-wrap--loading', props.className) }),
    props.toolbar && h('div', { className: 'fd-table-toolbar' }, props.toolbar),
    h('div', { className: 'fd-table-body' },
      h('div', { ref: scroller, className: 'fd-table-scroll', style: maxHeight ? { maxHeight: maxHeight, overflow: 'auto' } : undefined, tabIndex: maxHeight && !navigate ? 0 : undefined,
        onScroll: virtual ? function (e: any) { topS[1](e.currentTarget.scrollTop); } : undefined },
        h('table', { className: cx('fd-table', props.density === 'compact' && 'fd-table--compact', (props.stickyHeader || virtual) && 'fd-table--sticky', props.pinFirstColumn && 'fd-table--pinned', virtual && 'fd-table--virtual'),
          'aria-busy': props.loading ? 'true' : undefined, 'aria-rowcount': virtual ? sorted.length + 1 : undefined },
          props.caption && h('caption', { className: 'fd-sr' }, props.caption),
          h('thead', null, h('tr', null,
            expandable && h('th', { className: 'fd-cell-expand' }, h('span', { className: 'fd-sr' }, tr('Expand row'))),
            props.selectable && h('th', { className: 'fd-cell-check' }, h(Checkbox, { label: tr('Select all rows'), checked: !!allOn, indeterminate: some, onChange: toggleAll })),
            cols.map(function (c: any) {
              var s = sort && sort.key === c.key ? sort.dir : null, w = widthOf(c);
              return h('th', { key: c.key, scope: 'col', style: { width: w, minWidth: fixed || props.resizable ? w : undefined, textAlign: alignOf(c.align) }, 'aria-sort': s ? (s === 'asc' ? 'ascending' : 'descending') : undefined },
                c.sortable ? h('button', { type: 'button', onClick: function () { setSort(s === 'asc' ? { key: c.key, dir: 'desc' } : s === 'desc' ? null : { key: c.key, dir: 'asc' }); } }, c.header, h(Icon, { name: s === 'desc' ? 'chevronDown' : s === 'asc' ? 'chevronUp' : 'updown', size: 12, strokeWidth: 2.4 })) : c.header,
                props.resizable && grip(c));
            }))),
          h('tbody', { ref: body }, rowsOut))),
      props.loading && h('div', { className: 'fd-table-loading' }, h(Spinner, { size: 28 }))),
    props.footer && h('div', { className: 'fd-table-foot' }, props.footer));
}

const Table = React.forwardRef(TableImpl) as <T = any>(props: TableProps<T> & { ref?: React.Ref<HTMLDivElement> }) => React.ReactElement | null;

export { Table };
