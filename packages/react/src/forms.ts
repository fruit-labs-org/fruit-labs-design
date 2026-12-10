'use client';
import * as React from 'react';
import { useLocale } from './locale';
import type { FormProps, FormRowProps, FormSectionProps, UseFormOptions, UseFormResult } from './types';
import { Callout } from './feedback';
import { gapOf } from './layout-and-typography';
import { attrs, cx, rest } from './utils';

// Element creation is left loose; the public prop types live in types.ts.
const h: any = React.createElement;
const useState = React.useState;

/* ---------- Forms ---------- */
/** Focuses the first field, in page order, whose name is listed. */
function focusField(root: ParentNode, names: string[]) {
  var all = Array.prototype.slice.call(root.querySelectorAll('[name]:not([type=hidden]), [data-fd-name]')) as HTMLElement[];
  var el: any = all.filter(function (x) { return names.indexOf(x.getAttribute('data-fd-name') || x.getAttribute('name') || '') !== -1; })[0]
    || root.querySelector('input[aria-invalid="true"], textarea[aria-invalid="true"], button[aria-invalid="true"], [role="radiogroup"][aria-invalid="true"] input, .fd-select-trigger--invalid');
  if (el && el.tabIndex < 0 && !/^(INPUT|BUTTON|TEXTAREA|SELECT)$/.test(el.tagName)) el = el.querySelector('input,button,[tabindex="0"]');
  if (el) { el.focus(); if (el.scrollIntoView) el.scrollIntoView({ block: 'nearest' }); }
}
function useForm<T extends Record<string, any> = Record<string, any>>(options: UseFormOptions<T>): UseFormResult<T> {
  const opts: any = options;
  const { t: tr } = useLocale();
 
  var vS = useState(opts.initialValues || {}), eS = useState({}), tS = useState({}), sS = useState(false), okS = useState(false);
  var values = vS[0], errors = eS[0], touched = tS[0];
  function runValidate(vals) {
    var errs = {}, rules = opts.rules || {};
    Object.keys(rules).forEach(function (k) {
      var r = rules[k], v = vals[k], empty = v === undefined || v === null || v === '' || v === false || (Array.isArray(v) && !v.length);
      if (r.required && empty) errs[k] = typeof r.required === 'string' ? r.required : tr('This field is required.');
      else if (!empty && r.minLength && String(v).length < r.minLength) errs[k] = r.minLengthMessage || tr('Use at least {n} characters.', { n: r.minLength });
      else if (!empty && r.pattern && !r.pattern.test(String(v))) errs[k] = r.patternMessage || tr('Check the format.');
      else if (r.validate) { var m = r.validate(v, vals); if (m) errs[k] = m; }
    });
    if (opts.validate) Object.assign(errs, opts.validate(vals) || {});
    return errs;
  }
  function setValueAndValidate(k, v) { var next = Object.assign({}, values); next[k] = v; vS[1](next); okS[1](false); eS[1](runValidate(next)); }
  function setValue(k, v) { var next = Object.assign({}, values); next[k] = v; vS[1](next); okS[1](false); if (touched[k] || sS[0]) eS[1](runValidate(next)); }
  function field(k, kind) {
    var rule = (opts.rules || {})[k] || {}, base = { name: k, error: touched[k] ? errors[k] : undefined, required: !!rule.required };
    function touch() { if (!touched[k]) tS[1](function (old: any) { return Object.assign({}, old, { [k]: true }); }); }
    function blur() { touch(); eS[1](runValidate(values)); }
    if (kind === 'checked') return Object.assign(base, { onBlur: blur, checked: !!values[k], onChange: function (v) { touch(); setValueAndValidate(k, v); } });
    if (kind === 'value') return Object.assign(base, { onBlur: blur, value: values[k], onChange: function (v) { touch(); setValueAndValidate(k, v); } });
    return Object.assign(base, { value: values[k] === undefined ? '' : values[k], onChange: function (e) { setValue(k, e && e.target ? e.target.value : e); }, onBlur: function () { var t = Object.assign({}, touched); t[k] = true; tS[1](t); eS[1](runValidate(values)); } });
  }
  function handleSubmit(e) {
    if (e && e.preventDefault) e.preventDefault();
    var errs = runValidate(values), all = {}; Object.keys(Object.assign({}, opts.rules, errs)).forEach(function (k) { all[k] = true; });
    tS[1](all); eS[1](errs);
    if (Object.keys(errs).length) { var root = (e && e.currentTarget && e.currentTarget.querySelector) ? e.currentTarget : document; setTimeout(function () { focusField(root, Object.keys(errs)); }, 0); return; }
    sS[1](true);
    Promise.resolve(opts.onSubmit && opts.onSubmit(values)).then(function () { sS[1](false); okS[1](true); }, function (err) { sS[1](false); if (err && err.fieldErrors) { eS[1](err.fieldErrors); } else { eS[1](Object.assign({}, errs, { _form: (err && err.message) || tr('Something went wrong. Try again.') })); } });
  }
  return { values: values as any, errors: errors, touched: touched, submitting: sS[0], submitted: okS[0], setValue: setValue, field: field, handleSubmit: handleSubmit, reset: function () { vS[1](opts.initialValues || {}); eS[1]({}); tS[1]({}); okS[1](false); } };
}
const Form = React.forwardRef<HTMLFormElement, FormProps>(function Form(props, ref) {
  const { t: tr } = useLocale();
  var o = rest(props, ['columns', 'gap', 'error', 'errors', 'actions', 'className', 'title', 'description']);
  o.className = cx('fd-form', props.className); o.noValidate = true;
  var summary = Object.keys(props.errors || {}).filter(function (k) { return k !== '_form' && (props.errors as any)[k]; });
  o.ref = ref;
  return h('form', o,
    (props.title || props.description) && h('div', { className: 'fd-form-head' }, props.title && h('h2', { className: 'fd-card-title' }, props.title), props.description && h('p', { className: 'fd-card-sub' }, props.description, ' Fields marked ', h('span', { className: 'fd-req' }, '*'), ' are required.')),
    props.error && h(Callout, { tone: 'danger', title: tr('Couldn’t save') }, props.error),
    summary.length ? h(Callout, { tone: 'danger', title: tr('Check these fields') }, h('ul', { className: 'fd-form-summary' }, summary.map(function (k) {
      return h('li', { key: k }, h('a', { href: '#' + k, onClick: function (e: any) { e.preventDefault(); focusField(e.currentTarget.closest('form'), [k]); } }, (props.errors as any)[k]));
    }))) : null,
    h('div', { className: 'fd-form-grid', style: { gridTemplateColumns: 'repeat(' + (props.columns || 2) + ', minmax(0, 1fr))', gap: gapOf(props.gap === undefined ? 5 : props.gap) } }, props.children),
    props.actions && h('div', { className: 'fd-form-actions' }, props.actions));
});
const FormRow = React.forwardRef<HTMLDivElement, FormRowProps>(function FormRow(props, ref) { return h('div', attrs(props, { ref: ref, className: 'fd-form-row', style: { gridColumn: props.span === 'full' ? '1 / -1' : 'span ' + (props.span || 1) } }), props.children); });
const FormSection = React.forwardRef<HTMLFieldSetElement, FormSectionProps>(function FormSection(props, ref) { return h('fieldset', attrs(props, { ref: ref, className: 'fd-form-section', style: { gridColumn: '1 / -1' } }, ['title']), h('legend', null, props.title), props.description && h('p', { className: 'fd-card-sub', style: { margin: '0 0 4px' } }, props.description), h('div', { className: 'fd-form-grid', style: { gridTemplateColumns: 'repeat(' + (props.columns || 2) + ', minmax(0, 1fr))', gap: 20 } }, props.children)); });

export { Form, FormRow, FormSection, useForm };
