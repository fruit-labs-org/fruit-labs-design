'use client';
import * as React from 'react';
import type { AvatarGroupProps, AvatarProps, BadgeProps, CardProps, CountBadgeProps, DividerProps, GlassPanelProps, KbdProps, ListProps, ListRowProps, StatTileProps } from './types';
import { Icon, ic } from './icons';
import { attrs, cx, rest } from './utils';

// Element creation is left loose; the public prop types live in types.ts.
const h: any = React.createElement;

/* ---------- Display ---------- */
const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(function Badge(props, ref) {
  var tone = props.tone || 'neutral';
  return h('span', attrs(props, { ref: ref, className: cx('fd-badge', tone !== 'neutral' && 'fd-badge--' + tone, props.className) }), props.dot && h('span', { className: 'fd-badge-dot' }), props.children);
});
const CountBadge = React.forwardRef<HTMLSpanElement, CountBadgeProps>(function CountBadge(props, ref) { return h('span', attrs(props, { ref: ref, className: cx('fd-badge fd-badge--count', props.className), 'aria-label': props.label }), props.count > (props.max || 99) ? (props.max || 99) + '+' : props.count); });
var FRUITS = ['grape', 'tangerine', 'kiwi', 'plum', 'blueberry', 'cherry', 'lime'];
function initials(n) { return (n || '?').split(/\s+/).map(function (p) { return p[0]; }).slice(0, 2).join('').toUpperCase(); }
const Avatar = React.forwardRef<HTMLSpanElement, AvatarProps>(function Avatar(props, ref) {
  var size = props.size || 40, name = props.name || '';
  var color = props.color || 'var(--fd-tile-' + FRUITS[((name.charCodeAt(0) || 0) + (name.charCodeAt(1) || 0)) % FRUITS.length] + ')';
  return h('span', attrs(props, { ref: ref, className: cx('fd-avatar', props.className), style: { '--s': size + 'px', background: color }, role: 'img', 'aria-label': name }, ['name']), props.src ? h('img', { src: props.src, alt: '' }) : initials(name));
});
const AvatarGroup = React.forwardRef<HTMLDivElement, AvatarGroupProps>(function AvatarGroup(props, ref) {
  var list = props.people || [], max = props.max || 4;
  return h('div', attrs(props, { ref: ref, className: cx('fd-avatar-group', props.className) }),
    list.slice(0, max).map(function (p: any, i) { return h(Avatar, { key: i, name: p.name || p, src: p.src, size: props.size || 36 }); }),
    list.length > max && h('span', { className: 'fd-avatar', style: { '--s': (props.size || 36) + 'px', background: 'var(--fd-fill-2)', color: 'var(--fd-label)' } }, '+' + (list.length - max)));
});
const Kbd = React.forwardRef<HTMLElement, KbdProps>(function Kbd(props, ref) { return h('kbd', attrs(props, { ref: ref, className: cx('fd-kbd', props.className) }), props.children); });
const Divider = React.forwardRef<HTMLHRElement, DividerProps>(function Divider(props, ref) { return h('hr', attrs(props, { ref: ref, className: cx('fd-divider', props.className) })); });
const Card = React.forwardRef<HTMLElement, CardProps>(function Card(props, ref) {
  var o = rest(props, ['variant', 'title', 'subtitle', 'actions', 'className', 'as']);
  o.className = cx('fd-card', props.variant && 'fd-card--' + props.variant, props.className);
  o.ref = ref;
  return h(props.as || 'section', o,
    (props.title || props.actions) && h('header', { className: 'fd-card-header' }, h('div', { style: { flex: 1, minWidth: 0 } }, props.title && h('h3', { className: 'fd-card-title' }, props.title), props.subtitle && h('p', { className: 'fd-card-sub' }, props.subtitle)), props.actions),
    props.children);
});
const GlassPanel = React.forwardRef<HTMLElement, GlassPanelProps>(function GlassPanel(props, ref) {
  var o = rest(props, ['strong', 'className', 'as']);
  o.className = cx('fd-glass', props.strong && 'fd-glass--strong', props.className);
  o.ref = ref;
  return h(props.as || 'div', o, props.children);
});
const List = React.forwardRef<HTMLDivElement, ListProps>(function List(props, ref) {
  return h('div', attrs(props, { ref: ref, className: cx('fd-list', props.className) }),
    props.header && h('div', { className: 'fd-list-head' }, props.header),
    h('div', { className: 'fd-list-body', role: 'list' }, props.children),
    props.footer && h('div', { className: 'fd-list-foot' }, props.footer));
});
const ListRow = React.forwardRef<HTMLElement, ListRowProps>(function ListRow(props, ref) {
  var Tag = props.href ? 'a' : props.onClick ? 'button' : 'div';
  var o = attrs(props, { ref: ref, className: cx('fd-row', props.className), href: props.href, onClick: props.onClick }, ['title', 'onClick']);
  if (Tag === 'button') (o as any).type = 'button';
  return h('div', { role: 'listitem', className: 'fd-row-item' }, h(Tag, o,
    props.icon && h('span', { className: 'fd-row-tile', style: { background: props.iconColor || 'var(--fd-tile-blueberry)' } }, ic(props.icon, 18)),
    h('span', { className: 'fd-row-main' },
      h('span', { className: 'fd-row-text' }, h('span', { className: 'fd-row-title' }, props.title), props.subtitle && h('span', { className: 'fd-row-sub' }, props.subtitle)),
      props.value !== undefined && h('span', { className: 'fd-row-value' }, props.value),
      props.trailing,
      (props.chevron || ((props.href || props.onClick) && props.chevron !== false)) && h(Icon, { name: 'chevronRight', size: 16, strokeWidth: 2.4, style: { color: 'var(--fd-label-3)' } }))));
});
const StatTile = React.forwardRef<HTMLDivElement, StatTileProps>(function StatTile(props, ref) {
  var up = props.trend !== 'down';
  return h('div', attrs(props, { ref: ref, className: cx('fd-stat', props.className) }),
    h('span', { className: 'fd-stat-label' }, props.label),
    h('div', { className: 'fd-stat-row' }, h('span', { className: 'fd-stat-value' }, props.value),
      props.delta && h(Badge, { tone: props.good === false ? 'danger' : props.good === true ? 'success' : up ? 'success' : 'danger' }, (up ? '▲ ' : '▼ ') + props.delta)),
    props.footnote && h('span', { className: 'fd-stat-foot' }, props.footnote));
});

export { Avatar, AvatarGroup, Badge, Card, CountBadge, Divider, FRUITS, GlassPanel, Kbd, List, ListRow, StatTile, initials };
