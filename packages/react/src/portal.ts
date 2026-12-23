'use client';
import * as React from 'react';
import { createPortal } from 'react-dom';
import type { PortalProviderProps } from './types';
import { cx } from './utils';

// Element creation is left loose; the public prop types live in types.ts.
const h: any = React.createElement;
const useState = React.useState;
const useEffect = React.useEffect;
const useRef = React.useRef;
const useIsoLayoutEffect = typeof document !== 'undefined' ? React.useLayoutEffect : React.useEffect;

/* ---------- Portals and layers ---------- */
const PortalContext = React.createContext<HTMLElement | null | false | undefined>(undefined);
/** Chooses where overlays and popups mount: an element, or `false` to render them in place. */
function PortalProvider(props: PortalProviderProps) {
  return h(PortalContext.Provider, { value: props.container }, props.children);
}

const never = function () { return function () {}; };
/** False on the server and while hydrating, true afterwards. */
function useClient() { return React.useSyncExternalStore(never, function () { return true; }, function () { return false; }); }

/** Direction, language and theme of the place a popup was opened from. */
function inherited(node: Element) {
  const theme = node.closest('[data-theme]'), lang = node.closest('[lang]');
  return {
    dir: getComputedStyle(node).direction,
    lang: lang && lang !== document.documentElement ? lang.getAttribute('lang') : undefined,
    'data-theme': theme && theme !== document.documentElement ? theme.getAttribute('data-theme') : undefined,
  };
}

/** Renders `children` in a layer at the end of <body> (or the provided container). */
function Portal(props: { children?: React.ReactNode; inline?: boolean; className?: string; layerRef?: (el: HTMLDivElement | null) => void }) {
  const container = React.useContext(PortalContext), client = useClient();
  const markS = useState<HTMLElement | null>(null), mark = markS[0];
  const layer = useRef<any>(null);
  const inline = props.inline || container === false;
  const forward = props.layerRef;
  const setLayer = React.useCallback(function (el: any) { layer.current = el; if (forward) forward(el); }, [forward]);
  useIsoLayoutEffect(function () { if (layer.current) layer.current.__fdAnchor = mark; });
  if (inline) return props.children as any;
  if (!client) return null;
  const from = mark ? inherited(mark) : {};
  return h(React.Fragment, null,
    h('span', { ref: markS[1], hidden: true, 'data-fd-mark': '' }),
    mark && createPortal(h('div', Object.assign({ ref: setLayer, className: cx('fd-layer', props.className) }, from), props.children), container || document.body));
}

/** True when `target` is inside `root`, counting popups that were opened from inside it. */
function isInside(root: Element | null, target: any): boolean {
  let n = target;
  while (n) { if (n === root) return true; n = n.__fdAnchor || n.parentNode; }
  return false;
}

type Layer = { close?: () => void; trigger?: () => HTMLElement | null };
const stack: Layer[] = [];
function onEscape(e: KeyboardEvent) {
  if (e.key !== 'Escape' || e.isComposing || !stack.length) return;
  const top = stack[stack.length - 1];
  e.preventDefault(); e.stopPropagation();
  if (!top.close) return;
  const trigger = top.trigger && top.trigger();
  top.close();
  if (trigger) trigger.focus();
}
/** Joins the stack while open, so Escape closes only the newest overlay or popup. */
function useStack(open: any, close?: () => void, trigger?: () => HTMLElement | null) {
  const latest = useRef<Layer>({});
  latest.current = { close: close, trigger: trigger };
  useEffect(function () {
    if (!open) return;
    const entry: Layer = {
      get close() { return latest.current.close; },
      get trigger() { return latest.current.trigger; },
    };
    if (!stack.length) document.addEventListener('keydown', onEscape, true);
    stack.push(entry);
    return function () { stack.splice(stack.indexOf(entry), 1); if (!stack.length) document.removeEventListener('keydown', onEscape, true); };
  }, [!!open]);
}
/** Closes a popup on Escape or a press outside `ref` and anything opened from it. */
function useDismiss(ref: React.RefObject<any>, open: any, close: () => void, trigger?: () => HTMLElement | null) {
  const latest = useRef(close); latest.current = close;
  useStack(open, close, trigger);
  useEffect(function () {
    if (!open) return;
    function onDown(e: any) { if (ref.current && !isInside(ref.current, e.target)) latest.current(); }
    document.addEventListener('mousedown', onDown);
    return function () { document.removeEventListener('mousedown', onDown); };
  }, [!!open]);
}

