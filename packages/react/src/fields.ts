'use client';
import * as React from 'react';
import { useLocale } from './locale';
import type { FieldProps, PasswordFieldProps, SearchFieldProps, TextFieldProps, TextareaProps } from './types';
import { Icon, PATHS, ic } from './icons';
import { attrs, cx, mergeRefs, rest } from './utils';

// Element creation is left loose; the public prop types live in types.ts.
const h: any = React.createElement;
const useState = React.useState;
const Fragment = React.Fragment;
const useId = React.useId || function () { const r = React.useRef('fd' + Math.random().toString(36).slice(2, 8)); return r.current; };

/* ---------- Fields ---------- */
const Field = React.forwardRef<HTMLDivElement, FieldProps>(function Field(props, ref) {
  var id = useId();
  var child = typeof props.children === 'function' ? props.children(props.id || id) : props.children;
  return h('div', attrs(props, { ref: ref, className: cx('fd-field', props.className) }, ['id']),
    props.label && h('label', { className: 'fd-field-label', htmlFor: props.id || id }, props.label, props.required && h('span', { className: 'fd-req', 'aria-hidden': 'true' }, ' *'), props.optional && h('span', { className: 'fd-opt' }, ' (optional)')),
    child,
    props.error ? h('span', { className: 'fd-field-help fd-field-help--error', role: 'alert' }, h(Icon, { name: 'warning', size: 14 }), props.error)
      : props.hint && h('span', { className: 'fd-field-help' }, props.hint));
});
function affix(x) { return x === undefined || x === null ? null : h('span', { className: 'fd-affix' }, typeof x === 'string' && PATHS[x] ? h(Icon, { name: x, size: 18 }) : x); }
function inputShell(props: any, control: any, extra?: any) {
  return h('div', { className: cx('fd-input', props.size === 'sm' && 'fd-input--sm', props.size === 'lg' && 'fd-input--lg', props.pill && 'fd-input--pill', props.error && 'fd-input--invalid', props.disabled && 'fd-input--disabled', props.prefixAddon && 'fd-input--pre', props.suffixAddon && 'fd-input--post', extra) },
    props.prefixAddon && h('span', { className: 'fd-addon fd-addon--pre' }, props.prefixAddon),
    props.icon && ic(props.icon, 18), affix(props.prefix), control, affix(props.suffix), props.trailing,
    props.suffixAddon && h('span', { className: 'fd-addon fd-addon--post' }, props.suffixAddon));
}
function strength(pw) {
  var s = 0; if (!pw) return 0; if (pw.length >= 8) s++; if (pw.length >= 12) s++; if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s++; if (/\d/.test(pw)) s++; if (/[^A-Za-z0-9]/.test(pw)) s++;
  return Math.min(4, Math.max(1, s - (pw.length < 8 ? 1 : 0)));
}
var STRENGTH = [null, ['Weak', 'var(--fd-danger)'], ['Fair', 'var(--fd-warning)'], ['Good', 'var(--fd-accent)'], ['Strong', 'var(--fd-success)']];
const TextField = React.forwardRef<HTMLInputElement, TextFieldProps>(function TextField(props, ref) {
  const { t: tr } = useLocale();
  var isPw = props.type === 'password';
  var showS = useState(false), show = showS[0];
  var valS = useState(props.defaultValue || ''), inner = valS[0];
  var value = props.value !== undefined ? props.value : inner;
  var o = rest(props, ['label', 'hint', 'error', 'icon', 'trailing', 'size', 'pill', 'className', 'style', 'id', 'prefix', 'suffix', 'prefixAddon', 'suffixAddon', 'clearable', 'showStrength', 'revealable', 'onValueChange', tr('optional')]);
  var oc = props.onChange;
  return h(Field, { label: props.label, hint: props.hint, error: props.error, required: props.required, optional: props.optional, className: props.className, style: props.style, id: props.id }, function (id) {
    if (props.required) o['aria-required'] = 'true'; o.id = id; o.type = isPw ? (show ? 'text' : 'password') : (o.type || 'text'); if (props.error) o['aria-invalid'] = 'true';
    if (props.value === undefined) { delete o.defaultValue; o.value = inner; }
    o.onChange = function (e) { valS[1](e.target.value); if (oc) oc(e); if (props.onValueChange) props.onValueChange(e.target.value); };
    if (isPw) o.autoComplete = o.autoComplete || 'current-password';
    var trailing = h(Fragment, null,
      props.clearable && value ? h('button', { type: 'button', className: 'fd-input-btn', 'aria-label': tr('Clear'), onClick: function () { valS[1](''); if (props.onValueChange) props.onValueChange(''); } }, h(Icon, { name: 'xmark', size: 14, strokeWidth: 2.6 })) : null,
      isPw && props.revealable !== false ? h('button', { type: 'button', className: 'fd-input-btn', 'aria-label': show ? tr('Hide password') : tr('Show password'), 'aria-pressed': show ? 'true' : 'false', onClick: function () { showS[1](!show); } }, h(Icon, { name: show ? 'eyeOff' : 'eye', size: 18 })) : null,
      props.trailing);
    o.ref = ref;
    var shell = inputShell(Object.assign({}, props, { trailing: trailing }), h('input', o));
    if (!(isPw && props.showStrength)) return shell;
    var st = strength(value), meta = STRENGTH[st];
    return h(Fragment, null, shell, h('div', { className: 'fd-strength', 'aria-live': 'polite' },
      h('div', { className: 'fd-strength-bars' }, [1, 2, 3, 4].map(function (i) { return h('span', { key: i, style: { background: i <= st && meta ? meta[1] : 'var(--fd-fill-2)' } }); })),
      h('span', null, meta ? 'Password strength: ' + meta[0] : 'Use 8+ characters with letters, numbers and symbols')));
  });
});
const PasswordField = React.forwardRef<HTMLInputElement, PasswordFieldProps>(function PasswordField(props, ref) {
  const { t: tr } = useLocale(); return h(TextField, Object.assign({ label: tr('Password'), icon: 'lock' }, props, { type: 'password', ref: ref })); });
