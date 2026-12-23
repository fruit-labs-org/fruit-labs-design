'use client';
import * as React from 'react';
import { useLocale } from './locale';
import type { CommandPaletteProps, ConfirmDialogProps, DrawerProps, MenuProps, ModalProps, PopoverProps, TooltipProps } from './types';
import { Button, IconButton } from './actions';
import { Kbd } from './display';
import { Icon, ic } from './icons';
import { attrs, cx, mergeRefs, useControlled, need } from './utils';

import { Floating, Portal, inertAround, isInside, lockScroll, useDismiss, useStack } from './portal';

// Element creation is left loose; the public prop types live in types.ts.
const h: any = React.createElement;
const useState = React.useState;
const useEffect = React.useEffect;
const useRef = React.useRef;
const useIsoLayoutEffect = typeof document !== 'undefined' ? React.useLayoutEffect : React.useEffect;
const Fragment = React.Fragment;
const useId = React.useId || function () { const r = React.useRef('fd' + Math.random().toString(36).slice(2, 8)); return r.current; };

/* ---------- Overlays ---------- */
function useModalBehavior(open, onClose, ref, contained) {
  useStack(open, onClose);
  const mounted = React.useSyncExternalStore(noop, yes, no);
  // Focus has to be inside before the next key press. A state change in a layout effect makes React run the effect below
  // (after the clean-up of a modal that closes at the same time) and render again before the browser handles any input.
  const pass = useState(0), waiting = useRef<() => void>(null);
  useIsoLayoutEffect(function () { if (open && mounted) pass[1](function (n) { return n + 1; }); }, [open, mounted]);
  useIsoLayoutEffect(function () { if (waiting.current) waiting.current(); }, [pass[0]]);
  useEffect(function () {
    if (!open || !mounted) return;
    var prev = document.activeElement as HTMLElement, el: HTMLElement = null, release = [];
    // The panel mounts one render later than `open` when it goes through a portal: the layout effect above calls again then.
    var frame = 0;
    function start() {
      cancelAnimationFrame(frame);
      el = ref.current; if (!el) { waiting.current = start; frame = requestAnimationFrame(start); return; }
      waiting.current = null;
      if (!contained) release.push(inertAround(el), lockScroll());
      var f = el.querySelector<HTMLElement>('input,textarea,select,button:not([aria-label="Close"]),[href],[tabindex]:not([tabindex="-1"])'); (f || el).focus();
    }
    start();
    function onKey(e) {
      if (e.key !== 'Tab' || !el || !isInside(el, e.target)) return;
      var fs = el.querySelectorAll<HTMLElement>('input,textarea,select,button,[href],[tabindex]:not([tabindex="-1"])'); if (!fs.length) return;
      var first = fs[0], last = fs[fs.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
    document.addEventListener('keydown', onKey);
    return function () { waiting.current = null; cancelAnimationFrame(frame); document.removeEventListener('keydown', onKey); release.forEach(function (r) { r(); }); if (prev && prev.focus && !contained) prev.focus(); };
  }, [open, mounted]);
}
const noop = function () { return function () {}; }, yes = function () { return true; }, no = function () { return false; };
function Overlay(props: any) {
  return h(Portal, { inline: props.contained }, h('div', { className: cx('fd-overlay', props.contained && 'fd-overlay--contained', props.kind && 'fd-overlay--' + props.kind), onMouseDown: function (e) { if (e.target === e.currentTarget && props.onClose && props.dismissible !== false) props.onClose(); } }, props.children));
}
const Modal = React.forwardRef<HTMLDivElement, ModalProps>(function Modal(props, ref) {
  const { t: tr } = useLocale();
  var panel = useRef(null), tid = useId(), did = useId();
  useModalBehavior(props.open, props.onClose, panel, props.contained);
  if (!props.open) return null;
  return h(Overlay, { onClose: props.onClose, contained: props.contained, dismissible: props.dismissible },
    h('div', attrs(props, { ref: mergeRefs(panel, ref), role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': tid, 'aria-describedby': props.description ? did : undefined, tabIndex: -1, className: cx('fd-modal', props.size && props.size !== 'md' && 'fd-modal--' + props.size, props.className) }, ['title']),
      h('div', { className: 'fd-modal-header' }, h('div', { style: { flex: 1 } }, h('h2', { id: tid, className: 'fd-modal-title' }, props.title), props.description && h('p', { id: did, className: 'fd-modal-desc' }, props.description)),
        props.onClose && h(IconButton, { icon: 'xmark', label: tr('Close'), size: 'sm', onClick: props.onClose })),
      h('div', { className: 'fd-modal-body' }, props.children),
      props.footer && h('div', { className: 'fd-modal-footer' }, props.footer)));
});
const ConfirmDialog = React.forwardRef<HTMLDivElement, ConfirmDialogProps>(function ConfirmDialog(props, ref) {
  const { t: tr } = useLocale();
  var panel = useRef(null), tid = useId();
  useModalBehavior(props.open, props.onCancel, panel, props.contained);
  if (!props.open) return null;
  var danger = props.tone === 'danger';
  return h(Overlay, { onClose: props.onCancel, contained: props.contained },
    h('div', attrs(props, { ref: mergeRefs(panel, ref), role: 'alertdialog', 'aria-modal': 'true', 'aria-labelledby': tid, tabIndex: -1, className: cx('fd-modal fd-dialog', danger && 'fd-dialog--danger', props.className) }, ['title']),
      h('span', { className: 'fd-dialog-icon' }, ic(props.icon || (danger ? 'trash' : 'info'), 22)),
      h('h2', { id: tid, className: 'fd-modal-title', style: { fontSize: 18 } }, props.title),
      props.description && h('p', { className: 'fd-modal-desc', style: { margin: 0 } }, props.description),
      h('div', { className: 'fd-dialog-actions' },
        h(Button, { variant: 'gray', onClick: props.onCancel }, props.cancelLabel || tr('Cancel')),
        h(Button, { variant: danger ? 'danger' : 'filled', onClick: props.onConfirm, loading: props.loading }, props.confirmLabel || tr('Confirm')))));
});
const Drawer = React.forwardRef<HTMLDivElement, DrawerProps>(function Drawer(props, ref) {
  const { t: tr } = useLocale();
  var panel = useRef(null), tid = useId();
  useModalBehavior(props.open, props.onClose, panel, props.contained);
  if (!props.open) return null;
  return h(Overlay, { onClose: props.onClose, contained: props.contained, kind: 'drawer' },
    h('div', attrs(props, { ref: mergeRefs(panel, ref), role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': tid, tabIndex: -1, className: cx('fd-drawer', props.className), style: props.width ? { width: props.width } : undefined }, ['title']),
      h('div', { className: 'fd-drawer-header' }, h('h2', { id: tid, className: 'fd-drawer-title' }, props.title), props.onClose && h(IconButton, { icon: 'xmark', label: tr('Close'), size: 'sm', onClick: props.onClose })),
      h('div', { className: 'fd-drawer-body' }, props.children),
      props.footer && h('div', { className: 'fd-drawer-footer' }, props.footer)));
});
const Tooltip = React.forwardRef<HTMLSpanElement, TooltipProps>(function Tooltip(props, ref) {
  var anchor = useRef(null), shown = useState(false), id = useId();
  var open = props.open || shown[0];
  useStack(shown[0], function () { shown[1](false); });
  // Server and first render keep the tooltip in place; it moves to a layer while it shows.
  var client = React.useSyncExternalStore(noop, yes, no), floating = open && client;
  var tip = h('span', attrs(props, { ref: ref, id: props.id || id, role: 'tooltip', className: cx('fd-tooltip', props.placement === 'bottom' && 'fd-tooltip--bottom', open && 'fd-tooltip--open') }), props.content, props.shortcut && h('span', { style: { opacity: .7, marginInlineStart: 6 } }, props.shortcut));
  var child: any = React.isValidElement(props.children) ? React.cloneElement(props.children as any, { 'aria-describedby': (props.children as any).props['aria-describedby'] || props.id || id }) : props.children;
  return h('span', { ref: anchor, className: 'fd-anchor', onMouseEnter: function () { shown[1](true); }, onMouseLeave: function () { shown[1](false); }, onFocus: function () { shown[1](true); }, onBlur: function () { shown[1](false); } }, child,
    floating ? h(Floating, { anchor: anchor, placement: props.placement === 'bottom' ? 'bottom' : 'top', align: 'center', className: 'var(--fd-z-tooltip)' }, tip) : tip);
});
const Popover = React.forwardRef<HTMLDivElement, PopoverProps>(function Popover(props, ref) {
  var anchor = useRef(null);
  var st = useControlled(props.open, !!props.defaultOpen, props.onOpenChange);
  useDismiss(anchor, st[0], function () { st[1](false); }, function () { return anchor.current && anchor.current.querySelector('button,[href],[tabindex]'); });
  need('Popover', 'trigger', props.trigger);
  var trig = props.trigger ? React.cloneElement(props.trigger as any, { onClick: function () { st[1](!st[0]); }, 'aria-expanded': st[0] ? 'true' : 'false', 'aria-haspopup': 'dialog' }) : null;
  return h('div', { ref: anchor, className: 'fd-anchor' }, trig,
    st[0] && h(Floating, { anchor: anchor, align: props.align }, h('div', attrs(props, { ref: ref, role: 'dialog', 'aria-label': props.label, className: cx('fd-popover fd-float', props.align === 'end' && 'fd-float--end', props.className), style: props.width ? { width: props.width } : undefined }), props.children)));
});
const Menu = React.forwardRef<HTMLDivElement, MenuProps>(function Menu(props, ref) {
  var anchor = useRef(null);
  var st = useControlled(props.open, !!props.defaultOpen, props.onOpenChange);
  useDismiss(anchor, st[0], function () { st[1](false); }, function () { return anchor.current && anchor.current.querySelector('button,[href],[tabindex]'); });
  var opened = useRef(false), panel = useRef(null);
  var trigger = function () { return anchor.current && anchor.current.querySelector('button,[href],[tabindex]'); };
  // Opened by the person (not defaultOpen): move into the menu once it is on the page.
  useEffect(function () { if (!st[0] || !opened.current) return; var f = requestAnimationFrame(function () { var el = panel.current && panel.current.querySelector('[role=menuitem]:not(:disabled)'); if (el) el.focus(); }); return function () { cancelAnimationFrame(f); }; }, [st[0]]);
  var trig = props.trigger && React.cloneElement(props.trigger as any, { onClick: function () { opened.current = true; st[1](!st[0]); }, 'aria-expanded': st[0] ? 'true' : 'false', 'aria-haspopup': 'menu' });
  var menu = h('div', attrs(props, { ref: mergeRefs(panel, ref), role: 'menu', 'aria-label': props.label, className: cx('fd-menu fd-glass fd-glass--strong', props.trigger && 'fd-float', props.align === 'end' && 'fd-float--end', props.className),
    onKeyDown: function (e) {
      var items = Array.prototype.slice.call(e.currentTarget.querySelectorAll('[role=menuitem]:not(:disabled)')); var i = items.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); (items[i + 1] || items[0]).focus(); } if (e.key === 'ArrowUp') { e.preventDefault(); (items[i - 1] || items[items.length - 1]).focus(); }
    } }),
    (props.items || []).map(function (it: any, i) {
      if (it === '-' || it.separator) return h('div', { key: i, className: 'fd-menu-sep', role: 'separator' });
      if (it.section) return h('div', { key: i, className: 'fd-menu-label' }, it.section);
      return h('button', { key: i, type: 'button', role: 'menuitem', disabled: it.disabled, className: cx('fd-menu-item', it.danger && 'fd-menu-item--danger'), onClick: function () { if (props.trigger) { var t = trigger(); if (t) t.focus(); } st[1](false); if (it.onSelect) it.onSelect(); } },
        h('span', null, it.label), it.shortcut && h('span', { className: 'fd-menu-short' }, it.shortcut), it.icon && ic(it.icon, 18));
    }));
  if (!props.trigger) return menu;
  return h('div', { ref: anchor, className: 'fd-anchor' }, trig, st[0] && h(Floating, { anchor: anchor, align: props.align }, menu));
});
const CommandPalette = React.forwardRef<HTMLDivElement, CommandPaletteProps>(function CommandPalette(props, ref) {
  const { t: tr } = useLocale();
  var panel = useRef(null);
  var qS = useState(''), q = qS[0], setQ = qS[1];
  var aS = useState(0), a = aS[0], setA = aS[1], cmdId = useId();
  useModalBehavior(props.open, props.onClose, panel, props.contained);
  var flat = [];
  var groups = (props.groups || []).map(function (g) {
    var items = g.items.filter(function (it) { return !q || (it.label + ' ' + (it.keywords || '')).toLowerCase().indexOf(q.toLowerCase()) !== -1; });
    items.forEach(function (it) { flat.push(it); });
    return { label: g.label, items: items };
  }).filter(function (g) { return g.items.length; });
  useEffect(function () { setA(0); }, [q]);
  if (!props.open) return null;
  function run(it) { if (it.onSelect) it.onSelect(); if (props.onClose) props.onClose(); }
  var idx = -1;
  return h(Overlay, { onClose: props.onClose, contained: props.contained, kind: 'top' },
    h('div', attrs(props, { ref: mergeRefs(panel, ref), role: 'dialog', 'aria-modal': 'true', 'aria-label': props.label || tr('Command menu'), className: 'fd-cmd fd-glass fd-glass--strong' }),
      h('div', { className: 'fd-cmd-search' }, h(Icon, { name: 'search', size: 20 }),
        h('input', { type: 'text', value: q, placeholder: props.placeholder || tr('Type a command or search…'), 'aria-label': tr('Search commands'), role: 'combobox', 'aria-expanded': 'true', 'aria-controls': cmdId + '-list', onChange: function (e) { setQ(e.target.value); },
          onKeyDown: function (e) { if (e.key === 'ArrowDown') { e.preventDefault(); setA(Math.min(flat.length - 1, a + 1)); } else if (e.key === 'ArrowUp') { e.preventDefault(); setA(Math.max(0, a - 1)); } else if (e.key === 'Enter' && flat[a]) run(flat[a]); } }),
        h(Kbd, null, 'esc')),
      h('div', { className: 'fd-cmd-list', role: 'listbox', id: cmdId + '-list', 'aria-label': tr('Commands') },
        groups.length ? groups.map(function (g) {
          return h(Fragment, { key: g.label }, h('div', { className: 'fd-cmd-group' }, g.label), g.items.map(function (it) {
            idx++; var me = idx;
            return h('div', { key: it.label, role: 'option', 'aria-selected': me === a ? 'true' : 'false', className: 'fd-cmd-item', onMouseEnter: function () { setA(me); }, onClick: function () { run(it); } },
              ic(it.icon || 'chevronRight', 18), h('span', null, it.label), it.shortcut && h('span', { style: { display: 'flex', gap: 3 } }, it.shortcut.split('').map(function (k, j) { return h(Kbd, { key: j }, k); })));
          }));
        }) : h('div', { className: 'fd-cmd-empty' }, tr('No results for “{query}”', { query: q }))),
      h('div', { className: 'fd-cmd-foot' }, h('span', null, tr('↑↓ to navigate')), h('span', null, tr('↵ to select')), h('span', null, tr('esc to close')))));
});
function useHotkey(key, handler) {
  useEffect(function () {
    function on(e) { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === key.toLowerCase()) { e.preventDefault(); handler(e); } }
    document.addEventListener('keydown', on); return function () { document.removeEventListener('keydown', on); };
  }, [key, handler]);
}

export { CommandPalette, ConfirmDialog, Drawer, Menu, Modal, Overlay, Popover, Tooltip, useHotkey, useModalBehavior };
