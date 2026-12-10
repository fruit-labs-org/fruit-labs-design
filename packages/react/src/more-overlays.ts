'use client';
import * as React from 'react';
import { useLocale } from './locale';
import type { ContextMenuProps, HoverCardProps, MenubarProps } from './types';
import { Menu } from './overlays';
import { attrs, cx, mergeRefs } from './utils';

import { Floating, PortalContext, useDismiss, useStack } from './portal';

// Element creation is left loose; the public prop types live in types.ts.
const h: any = React.createElement;
const useState = React.useState;
const useEffect = React.useEffect;
const useRef = React.useRef;

/* ---------- More overlays ---------- */
const ContextMenu = React.forwardRef<HTMLDivElement, ContextMenuProps>(function ContextMenu(props, ref) {
  const { t: tr } = useLocale();
  var posS = useState(null), pos = posS[0], setPos = posS[1], pop = useRef(null), box = useRef(null), wS = useState(0);
  useDismiss(pop, !!pos, function () { setPos(null); });
  useEffect(function () { if (box.current) wS[1](box.current.getBoundingClientRect().width); }, []);
  const inline = React.useContext(PortalContext) === false;
  var at = pos || { x: (props.defaultPosition || { x: 24 }).x, y: (props.defaultPosition || { y: 24 }).y };
  function clampX(x) { var w = wS[0] || (box.current ? box.current.getBoundingClientRect().width : 0); return w ? Math.max(0, Math.min(x, w - 232)) : x; }
  return h('div', attrs(props, { ref: mergeRefs(box, ref), className: cx('fd-context', props.className), style: Object.assign({ position: 'relative' }, props.style), onContextMenu: function (e) { e.preventDefault(); var r = e.currentTarget.getBoundingClientRect(); setPos({ x: e.clientX - r.left, y: e.clientY - r.top }); } }),
    props.children,
    (pos || props.defaultOpen) && h(Floating, { anchor: box, point: { x: clampX(at.x), y: at.y } },
      h('div', { ref: pop, style: inline ? { position: 'absolute', left: clampX(at.x), top: at.y, zIndex: 'var(--fd-z-dropdown)' } : undefined }, h(Menu, { items: (props.items || []).map(function (it: any) { return typeof it === 'object' && it.onSelect ? Object.assign({}, it, { onSelect: function () { it.onSelect(); setPos(null); } }) : it; }), label: props.label || tr('Context menu') }))));
});
const HoverCard = React.forwardRef<HTMLDivElement, HoverCardProps>(function HoverCard(props, ref) {
  var st = useState(!!props.defaultOpen), t = useRef(null), anchor = useRef(null);
  useStack(st[0], function () { clearTimeout(t.current); st[1](false); }, function () { return null; });
  function show() { clearTimeout(t.current); t.current = setTimeout(function () { st[1](true); }, props.openDelay || 300); }
  function hide() { clearTimeout(t.current); t.current = setTimeout(function () { st[1](false); }, 150); }
  return h('span', { ref: anchor, className: 'fd-anchor', onMouseEnter: show, onMouseLeave: hide, onFocus: show, onBlur: hide }, props.trigger,
    st[0] && h(Floating, { anchor: anchor }, h('div', attrs(props, { ref: ref, className: 'fd-popover fd-float', role: 'dialog', 'aria-label': props.label, style: { width: props.width || 300 } }), props.children)));
});
const Menubar = React.forwardRef<HTMLDivElement, MenubarProps>(function Menubar(props, ref) {
  const { t: tr } = useLocale();
  var openS = useState(null), open = openS[0], setOpen = openS[1], bar = useRef(null);
  useDismiss(bar, open !== null, function () { setOpen(null); }, function () { return bar.current && bar.current.querySelectorAll('.fd-menubar-item')[open]; });
  var items = useRef([]);
  return h('div', attrs(props, { ref: mergeRefs(bar, ref), role: 'menubar', 'aria-label': props.label || tr('Menu bar'), className: cx('fd-menubar', props.className) }), (props.menus || []).map(function (m, i) {
    var anchor = items.current[i] || (items.current[i] = { current: null });
    return h('div', { key: i, ref: function (el) { anchor.current = el; }, className: 'fd-anchor' },
      h('button', { type: 'button', role: 'menuitem', 'aria-haspopup': 'menu', 'aria-expanded': open === i ? 'true' : 'false', className: cx('fd-menubar-item', open === i && 'fd-menubar-item--open'), onClick: function () { setOpen(open === i ? null : i); }, onMouseEnter: function () { if (open !== null) setOpen(i); } }, m.label),
      open === i && h(Floating, { anchor: anchor }, h('div', { className: 'fd-float' }, h(Menu, { label: m.label, items: (m.items || []).map(function (it: any) { return typeof it === 'object' && it.label ? Object.assign({}, it, { onSelect: function () { if (it.onSelect) it.onSelect(); setOpen(null); } }) : it; }) }))));
  }));
});

export { ContextMenu, HoverCard, Menubar };
