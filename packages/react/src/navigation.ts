'use client';
import * as React from 'react';
import { useLocale, isRtl } from './locale';
import type { AppHeaderProps, BreadcrumbsProps, PaginationProps, SidebarProps, StepsProps, TabBarProps, TabsProps } from './types';
import { Badge } from './display';
import { Icon, ic } from './icons';
import { attrs, cx, useControlled, need } from './utils';

// Element creation is left loose; the public prop types live in types.ts.
const h: any = React.createElement;
const Fragment = React.Fragment;
const useId = React.useId || function () { const r = React.useRef('fd' + Math.random().toString(36).slice(2, 8)); return r.current; };

/* ---------- Navigation ---------- */
const Tabs = React.forwardRef<HTMLDivElement, TabsProps>(function Tabs(props, ref) {
  var tabs = (props.tabs || []).map(function (t) { return typeof t === 'string' ? { value: t, label: t } : t; });
  var st = useControlled(props.value, props.defaultValue || (tabs[0] && tabs[0].value), props.onChange);
  var base = useId();
  var active = tabs.filter(function (t) { return t.value === st[0]; })[0];
  function onKey(e) {
    var i = tabs.indexOf(active), next = isRtl(e.currentTarget) ? 'ArrowLeft' : 'ArrowRight';
    if (e.key === next) st[1](tabs[(i + 1) % tabs.length].value);
    else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') st[1](tabs[(i - 1 + tabs.length) % tabs.length].value);
  }
  var list = props.variant === 'pill'
    ? h('div', { className: 'fd-seg', role: 'tablist', onKeyDown: onKey, style: { display: 'inline-flex' } }, tabs.map(function (t) { var on = t.value === st[0]; return h('button', { key: t.value, type: 'button', role: 'tab', id: base + t.value, 'aria-selected': on ? 'true' : 'false', tabIndex: on ? 0 : -1, onClick: function () { st[1](t.value); } }, t.label); }))
    : h('div', { className: 'fd-tabs', role: 'tablist', onKeyDown: onKey }, tabs.map(function (t) { var on = t.value === st[0]; return h('button', { key: t.value, type: 'button', role: 'tab', id: base + t.value, className: 'fd-tab', 'aria-selected': on ? 'true' : 'false', tabIndex: on ? 0 : -1, onClick: function () { st[1](t.value); } }, t.icon && ic(t.icon, 16), t.label, t.count !== undefined && h(Badge, null, t.count)); }));
  return h('div', attrs(props, { ref: ref, className: props.className }), list,
    active && active.content !== undefined && h('div', { role: 'tabpanel', 'aria-labelledby': base + active.value, style: { paddingTop: 16 } }, active.content));
});
const Breadcrumbs = React.forwardRef<HTMLElement, BreadcrumbsProps>(function Breadcrumbs(props, ref) {
  const { t: tr } = useLocale();
  var items = props.items || [];
  return h('nav', attrs(props, { ref: ref, 'aria-label': tr('Breadcrumb'), className: cx('fd-crumbs', props.className) }), items.map(function (it, i) {
    var last = i === items.length - 1;
    return h(Fragment, { key: i }, last ? h('span', { 'aria-current': 'page' }, it.label) : h('a', { href: it.href || '#', onClick: it.onClick }, it.label), !last && h(Icon, { name: 'chevronRight', size: 14, strokeWidth: 2.4 }));
  }));
});
const Steps = React.forwardRef<HTMLOListElement, StepsProps>(function Steps(props, ref) {
  var steps = props.steps || [], cur = props.current || 0;
  return h('ol', attrs(props, { ref: ref, className: cx('fd-steps', props.className) }), steps.map(function (s, i) {
    var state = i < cur ? 'done' : i === cur ? 'current' : 'todo';
    return h(Fragment, { key: i },
      h('li', { className: 'fd-step fd-step--' + state, 'aria-current': state === 'current' ? 'step' : undefined }, h('span', { className: 'fd-step-dot' }, state === 'done' ? h(Icon, { name: 'check', size: 14, strokeWidth: 3 }) : i + 1), s),
      i < steps.length - 1 && h('li', { 'aria-hidden': 'true', className: cx('fd-step-line', i < cur && 'fd-step-line--done') }));
  }));
});
function pageList(page: number, total: number): any[] {
  if (total <= 7) return Array.from({ length: total }, function (_, i) { return i + 1; });
  var out: any[] = [1], s = Math.max(2, page - 1), e = Math.min(total - 1, page + 1);
  if (s > 2) out.push('…'); for (var i = s; i <= e; i++) out.push(i); if (e < total - 1) out.push('…'); out.push(total); return out;
}
const Pagination = React.forwardRef<HTMLElement, PaginationProps>(function Pagination(props, ref) {
  const { t: tr } = useLocale();
  var total = Math.max(1, props.pageCount || 1);
  var st = useControlled(props.page, props.defaultPage || 1, props.onChange);
  return h('nav', attrs(props, { ref: ref, 'aria-label': props.label || tr('Pagination'), className: cx('fd-pagination', props.className) }),
    h('button', { type: 'button', className: 'fd-page', 'aria-label': tr('Previous page'), disabled: st[0] <= 1, onClick: function () { st[1](st[0] - 1); } }, h(Icon, { name: 'chevronLeft', size: 16, strokeWidth: 2.4 })),
    pageList(st[0], total).map(function (p, i) {
      return (p as any) === '…' ? h('span', { key: 'e' + i, className: 'fd-page', 'aria-hidden': 'true', style: { cursor: 'default' } }, '…')
        : h('button', { key: p, type: 'button', className: 'fd-page', 'aria-current': p === st[0] ? 'page' : undefined, 'aria-label': tr('Page {n}', { n: p }), onClick: function () { st[1](p); } }, p);
    }),
    h('button', { type: 'button', className: 'fd-page', 'aria-label': tr('Next page'), disabled: st[0] >= total, onClick: function () { st[1](st[0] + 1); } }, h(Icon, { name: 'chevronRight', size: 16, strokeWidth: 2.4 })));
});
const AppHeader = React.forwardRef<HTMLElement, AppHeaderProps>(function AppHeader(props, ref) {
  const { t: tr } = useLocale();
  return h('header', attrs(props, { ref: ref, className: cx('fd-appbar', props.flat ? 'fd-appbar--flat' : '', 'fd-glass fd-glass--strong', props.className) }),
    h('a', { className: 'fd-appbar-brand', href: props.brandHref || '/' }, props.logo, props.brand),
    props.links && h('nav', { 'aria-label': tr('Main'), className: 'fd-appbar-nav' }, props.links.map(function (l, i) { return h('a', { key: i, href: l.href || '#', className: 'fd-navlink', 'aria-current': l.active ? 'page' : undefined, onClick: l.onClick }, l.label); })),
    h('div', { className: 'fd-appbar-spacer' }), props.children);
});
const Sidebar = React.forwardRef<HTMLElement, SidebarProps>(function Sidebar(props, ref) {
  const { t: tr } = useLocale();
  return h('nav', attrs(props, { ref: ref, 'aria-label': props.label || tr('Sidebar'), className: cx('fd-sidebar', props.glass && 'fd-sidebar--glass', props.className) }),
    props.header && h('div', { className: 'fd-side-head' }, props.header),
    (props.sections || [{ items: props.items || [] }]).map(function (s, si) {
      return h(Fragment, { key: si }, s.title && h('div', { className: 'fd-side-section' }, s.title), s.items.map(function (it, i) {
        return h('a', { key: i, href: it.href || '#', className: 'fd-side-link', 'aria-current': it.active ? 'page' : undefined, onClick: it.onClick },
          it.color ? h('i', { style: { flex: 'none', width: 10, height: 10, borderRadius: 3, background: it.color } }) : it.icon && ic(it.icon, 18), h('span', null, it.label), it.count !== undefined && h('span', { className: 'fd-side-count' }, it.count));
      }));
    }), props.children);
});
const TabBar = React.forwardRef<HTMLElement, TabBarProps>(function TabBar(props, ref) {
  const { t: tr } = useLocale();
  need('TabBar', 'items', props.items);
  var items = props.items || [];
  var st = useControlled(props.value, props.defaultValue || (items[0] && items[0].value), props.onChange);
  return h('nav', attrs(props, { ref: ref, 'aria-label': props.label || tr('Tabs'), className: cx('fd-tabbar fd-glass', props.className) }), items.map(function (it) {
    return h('button', { key: it.value, type: 'button', 'aria-current': st[0] === it.value ? 'page' : undefined, onClick: function () { st[1](it.value); } }, ic(it.icon, 22), it.label);
  }));
});

export { AppHeader, Breadcrumbs, Pagination, Sidebar, Steps, TabBar, Tabs, pageList };
