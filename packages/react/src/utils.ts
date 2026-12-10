'use client';
import * as React from 'react';

const useState = React.useState;
const useEffect = React.useEffect;
const useCallback = React.useCallback;

function cx(..._: any[]): string { var out = []; for (var i = 0; i < arguments.length; i++) { var a = arguments[i]; if (a) out.push(a); } return out.join(' '); }
function rest(props: object, omit: string[]): any { var o: any = {}; for (var k in props) { if (omit.indexOf(k) === -1 && k !== 'children') o[k] = (props as any)[k]; } return o; }
function useControlled(value: any, def: any, onChange?: (v: any) => void): [any, (v: any) => void] {
  var s = useState(def); var isC = value !== undefined; var v = isC ? value : s[0];
  var set = useCallback(function (n) { if (!isC) s[1](n); if (onChange) onChange(n); }, [isC, onChange]);
  return [v, set];
}
/* Native attributes a component passes to the element it renders. Component props such as onChange, onSelect or value are not in the list. */
const NATIVE = /^(aria-|data-)|^(id|title|style|name|form|role|tabIndex|lang|dir|hidden|autoFocus|accessKey|draggable|translate|spellCheck|inputMode|autoComplete|contentEditable|enterKeyHint|inert|slot|nonce|popover)$|^on(Click|DoubleClick|ContextMenu|Key\w+|Mouse\w+|Pointer\w+|Touch\w+|Focus|Blur|Wheel|Scroll|Animation\w+|Transition\w+|Drag\w*|Drop|Paste|Copy|Cut)(Capture)?$/;
/** `own` is what the component needs on the element. Handlers run after the caller's, styles merge, and the caller's aria-* wins. */
function attrs(props: any, own: any = {}, omit: string[] = []): any {
  const o: any = {};
  for (const k in props) if (NATIVE.test(k) && omit.indexOf(k) === -1) o[k] = props[k];
  for (const k in own) {
    const user = o[k], mine = own[k];
    if (mine === undefined) continue;
    if (user !== undefined && k === 'aria-describedby') o[k] = mine + ' ' + user;
    else if (user !== undefined && k.indexOf('aria-') === 0) continue;
    else if (typeof user === 'function' && typeof mine === 'function' && k !== 'ref') o[k] = function (e: any) { user(e); if (!e.defaultPrevented) mine(e); };
    else if (k === 'style' && user && mine) o[k] = Object.assign({}, mine, user);
    else o[k] = mine;
  }
  return o;
}
/** One ref callback that fills several refs. */
function mergeRefs(...refs: any[]) {
  return function (el: any) { for (const r of refs) if (typeof r === 'function') r(el); else if (r) r.current = el; };
}

declare const process: { env: { NODE_ENV?: string } };
const warned = new Set<string>();
/** In development, say once which required prop is missing. Bundlers drop this in production. */
function need(component: string, prop: string, value: unknown) {
  try {
    if (process.env.NODE_ENV !== 'production' && (value === undefined || value === null) && !warned.has(component + prop)) {
      warned.add(component + prop);
      console.warn('Fruit Design: <' + component + '> needs the `' + prop + '` prop.');
    }
  } catch (e) { /* no `process` in a plain <script> */ }
}

export { attrs, cx, mergeRefs, need, rest, useControlled };
