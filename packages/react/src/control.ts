'use client';
import * as React from 'react';
import { isInside } from './portal';

const h: any = React.createElement;

/* ---------- Shared by controls that are not native inputs ---------- */
/** Hidden inputs that carry the value into FormData; one per value. Nothing without a `name`. */
function hidden(props: { name?: string; form?: string; disabled?: boolean }, value: any) {
  if (!props.name) return null;
  const values = Array.isArray(value) ? value : [value];
  return values.map(function (v, i) { return h('input', { key: 'fd-v' + i, type: 'hidden', name: props.name, form: props.form, disabled: props.disabled, value: v === undefined || v === null ? '' : String(v) }); });
}
/** Calls `onBlur` when focus leaves the whole control, popups included. */
function blurOut(onBlur?: (e?: any) => void) {
  return onBlur ? function (e: any) { if (!isInside(e.currentTarget, e.relatedTarget)) onBlur(e); } : undefined;
}
/** What the visible control must not take: the hidden input and the wrapper have these. */
const CONTROL_OMIT = ['name', 'form', 'onBlur', 'readOnly'];

export { CONTROL_OMIT, blurOut, hidden };
