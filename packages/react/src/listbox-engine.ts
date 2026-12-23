'use client';
import * as React from 'react';
import { useLocale, isRtl } from './locale';
import type { AutocompleteProps, CurrencyInputProps, InputOTPProps, MultiSelectProps, NumberInputProps, PhoneInputProps, SelectProps, SliderProps, TagInputProps, TimePickerProps } from './types';
import { Button, Spinner } from './actions';
import { Field, inputShell } from './fields';
import { Icon, ic } from './icons';
import { attrs, cx, mergeRefs, useControlled } from './utils';

import { Floating, useDismiss } from './portal';

import { CONTROL_OMIT, blurOut, hidden } from './control';
import { FieldMessage } from './selection';

// Element creation is left loose; the public prop types live in types.ts.
const h: any = React.createElement;
const useState = React.useState;
const useEffect = React.useEffect;
const useRef = React.useRef;
const Fragment = React.Fragment;
const useId = React.useId || function () { const r = React.useRef('fd' + Math.random().toString(36).slice(2, 8)); return r.current; };

/* ---------- Listbox engine (Select, MultiSelect, Autocomplete, TagInput) ---------- */
function norm(o) { return typeof o === 'string' ? { value: o, label: o } : o; }
function textOf(o) { return typeof o.label === 'string' ? o.label : String(o.value); }
function filterOpts(opts, q) { if (!q) return opts; q = q.toLowerCase(); return opts.filter(function (o) { return textOf(o).toLowerCase().indexOf(q) !== -1 || (o.description && String(o.description).toLowerCase().indexOf(q) !== -1); }); }
function highlight(label, q) {
  if (!q || typeof label !== 'string') return label;
  var i = label.toLowerCase().indexOf(q.toLowerCase()); if (i < 0) return label;
  return h(Fragment, null, label.slice(0, i), h('mark', { className: 'fd-mark' }, label.slice(i, i + q.length)), label.slice(i + q.length));
}
const VIRTUAL_FROM = 100;
function OptionList(props: any) {
  const { t: tr } = useLocale();
  var opts = props.options, last = null, out = [], height = props.maxHeight || 280;
  var list = useRef<any>(null), hovered = useRef(-1), pointer = useRef(''), topS = useState(0), rowS = useState(36), rowH = rowS[0];
  // Long flat lists are windowed. Grouped lists, and ones mixing heights, render in full.
  var virtual = opts.length > VIRTUAL_FROM && !opts.some(function (o) { return o.group || !o.description !== !opts[0].description; });
  var first = virtual ? Math.max(0, Math.min(Math.floor(topS[0] / rowH), opts.length - 1) - 8) : 0;
  var end = virtual ? Math.min(opts.length, first + Math.ceil(height / rowH) + 16) : opts.length;
  useEffect(function () {
    var box = virtual && list.current; if (!box) return;
    var el = box.querySelector('[role="option"]'); if (el && el.offsetHeight && el.offsetHeight !== rowH) rowS[1](el.offsetHeight);
    if (box.scrollTop !== topS[0]) topS[1](box.scrollTop); // a filter that shortens the list also moves the scroll position
  });
  // A new search starts at the top.
  useEffect(function () { if (list.current && list.current.scrollTop) { list.current.scrollTop = 0; topS[1](0); } }, [props.query]);
  // Keep the active option in view when it is moved with the keyboard.
  useEffect(function () {
    var box = list.current, byMouse = props.active === hovered.current; hovered.current = -1;
    if (!box || byMouse || props.active < 0 || props.active >= opts.length) return;
    var el = box.querySelector('[data-i="' + props.active + '"]');
    var top = el ? el.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop : props.active * rowH, size = el ? el.offsetHeight : rowH;
    if (top < box.scrollTop) box.scrollTop = top; else if (top + size > box.scrollTop + box.clientHeight) box.scrollTop = top + size - box.clientHeight; else return;
    topS[1](box.scrollTop);
  }, [props.active]);
  function spacer(key: string, n: number) { if (n > 0) out.push(h('li', { key: key, role: 'presentation', 'aria-hidden': 'true', style: { height: n * rowH } })); }
  spacer('before', first);
  opts.slice(first, end).forEach(function (o, at) {
    var i = first + at;
    if (o.group && o.group !== last) { out.push(h('li', { key: 'g' + i, role: 'presentation', className: 'fd-opt-group' }, o.group)); last = o.group; }
    var sel = props.isSelected(o);
    out.push(h('li', { key: String(o.value), id: props.idBase + '-' + i, role: 'option', 'data-i': i, 'aria-setsize': virtual ? opts.length : undefined, 'aria-posinset': virtual ? i + 1 : undefined, 'aria-selected': sel ? 'true' : 'false', 'aria-disabled': o.disabled ? 'true' : undefined,
      className: cx('fd-option', i === props.active && 'fd-option--active', o.disabled && 'fd-option--disabled'),
      onMouseDown: function (e) { e.preventDefault(); }, onMouseMove: function (e) {
        // Scrolling moves options under a resting pointer; only a pointer that really moved picks one.
        var at = e.clientX + ',' + e.clientY; if (at === pointer.current) return;
        pointer.current = at; if (i !== props.active) { hovered.current = i; props.setActive(i); }
      }, onClick: function () { if (!o.disabled) props.onPick(o); } },
      props.multiple ? h('span', { className: cx('fd-mini-check', sel && 'fd-mini-check--on') }, sel && h(Icon, { name: 'check', size: 11, strokeWidth: 3 })) : h('span', { className: 'fd-option-check' }, sel && h(Icon, { name: 'check', size: 15, strokeWidth: 2.6 })),
      o.icon && ic(o.icon, 16), o.avatar,
      h('span', { className: 'fd-option-text' }, h('span', null, highlight(textOf(o), props.query)), o.description && h('span', { className: 'fd-option-desc' }, o.description)),
      o.meta && h('span', { className: 'fd-option-meta' }, o.meta)));
  });
  spacer('after', opts.length - end);
  if (!opts.length) out.push(h('li', { key: 'empty', className: 'fd-opt-empty', role: 'presentation' }, props.loading ? h(Fragment, null, h(Spinner, { size: 16 }), ' Searching…') : (props.emptyText || tr('No results'))));
  if (props.footer) out.push(h('li', { key: 'foot', role: 'presentation', className: 'fd-opt-foot' }, props.footer));
  return h('ul', { ref: list, onScroll: virtual ? function (e: any) { topS[1](e.currentTarget.scrollTop); } : undefined, role: 'listbox', id: props.idBase, 'aria-label': props.label || tr('Options'), 'aria-multiselectable': props.multiple ? 'true' : undefined, className: 'fd-listbox', style: { maxHeight: height, overflow: 'auto' } }, out);
}
function moveActive(opts, cur, d) { var n = opts.length; if (!n) return -1; var i = cur; for (var k = 0; k < n; k++) { i = (i + d + n) % n; if (!opts[i].disabled) return i; } return cur; }
/* Select: single or multiple, optional search box, groups, icons, descriptions, clearable */
const Select = React.forwardRef<HTMLButtonElement, SelectProps>(function Select(props, ref) {
  const { t: tr } = useLocale();
  var anchor = useRef(null), sref = useRef(null), uid = useId(), id = props.id || uid;
  var openS = useState(!!props.defaultOpen), open = openS[0], setOpen = openS[1];
  var qS = useState(props.defaultQuery || ''), q = qS[0], setQ = qS[1];
  var multiple = !!props.multiple;
  var st = useControlled(props.value, props.defaultValue !== undefined ? props.defaultValue : (multiple ? [] : undefined), props.onChange);
  var all = (props.options || []).map(norm);
  var shown = props.searchable ? filterOpts(all, q) : all;
  var actS = useState(0), act = actS[0], setAct = actS[1];
  useDismiss(anchor, open, function () { setOpen(false); setQ(''); }, function () { return anchor.current && anchor.current.querySelector('.fd-select-trigger'); });
  var menu = useRef(null);
  useEffect(function () { if (!open) return; setAct(0); if (!props.searchable) return; var f = requestAnimationFrame(function () { if (sref.current) sref.current.focus(); }); return function () { cancelAnimationFrame(f); }; }, [open]);
  var vals = multiple ? (st[0] || []) : st[0];
  function isSel(o) { return multiple ? vals.indexOf(o.value) !== -1 : vals === o.value; }
  function pick(o) {
    if (multiple) { st[1](isSel(o) ? vals.filter(function (v) { return v !== o.value; }) : vals.concat([o.value])); }
    else { st[1](o.value); setOpen(false); setQ(''); var t = anchor.current && anchor.current.querySelector('.fd-select-trigger'); if (t) t.focus(); }
  }
  function onKey(e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); if (!open) return setOpen(true); setAct(moveActive(shown, act, 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setAct(moveActive(shown, act, -1)); }
    else if (e.key === 'Enter' && open && shown[act]) { e.preventDefault(); pick(shown[act]); }
    else if (e.key === 'Escape') { setOpen(false); setQ(''); }
    else if (e.key === ' ' && !props.searchable && !open) { e.preventDefault(); setOpen(true); }
  }
  var selected = all.filter(isSel);
  var display = multiple
    ? (selected.length ? h('span', { className: 'fd-select-chips' }, selected.slice(0, props.maxChips || 3).map(function (o) { return h('span', { key: o.value, className: 'fd-tag' }, textOf(o), h('span', { 'aria-hidden': 'true', className: 'fd-tag-x', onClick: function (e) { e.stopPropagation(); pick(o); } }, h(Icon, { name: 'xmark', size: 11, strokeWidth: 2.8 }))); }), selected.length > (props.maxChips || 3) && h('span', { className: 'fd-tag' }, '+' + (selected.length - (props.maxChips || 3)))) : null)
    : (selected[0] ? h('span', { className: 'fd-select-value' }, selected[0].icon && ic(selected[0].icon, 16), textOf(selected[0])) : null);
  var trigger = h('button', attrs(props, { ref: ref, type: 'button', role: 'combobox', id: id, 'aria-label': props.label ? undefined : (props.ariaLabel || props.placeholder || tr('Select an option')), className: cx('fd-select-trigger', !selected.length && 'fd-select-trigger--placeholder', props.size === 'sm' && 'fd-select-trigger--sm', props.error && 'fd-select-trigger--invalid'), 'aria-haspopup': 'listbox', 'aria-expanded': open ? 'true' : 'false', 'aria-controls': id + '-list', 'aria-invalid': props.error ? 'true' : undefined, 'aria-required': props.required ? 'true' : undefined, disabled: props.disabled, 'data-fd-name': props.name, 'aria-readonly': props.readOnly ? 'true' : undefined, onClick: function () { if (!props.readOnly) setOpen(!open); }, onKeyDown: function (e: any) { if (!props.readOnly) onKey(e); } }, ['style'].concat(CONTROL_OMIT)),
    props.icon && ic(props.icon, 16), display || h('span', null, props.placeholder || tr('Select…')), h('span', { style: { flex: 1 } }),
    props.clearable && !props.readOnly && selected.length ? h('span', { 'aria-hidden': 'true', className: 'fd-input-btn', onClick: function (e) { e.stopPropagation(); st[1](multiple ? [] : ''); } }, h(Icon, { name: 'xmark', size: 13, strokeWidth: 2.6 })) : null,
    h(Icon, { name: 'updown', size: 14 }));
  var pop = open && h(Floating, { anchor: anchor, matchWidth: true }, h('div', { className: 'fd-float fd-pop', style: { insetInlineEnd: 0, minWidth: props.menuWidth } },
    props.searchable && h('div', { className: 'fd-pop-search' }, h(Icon, { name: 'search', size: 16 }), h('input', { ref: sref, type: 'text', value: q, placeholder: props.searchPlaceholder || tr('Search…'), 'aria-label': tr('Search options'), 'aria-controls': id + '-list', 'aria-activedescendant': shown[act] ? id + '-list-' + act : undefined, onChange: function (e) { setQ(e.target.value); setAct(0); if (props.onSearch) props.onSearch(e.target.value); }, onKeyDown: onKey })),
    h(OptionList, { options: shown, idBase: id + '-list', active: act, setActive: setAct, isSelected: isSel, onPick: pick, multiple: multiple, query: q, loading: props.loading, emptyText: props.emptyText, maxHeight: props.maxHeight }),
    multiple && h('div', { className: 'fd-pop-foot' }, h('span', null, selected.length + ' selected'), h(Button, { size: 'sm', variant: 'plain', onClick: function () { st[1]([]); } }, tr('Clear')), h(Button, { size: 'sm', onClick: function () { setOpen(false); setQ(''); } }, tr('Done')))));
  var box = h('div', { ref: anchor, className: 'fd-anchor', style: { width: props.width || '100%', display: 'flex' }, onBlur: blurOut(props.onBlur) }, trigger, pop, hidden(props, multiple ? vals : (selected[0] ? selected[0].value : '')));
  return h(Field, { label: props.label, hint: props.hint, error: props.error, required: props.required, optional: props.optional, className: props.className, style: props.style, id: id }, function () { return box; });
});
const MultiSelect = React.forwardRef<HTMLButtonElement, MultiSelectProps>(function MultiSelect(props, ref) { return h(Select as any, Object.assign({ searchable: true, clearable: true }, props, { multiple: true, ref: ref })); });
/* Autocomplete / Combobox: type to filter (or async via onSearch + loading), free text optional */
const Autocomplete = React.forwardRef<HTMLInputElement, AutocompleteProps>(function Autocomplete(props, ref) {
  const { t: tr } = useLocale();
  var anchor = useRef(null), uid = useId(), id = props.id || uid;
  var openS = useState(!!props.defaultOpen), open = openS[0], setOpen = openS[1];
  var st = useControlled(props.value, props.defaultValue || '', props.onChange);
  var all = (props.options || []).map(norm);
  var shown = props.filter === false ? all : filterOpts(all, st[0]);
  if (props.limit) shown = shown.slice(0, props.limit);
  var actS = useState(-1), act = actS[0], setAct = actS[1];
  var showing = open && ((props.options || []).length || st[0] || props.loading);
  useDismiss(anchor, showing, function () { setOpen(false); });
  function pick(o) { st[1](textOf(o)); setOpen(false); if (props.onSelect) props.onSelect(o); }
  function onKey(e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); setAct(moveActive(shown, act, 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setAct(moveActive(shown, act, -1)); }
    else if (e.key === 'Enter') { if (open && shown[act]) { e.preventDefault(); pick(shown[act]); } else if (props.onSubmit) props.onSubmit(st[0]); }
    else if (e.key === 'Escape') setOpen(false);
  }
  var input = h('input', attrs(props, { ref: ref, type: 'text', id: id, role: 'combobox', 'aria-autocomplete': 'list', 'aria-expanded': open ? 'true' : 'false', 'aria-controls': id + '-list', 'aria-activedescendant': act >= 0 ? id + '-list-' + act : undefined,
    value: st[0], placeholder: props.placeholder, disabled: props.disabled, readOnly: props.readOnly, 'aria-required': props.required ? 'true' : undefined, 'aria-invalid': props.error ? 'true' : undefined, autoComplete: 'off',
    onChange: function (e) { st[1](e.target.value); setOpen(true); setAct(-1); if (props.onSearch) props.onSearch(e.target.value); }, onFocus: function () { if (props.openOnFocus !== false && !props.readOnly) setOpen(true); }, onKeyDown: function (e: any) { if (!props.readOnly) onKey(e); } }, ['style', 'prefix']));
  var trailing = h(Fragment, null, props.loading ? h(Spinner, { size: 16 }) : null, st[0] && props.clearable !== false && !props.readOnly && !props.disabled ? h('button', { type: 'button', className: 'fd-input-btn', 'aria-label': tr('Clear'), onClick: function () { st[1](''); if (props.onSearch) props.onSearch(''); } }, h(Icon, { name: 'xmark', size: 14, strokeWidth: 2.6 })) : null);
  var showList = open && (shown.length || st[0] || props.loading);
  return h(Field, { label: props.label, hint: props.hint, error: props.error, required: props.required, className: props.className, style: props.style, id: id }, function () {
    return h('div', { ref: anchor, className: 'fd-anchor', style: { display: 'flex', width: '100%' } },
      h('div', { style: { flex: 1 } }, inputShell({ icon: props.icon === undefined ? 'search' : props.icon, prefix: props.prefix, suffix: props.suffix, size: props.size, pill: props.pill, error: props.error, trailing: trailing }, input)),
      showList && h(Floating, { anchor: anchor, matchWidth: true }, h('div', { className: 'fd-float fd-pop', style: { insetInlineEnd: 0 } }, h(OptionList, { options: shown, idBase: id + '-list', active: act, setActive: setAct, isSelected: function () { return false; }, onPick: pick, query: st[0], loading: props.loading, emptyText: props.emptyText || (props.allowFreeText !== false ? 'Press Enter to use “' + st[0] + '”' : tr('No matches')), footer: props.footer }))));
  });
});
const Combobox = Autocomplete;
/* TagInput: free tags and/or suggestions; Enter/comma adds, Backspace removes */
const TagInput = React.forwardRef<HTMLInputElement, TagInputProps>(function TagInput(props, ref) {
  const { t: tr } = useLocale();
  var anchor = useRef(null), inp = useRef(null), uid = useId(), id = props.id || uid;
  var st = useControlled(props.value, props.defaultValue || [], props.onChange);
  var qS = useState(props.defaultQuery || ''), q = qS[0], setQ = qS[1];
  var openS = useState(!!props.defaultOpen), open = openS[0], setOpen = openS[1];
  var actS = useState(0), act = actS[0], setAct = actS[1];
  useDismiss(anchor, open && props.suggestions, function () { setOpen(false); });
  var tags = st[0];
  var sugg = filterOpts((props.suggestions || []).map(norm).filter(function (o) { return tags.indexOf(textOf(o)) === -1; }), q).slice(0, props.limit || 8);
  function add(t) { t = String(t).trim(); if (!t || tags.indexOf(t) !== -1 || (props.max && tags.length >= props.max)) return; if (props.allowCustom === false && !(props.suggestions || []).map(norm).some(function (o) { return textOf(o) === t; })) return; st[1](tags.concat([t])); setQ(''); setAct(0); }
  function onKey(e) {
    if ((e.key === 'Enter' || e.key === ',' || e.key === 'Tab') && (q || (open && sugg[act]))) { if (e.key !== 'Tab' || q) e.preventDefault(); add(open && sugg[act] && (e.key === 'Enter') ? textOf(sugg[act]) : q); }
    else if (e.key === 'Backspace' && !q && tags.length) st[1](tags.slice(0, -1));
    else if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); setAct(moveActive(sugg, act, 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setAct(moveActive(sugg, act, -1)); }
    else if (e.key === 'Escape') setOpen(false);
  }
  return h(Field, { label: props.label, hint: props.hint || (props.max ? tags.length + ' / ' + props.max : null), error: props.error, required: props.required, className: props.className, style: props.style, id: id }, function () {
    return h('div', { ref: anchor, className: 'fd-anchor', style: { display: 'flex', width: '100%' }, onBlur: blurOut(props.onBlur) },
      hidden(props, tags),
      h('div', { className: cx('fd-input fd-input--tags', props.disabled && 'fd-input--disabled', props.size === 'sm' && 'fd-input--sm', props.error && 'fd-input--invalid'), onClick: function () { inp.current && inp.current.focus(); } },
        props.icon && ic(props.icon, 18),
        tags.map(function (t, i) { return h('span', { key: t, className: 'fd-tag' }, t, !props.readOnly && !props.disabled && h('button', { type: 'button', className: 'fd-tag-x', 'aria-label': tr('Remove {name}', { name: t }), onClick: function (e) { e.stopPropagation(); st[1](tags.filter(function (_, j) { return j !== i; })); } }, h(Icon, { name: 'xmark', size: 11, strokeWidth: 2.8 }))); }),
        h('input', attrs(props, { ref: mergeRefs(inp, ref), id: id, type: 'text', value: q, placeholder: tags.length ? '' : (props.placeholder || tr('Add a tag…')), role: props.suggestions ? 'combobox' : undefined, 'aria-expanded': props.suggestions ? (open ? 'true' : 'false') : undefined, 'aria-controls': props.suggestions ? id + '-list' : undefined, autoComplete: 'off',
          onChange: function (e) { setQ(e.target.value); setOpen(true); }, disabled: props.disabled, readOnly: props.readOnly, 'data-fd-name': props.name, 'aria-invalid': props.error ? 'true' : undefined, 'aria-required': props.required ? 'true' : undefined, onFocus: function () { if (!props.readOnly) setOpen(true); }, onKeyDown: function (e: any) { if (!props.readOnly) onKey(e); } }, ['style', 'name', 'form', 'onBlur']))),
      props.suggestions && open && (sugg.length || q) && h(Floating, { anchor: anchor, matchWidth: true }, h('div', { className: 'fd-float fd-pop', style: { insetInlineEnd: 0 } }, h(OptionList, { options: sugg, idBase: id + '-list', active: act, setActive: setAct, isSelected: function () { return false; }, onPick: function (o) { add(textOf(o)); }, query: q, emptyText: props.allowCustom === false ? tr('No matches') : 'Press Enter to add “' + q + '”' }))));
  });
});
/* NumberInput: design stepper buttons + typed value, min/max/step, prefix/suffix */
const NumberInput = React.forwardRef<HTMLInputElement, NumberInputProps>(function NumberInput(props, ref) {
  const { t: tr } = useLocale();
  var st = useControlled(props.value, props.defaultValue !== undefined ? props.defaultValue : '', props.onChange);
  var step = props.step || 1, min = props.min === undefined ? -Infinity : props.min, max = props.max === undefined ? Infinity : props.max;
  function clamp(n) { return Math.min(max, Math.max(min, n)); }
  function bump(d) { var n = parseFloat(st[0]); st[1](clamp((isNaN(n) ? 0 : n) + d * step)); }
  return h(Field, { label: props.label, hint: props.hint, error: props.error, className: props.className, style: props.style, id: props.id }, function (id) {
    return inputShell({ prefix: props.prefix, suffix: props.suffix, size: props.size, error: props.error, disabled: props.disabled, trailing: h('span', { className: 'fd-num-btns' },
        h('button', { type: 'button', className: 'fd-input-btn', 'aria-label': tr('Decrease'), disabled: props.disabled || parseFloat(st[0]) <= min, onClick: function () { bump(-1); } }, h(Icon, { name: 'minus', size: 15, strokeWidth: 2.4 })),
        h('button', { type: 'button', className: 'fd-input-btn', 'aria-label': tr('Increase'), disabled: props.disabled || parseFloat(st[0]) >= max, onClick: function () { bump(1); } }, h(Icon, { name: 'plus', size: 15, strokeWidth: 2.4 }))) },
      h('input', attrs(props, { ref: ref, id: id, type: 'text', inputMode: 'decimal', role: 'spinbutton', 'aria-valuenow': st[0] === '' ? undefined : st[0], 'aria-valuemin': isFinite(min) ? min : undefined, 'aria-valuemax': isFinite(max) ? max : undefined, value: st[0], placeholder: props.placeholder, disabled: props.disabled,
        onChange: function (e) { var v = e.target.value; if (v === '' || v === '-' || /^-?\d*\.?\d*$/.test(v)) st[1](v === '' || v === '-' ? v : (/\.$/.test(v) ? v : Number(v))); },
        onBlur: function () { var n = parseFloat(st[0]); if (!isNaN(n)) st[1](clamp(n)); },
        onKeyDown: function (e) { if (e.key === 'ArrowUp') { e.preventDefault(); bump(1); } if (e.key === 'ArrowDown') { e.preventDefault(); bump(-1); } } }, ['style', 'id'])));
  });
});
/* InputOTP: N single-character boxes, auto-advance, paste fills all */
const InputOTP = React.forwardRef<HTMLInputElement, InputOTPProps>(function InputOTP(props, ref) {
  const { t: tr } = useLocale();
  var n = props.length || 6, refs = useRef([]);
  var st = useControlled(props.value, props.defaultValue || '', props.onChange);
  var v = (st[0] || '').slice(0, n);
  function set(next) { st[1](next); if (next.length === n && props.onComplete) props.onComplete(next); }
  var boxes = h('div', attrs(props, { className: cx('fd-otp', props.className), role: 'group', 'aria-label': props.label || tr('One-time code'), onBlur: blurOut(props.onBlur) }, CONTROL_OMIT),
    Array.from({ length: n }, function (_, i) {
      return h(Fragment, { key: i }, props.separatorAt === i && h('span', { className: 'fd-otp-sep', 'aria-hidden': 'true' }, '–'),
        h('input', { ref: i === 0 ? mergeRefs(function (el) { refs.current[0] = el; }, ref) : function (el) { refs.current[i] = el; }, className: cx('fd-otp-cell', props.error && 'fd-otp-cell--invalid'), inputMode: props.alphanumeric ? 'text' : 'numeric', autoComplete: i === 0 ? 'one-time-code' : 'off', maxLength: 1, 'aria-label': tr('Digit {n}', { n: i + 1 }), value: v[i] || '', disabled: props.disabled, readOnly: props.readOnly, 'aria-invalid': props.error ? 'true' : undefined, 'aria-required': props.required ? 'true' : undefined, 'data-fd-name': i === 0 ? props.name : undefined,
          onChange: function (e) { var c = e.target.value.slice(-1); if (!props.alphanumeric && c && !/\d/.test(c)) return; var arr = v.split(''); arr[i] = c; var next = arr.join('').slice(0, n); set(next); if (c && refs.current[i + 1]) refs.current[i + 1].focus(); },
          onKeyDown: function (e) { if (e.key === 'Backspace' && !v[i] && refs.current[i - 1]) refs.current[i - 1].focus(); if (e.key === 'ArrowLeft' && refs.current[i - 1]) refs.current[i - 1].focus(); if (e.key === 'ArrowRight' && refs.current[i + 1]) refs.current[i + 1].focus(); },
          onPaste: function (e) { e.preventDefault(); if (props.readOnly) return; var t = (e.clipboardData.getData('text') || '').replace(props.alphanumeric ? /\s/g : /\D/g, '').slice(0, n); set(t); var f = refs.current[Math.min(t.length, n - 1)]; if (f) f.focus(); } }));
    }), hidden(props, v));
  var message = props.error && props.error !== true;
  if (!message && !props.hint) return boxes;
  return h('div', { className: 'fd-choice-field' }, boxes, h(FieldMessage, { error: message ? props.error : undefined, hint: props.hint }));
});
/* TimePicker: design dropdown of time slots (no native time input) */
const TimePicker = React.forwardRef<HTMLButtonElement, TimePickerProps>(function TimePicker(props, ref) {
  const { t: tr } = useLocale();
  var step = props.step || 30, h24 = !!props.use24h, opts = [];
  for (var m = (props.startHour || 0) * 60; m < (props.endHour || 24) * 60; m += step) {
    var hh = Math.floor(m / 60), mm = m % 60, v = (hh < 10 ? '0' : '') + hh + ':' + (mm < 10 ? '0' : '') + mm;
    var lab = h24 ? v : ((hh % 12) || 12) + ':' + (mm < 10 ? '0' : '') + mm + ' ' + (hh < 12 ? tr('AM') : tr('PM'));
    opts.push({ value: v, label: lab });
  }
  return h(Select as any, attrs(props, { ref: ref, required: props.required, disabled: props.disabled, readOnly: props.readOnly, onBlur: props.onBlur, label: props.label, hint: props.hint, error: props.error, options: opts, value: props.value, defaultValue: props.defaultValue, onChange: props.onChange, placeholder: props.placeholder || tr('Pick a time'), icon: 'clock', searchable: props.searchable !== false, searchPlaceholder: 'Type a time…', width: props.width, className: props.className, style: props.style, maxHeight: 240 }));
});
/* PhoneInput: searchable country-code dropdown + number field */
var COUNTRIES = [['IN','India','+91'],['US','United States','+1'],['GB','United Kingdom','+44'],['AE','United Arab Emirates','+971'],['SG','Singapore','+65'],['AU','Australia','+61'],['CA','Canada','+1'],['DE','Germany','+49'],['FR','France','+33'],['JP','Japan','+81'],['CN','China','+86'],['BR','Brazil','+55'],['ZA','South Africa','+27'],['NL','Netherlands','+31'],['SA','Saudi Arabia','+966'],['ID','Indonesia','+62'],['MY','Malaysia','+60'],['NZ','New Zealand','+64'],['IE','Ireland','+353'],['ES','Spain','+34'],['IT','Italy','+39'],['MX','Mexico','+52'],['KR','South Korea','+82'],['LK','Sri Lanka','+94'],['NP','Nepal','+977'],['BD','Bangladesh','+880'],['PK','Pakistan','+92']];
const PhoneInput = React.forwardRef<HTMLInputElement, PhoneInputProps>(function PhoneInput(props, ref) {
  const { t: tr } = useLocale();
  var list = (props.countries || COUNTRIES).map(function (c) { return { value: c[0], label: c[1], meta: c[2], dial: c[2] }; });
  var cS = useControlled(props.country, props.defaultCountry || 'IN', props.onCountryChange);
  var nS = useControlled(props.value, props.defaultValue || '', props.onChange);
  var cur = list.filter(function (c) { return c.value === cS[0]; })[0] || list[0];
  var anchor = useRef(null), oS = useState(false), open = oS[0], setOpen = oS[1], qS = useState(''), aS = useState(0), uid = useId(), id = props.id || uid;
  useDismiss(anchor, open, function () { setOpen(false); qS[1](''); }, function () { return anchor.current && anchor.current.querySelector('.fd-phone-cc'); });
  var shown = filterOpts(list, qS[0]).concat(qS[0] ? list.filter(function (c) { return c.dial.indexOf(qS[0].replace(/^\+?/, '+')) === 0 && textOf(c).toLowerCase().indexOf(qS[0].toLowerCase()) === -1; }) : []);
  return h(Field, { label: props.label, hint: props.hint, error: props.error, required: props.required, className: props.className, style: props.style, id: id }, function () {
    return h('div', { ref: anchor, className: 'fd-anchor', style: { display: 'flex', width: '100%' }, onBlur: blurOut(props.onBlur) },
      h('div', { className: cx('fd-input fd-input--pre', props.disabled && 'fd-input--disabled', props.size === 'sm' && 'fd-input--sm', props.error && 'fd-input--invalid'), style: { flex: 1 } },
        h('button', { type: 'button', className: 'fd-addon fd-addon--pre fd-phone-cc', 'aria-label': tr('Country code: {name} {code}', { name: cur.label, code: cur.value + ' ' + cur.dial }), 'aria-haspopup': 'listbox', 'aria-expanded': open ? 'true' : 'false', disabled: props.disabled || props.readOnly, onClick: function () { setOpen(!open); } }, h('span', { className: 'fd-phone-iso' }, cur.value), ' ', cur.dial, h(Icon, { name: 'chevronDown', size: 13, strokeWidth: 2.4 })),
        h('input', attrs(props, { ref: ref, id: id, type: 'tel', inputMode: 'tel', autoComplete: 'tel-national', value: nS[0], placeholder: props.placeholder || '98765 43210', 'aria-invalid': props.error ? 'true' : undefined, 'aria-required': props.required ? 'true' : undefined, disabled: props.disabled, readOnly: props.readOnly, onChange: function (e) { nS[1](e.target.value.replace(/[^\d\s()-]/g, '')); } }, ['style', 'onBlur']))),
      open && h(Floating, { anchor: anchor }, h('div', { className: 'fd-float fd-pop', style: { width: 300 } },
        h('div', { className: 'fd-pop-search' }, h(Icon, { name: 'search', size: 16 }), h('input', { autoFocus: true, type: 'text', value: qS[0], placeholder: tr('Country or code'), 'aria-label': tr('Search countries'), onChange: function (e) { qS[1](e.target.value); aS[1](0); },
          onKeyDown: function (e) { if (e.key === 'ArrowDown') { e.preventDefault(); aS[1](moveActive(shown, aS[0], 1)); } if (e.key === 'ArrowUp') { e.preventDefault(); aS[1](moveActive(shown, aS[0], -1)); } if (e.key === 'Enter' && shown[aS[0]]) { e.preventDefault(); cS[1](shown[aS[0]].value); setOpen(false); qS[1](''); } if (e.key === 'Escape') setOpen(false); } })),
        h(OptionList, { options: shown, idBase: id + '-cc', active: aS[0], setActive: aS[1], isSelected: function (o) { return o.value === cS[0]; }, onPick: function (o) { cS[1](o.value); setOpen(false); qS[1](''); }, query: qS[0], maxHeight: 240 }))));
  });
});
/* CurrencyInput: locale-formatted amount with currency symbol prefix and code suffix */
const CurrencyInput = React.forwardRef<HTMLInputElement, CurrencyInputProps>(function CurrencyInput(props, ref) {
  const { locale: ctxLocale } = useLocale();
  var cur = props.currency || 'INR', loc = props.locale || undefined;
  var st = useControlled(props.value, props.defaultValue === undefined ? null : props.defaultValue, props.onChange);
  var fS = useState(false), focus = fS[0];
  var sym = (function () { try { return (0).toLocaleString(loc, { style: 'currency', currency: cur, maximumFractionDigits: 0 }).replace(/[\d\s.,]/g, ''); } catch (e) { return cur; } })();
  var shown = st[0] === null || st[0] === '' ? '' : (focus ? String(st[0]) : Number(st[0]).toLocaleString(loc, { minimumFractionDigits: props.decimals === undefined ? 0 : props.decimals, maximumFractionDigits: props.decimals === undefined ? 2 : props.decimals }));
  return h(Field, { id: props.id, label: props.label, hint: props.hint, error: props.error, required: props.required, className: props.className, style: props.style }, function (id) {
    return h(Fragment, null, inputShell({ prefix: sym, suffixAddon: props.showCode === false ? null : cur, size: props.size, error: props.error, disabled: props.disabled },
      h('input', attrs(props, { ref: ref, id: props.id || id, type: 'text', inputMode: 'decimal', value: shown, placeholder: props.placeholder || '0', 'aria-invalid': props.error ? 'true' : undefined, 'aria-required': props.required ? 'true' : undefined,
        disabled: props.disabled, readOnly: props.readOnly, 'data-fd-name': props.name, onFocus: function () { fS[1](true); }, onBlur: function () { fS[1](false); if (props.onBlur) props.onBlur(); },
        onChange: function (e) { var raw = e.target.value.replace(/[^\d.]/g, ''); if (raw === '') return st[1](null); if (/^\d*\.?\d*$/.test(raw)) st[1](/\.$/.test(raw) ? raw : Number(raw)); } }, ['style', 'name', 'form', 'onBlur']))), hidden(props, st[0] === null || st[0] === '' ? '' : Number(st[0])));
  });
});
/* Slider: fully custom (role=slider), pointer + keyboard, single or range */
const Slider = React.forwardRef<HTMLDivElement, any>(function Slider(props, ref) {
  const { t: tr } = useLocale();
  var min = props.min || 0, max = props.max === undefined ? 100 : props.max, step = props.step || 1;
  var range = Array.isArray(props.value !== undefined ? props.value : props.defaultValue);
  var st = useControlled(props.value, props.defaultValue === undefined ? min : props.defaultValue, props.onChange);
  var track = useRef(null), drag = useRef(-1);
  var vals = range ? st[0] : [st[0]];
  function snap(x) { return Math.min(max, Math.max(min, Math.round((x - min) / step) * step + min)); }
  function pct(v) { return ((v - min) / (max - min)) * 100; }
  function setIdx(i, v) { if (props.readOnly || props.disabled) return; if (!range) return st[1](snap(v)); var next = vals.slice(); next[i] = snap(v); if (next[0] > next[1]) next = i === 0 ? [next[1], next[1]] : [next[0], next[0]]; st[1](next); }
  function fromEvent(e) { var r = track.current.getBoundingClientRect(); var x = (e.clientX - r.left) / r.width; return min + (isRtl(track.current) ? 1 - x : x) * (max - min); }
  function down(e) { if (props.disabled || props.readOnly) return; var v = fromEvent(e); var i = range ? (Math.abs(v - vals[0]) <= Math.abs(v - vals[1]) ? 0 : 1) : 0; drag.current = i; setIdx(i, v); e.currentTarget.setPointerCapture && e.currentTarget.setPointerCapture(e.pointerId); }
  function move(e) { if (drag.current >= 0) setIdx(drag.current, fromEvent(e)); }
  function up() { drag.current = -1; }
  var lo = range ? pct(vals[0]) : 0, hi = pct(vals[range ? 1 : 0]);
  var slider = h('div', attrs(props, { className: cx('fd-slider', props.disabled && 'fd-slider--disabled', props.className), onBlur: blurOut(props.onBlur) }, ['aria-label', 'name', 'form', 'onBlur']), props.iconStart && ic(props.iconStart, 18),
    h('div', { ref: track, className: 'fd-slider-track', onPointerDown: down, onPointerMove: move, onPointerUp: up, onPointerCancel: up },
      h('div', { className: 'fd-slider-rail' }), h('div', { className: 'fd-slider-fill', style: { insetInlineStart: lo + '%', width: (hi - lo) + '%' } }),
      vals.map(function (v, i) {
        return h('div', { key: i, ref: i === 0 ? ref : undefined, role: 'slider', tabIndex: props.disabled ? -1 : 0, className: 'fd-slider-thumb', style: { insetInlineStart: pct(v) + '%' }, 'aria-label': range ? (props.label || tr('Value')) + (i ? ' maximum' : ' minimum') : props.label, 'aria-valuemin': min, 'aria-valuemax': max, 'aria-valuenow': v, 'aria-valuetext': props.format ? props.format(v) : undefined, 'aria-disabled': props.disabled ? 'true' : undefined, 'aria-readonly': props.readOnly ? 'true' : undefined, 'aria-invalid': props.error ? 'true' : undefined, 'data-fd-name': i === 0 ? props.name : undefined,
          onKeyDown: function (e) { var fwd = isRtl(e.currentTarget) ? -step : step; var d = { ArrowRight: fwd, ArrowUp: step, ArrowLeft: -fwd, ArrowDown: -step, PageUp: step * 10, PageDown: -step * 10 }[e.key]; if (d) { e.preventDefault(); setIdx(i, v + d); } if (e.key === 'Home') setIdx(i, min); if (e.key === 'End') setIdx(i, max); } },
          props.showValue && h('span', { className: 'fd-slider-tip' }, props.format ? props.format(v) : v));
      })),
    props.iconEnd && ic(props.iconEnd, 20), hidden(props, vals));
  if (!props.error && !props.hint) return slider;
  return h('div', { className: 'fd-choice-field' }, slider, h(FieldMessage, { error: props.error, hint: props.hint }));
});

const TypedSlider = Slider as <V extends number | [number, number] = number>(props: SliderProps<V> & { ref?: React.Ref<HTMLDivElement> }) => React.ReactElement | null;

export { Autocomplete, COUNTRIES, Combobox, CurrencyInput, InputOTP, MultiSelect, NumberInput, OptionList, PhoneInput, Select, TypedSlider as Slider, TagInput, TimePicker, filterOpts, highlight, moveActive, norm, textOf };