let locks = 0, overflow = '';
function lockScroll() {
  if (!locks++) { overflow = document.body.style.overflow; document.body.style.overflow = 'hidden'; }
  return function () { if (!--locks) document.body.style.overflow = overflow; };
}
/** Marks everything behind `el` inert, up to <body>. Toasts stay usable. */
function inertAround(el: Element) {
  const marked: Element[] = [];
  let node: Element = el.closest('.fd-layer') || el;
  while (node && node !== document.body && node.parentElement) {
    const kids = node.parentElement.children;
    for (let i = 0; i < kids.length; i++) {
      const k = kids[i];
      if (k !== node && !k.hasAttribute('inert') && !/^(SCRIPT|STYLE)$/.test(k.tagName) && !k.classList.contains('fd-layer--toast') && !k.querySelector('.fd-toaster')) { k.setAttribute('inert', ''); marked.push(k); }
    }
    node = node.parentElement;
  }
  return function () { marked.forEach(function (k) { k.removeAttribute('inert'); }); };
}

const FOCUSABLE = 'input:not([disabled]),textarea:not([disabled]),select:not([disabled]),button:not([disabled]),[href],[tabindex]:not([tabindex="-1"])';

type Rect = { left: number; right: number; top: number; bottom: number };
/** A popup placed against its anchor: flips at the viewport edge and follows scroll and resize. */
function Floating(props: {
  anchor: React.RefObject<HTMLElement | null>; children?: React.ReactNode; placement?: 'top' | 'bottom'; align?: 'start' | 'end' | 'center';
  matchWidth?: boolean; point?: { x: number; y: number }; className?: string;
}) {
  const container = React.useContext(PortalContext);
  const nodeS = useState<HTMLDivElement | null>(null), node = nodeS[0];
  const placer = useRef<(() => void) | null>(null), latest = useRef(props); latest.current = props;
  // Content may have moved the anchor, so place again after each render; listeners are only added once per popup.
  useIsoLayoutEffect(function () { if (placer.current) placer.current(); });
  useIsoLayoutEffect(function () {
    const anchor = props.anchor.current;
    if (!node || !anchor) return;
    node.style.zIndex = anchor.closest('.fd-overlay') ? 'var(--fd-z-modal)' : props.className || 'var(--fd-z-dropdown)';
    function place() {
      const props = latest.current, base = anchor!.getBoundingClientRect(), p = props.point;
      const a: Rect = p ? { left: base.left + p.x, right: base.left + p.x, top: base.top + p.y, bottom: base.top + p.y } : base;
      if (props.matchWidth) node!.style.minWidth = base.width + 'px';
      const w = node!.offsetWidth, ht = node!.offsetHeight, vw = document.documentElement.clientWidth, vh = window.innerHeight, gap = p ? 0 : 6;
      const rtl = getComputedStyle(anchor!).direction === 'rtl', align = props.align || 'start';
      let x = align === 'center' ? (a.left + a.right - w) / 2 : (align === 'end') !== rtl ? a.right - w : a.left;
      x = Math.max(8, Math.min(x, vw - w - 8));
      const below = vh - a.bottom - gap, above = a.top - gap;
      const up = props.placement === 'top' ? !(above < ht && below >= ht) : below < ht && above >= ht;
      const y = up ? a.top - gap - ht : a.bottom + gap;
      // Correct by the difference, which also works inside a transformed container.
      const now = node!.getBoundingClientRect();
      node!.style.left = (parseFloat(node!.style.left) || 0) + x - now.left + 'px';
      node!.style.top = (parseFloat(node!.style.top) || 0) + y - now.top + 'px';
    }
    place(); placer.current = place;
    let frame = 0;
    function later() { if (!frame) frame = requestAnimationFrame(function () { frame = 0; place(); }); }
    window.addEventListener('scroll', later, true); window.addEventListener('resize', later);
    const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(place);
    if (ro) { ro.observe(node); ro.observe(anchor); }
    // The popup lives at the end of the page: keep Tab moving as if it sat after its trigger.
    function tab(e: KeyboardEvent) {
      if (e.key !== 'Tab' || e.defaultPrevented) return;
      const inside = Array.prototype.slice.call(node!.querySelectorAll(FOCUSABLE)) as HTMLElement[];
      const trigger = anchor!.querySelector<HTMLElement>(FOCUSABLE);
      const at = document.activeElement as HTMLElement;
      if (!inside.length || !trigger) return;
      if (!e.shiftKey && at === trigger) { e.preventDefault(); inside[0].focus(); }
      else if (e.shiftKey && at === inside[0]) { e.preventDefault(); trigger.focus(); }
      else if (!e.shiftKey && at === inside[inside.length - 1]) trigger.focus(); // the browser then moves on from the trigger
    }
    anchor.addEventListener('keydown', tab); node.addEventListener('keydown', tab);
    return function () {
      placer.current = null; cancelAnimationFrame(frame);
      window.removeEventListener('scroll', later, true); window.removeEventListener('resize', later);
      anchor.removeEventListener('keydown', tab); node.removeEventListener('keydown', tab);
      if (ro) ro.disconnect();
    };
  }, [node]);
  if (container === false) return props.children as any;
  return h(Portal, { className: 'fd-layer--float', layerRef: nodeS[1] }, props.children);
}

export { Floating, Portal, PortalContext, PortalProvider, inertAround, isInside, lockScroll, useDismiss, useStack };