/** Text typed into the server's HTML before React hydrates it stays in the input, but React does not know it: report it as a normal change. */
function useEarlyText(ref: React.RefObject<HTMLInputElement | null>, value: any) {
  const latest = React.useRef(value); latest.current = value;
  React.useEffect(function () {
    // After the commit, so the change is handled like one from the keyboard.
    Promise.resolve().then(function () {
      const el = ref.current, known = latest.current == null ? '' : String(latest.current);
      if (!el || el.value === known) return;
      const typed = el.value, from = el.selectionStart, to = el.selectionEnd;
      // React ignores an input event unless the value differs from the last one it saw, and it does not see the prototype's setter.
      el.value = known;
      if (el.value === typed) return; // the browser only cleaned the value up
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(el, typed);
      if (document.activeElement === el) el.setSelectionRange(from, to);
      el.dispatchEvent(new Event('input', { bubbles: true }));
    });
  }, []);
}
/* SearchField: optional tags (tokens) inside the field; Backspace removes the last tag */
const SearchField = React.forwardRef<HTMLInputElement, SearchFieldProps>(function SearchField(props, ref) {
  const { t: tr } = useLocale();
  var o = rest(props, ['className', 'style', 'size', 'tags', 'onTagsChange', 'onClear', 'suggestions', 'onSearch']);
  var tags = props.tags || [];
  var qS = useState(props.defaultValue || ''), q = props.value !== undefined ? props.value : qS[0];
  o.type = 'search'; o['aria-label'] = o['aria-label'] || o.placeholder || tr('Search'); o.value = q; delete o.defaultValue;
  var oc = props.onChange;
  o.onChange = function (e) { qS[1](e.target.value); if (oc) oc(e); if (props.onSearch) props.onSearch(e.target.value, tags); };
  o.onKeyDown = function (e) {
    if (e.key === 'Backspace' && !q && tags.length && props.onTagsChange) props.onTagsChange(tags.slice(0, -1));
    if (e.key === 'Enter' && q && props.onTagsChange && props.tagOnEnter !== false) { e.preventDefault(); props.onTagsChange(tags.concat([q as any])); qS[1](''); }
    if (props.onKeyDown) props.onKeyDown(e);
  };
  var input = React.useRef(null);
  useEarlyText(input, q);
  o.ref = React.useMemo(function () { return mergeRefs(input, ref); }, [ref]);
  return h('div', { className: props.className, style: props.style },
    h('div', { className: cx('fd-input fd-input--pill fd-input--tags', props.size !== 'md' && 'fd-input--sm') }, h(Icon, { name: 'search', size: 18 }),
      tags.map(function (t, i) { var lab = typeof t === 'string' ? t : t.label; return h('span', { key: i, className: 'fd-tag' }, lab, props.onTagsChange && h('button', { type: 'button', className: 'fd-tag-x', 'aria-label': tr('Remove {name}', { name: lab }), onClick: function () { props.onTagsChange(tags.filter(function (_, j) { return j !== i; })); } }, h(Icon, { name: 'xmark', size: 11, strokeWidth: 2.8 }))); }),
      h('input', o),
      (q || tags.length) && (props.onClear || props.onTagsChange) ? h('button', { type: 'button', className: 'fd-input-btn', 'aria-label': tr('Clear search'), onClick: function () { qS[1](''); if (props.onTagsChange) props.onTagsChange([]); if (props.onClear) props.onClear(); } }, h(Icon, { name: 'xmark', size: 14, strokeWidth: 2.6 })) : null));
});
const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(props, ref) {
  const { t: tr } = useLocale();
  var o = rest(props, ['label', 'hint', 'error', 'className', 'style', 'id', 'maxLength', 'showCount', 'size', tr('optional')]);
  var st = useState(String(props.value || props.defaultValue || '').length);
  return h(Field, { label: props.label, error: props.error, required: props.required, optional: props.optional, className: props.className, style: props.style, id: props.id,
    hint: (props.hint || props.showCount) ? h(Fragment, null, h('span', { style: { flex: 1 } }, props.hint), props.showCount && props.maxLength && h('span', null, st[0] + ' / ' + props.maxLength)) : null }, function (id) {
    o.ref = ref; o.id = id; o.maxLength = props.maxLength; o.rows = o.rows || 3;
    var oc = o.onChange; o.onChange = function (e) { st[1](e.target.value.length); if (oc) oc(e); };
    if (props.error) o['aria-invalid'] = 'true'; if (props.required) o['aria-required'] = 'true';
    return inputShell({ error: props.error, size: props.size }, h('textarea', o), 'fd-input--textarea');
  });
});

export { Field, PasswordField, STRENGTH, SearchField, TextField, Textarea, affix, inputShell, strength };
