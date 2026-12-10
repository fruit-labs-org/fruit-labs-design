'use client';
import * as React from 'react';
import { useLocale } from './locale';
import type { CheckboxProps, ChipProps, RadioGroupProps, RadioProps, SegmentedControlProps, SwitchProps } from './types';
import { Icon, ic } from './icons';
import { attrs, cx, mergeRefs, rest, useControlled, need } from './utils';

import { blurOut, hidden } from './control';

// Element creation is left loose; the public prop types live in types.ts.
const h: any = React.createElement;
const useEffect = React.useEffect;
const useRef = React.useRef;
const useId = React.useId || function () { const r = React.useRef('fd' + Math.random().toString(36).slice(2, 8)); return r.current; };

/* ---------- Selection ---------- */
function FieldMessage(props: any) {
  if (props.error) return h('span', { id: props.id, className: 'fd-field-help fd-field-help--error', role: 'alert' }, h(Icon, { name: 'warning', size: 14 }), props.error);
  if (props.hint) return h('span', { id: props.id, className: 'fd-field-help' }, props.hint);
  return null;
}
const Switch = React.forwardRef<HTMLButtonElement, SwitchProps>(function Switch(props, ref) {
  var st = useControlled(props.checked, !!props.defaultChecked, props.onChange), mid = useId();
  var msg = props.error || props.hint;
  var btn = h('button', attrs(props, { ref: ref, type: 'button', role: 'switch', 'aria-checked': st[0] ? 'true' : 'false', 'aria-label': props.label && !props.showLabel ? props.label : undefined,
    'aria-invalid': props.error ? 'true' : undefined, 'aria-required': props.required ? 'true' : undefined, 'aria-describedby': msg ? mid : undefined,
    id: props.id, 'data-fd-name': props.name, 'aria-readonly': props.readOnly ? 'true' : undefined, disabled: props.disabled, className: cx('fd-switch', props.error && 'fd-switch--invalid', !msg && props.className), onClick: function () { if (!props.readOnly) st[1](!st[0]); }, onBlur: props.onBlur }, ['name', 'form', 'onBlur']), h('span', null));
  var core = props.label && props.showLabel ? h('label', { className: 'fd-switch-row' }, btn, h('span', null, props.label, props.required && h('span', { className: 'fd-req', 'aria-hidden': 'true' }, ' *'))) : btn;
  var value = st[0] ? hidden(props, 'on') : null;
  if (!msg) return value ? h(React.Fragment, null, core, value) : core;
  return h('div', { className: cx('fd-choice-field', props.className) }, core, h(FieldMessage, { id: mid, error: props.error, hint: props.hint }), value);
});
const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(props, ref) {
  var box_ = useRef(null), mid = useId();
  var st = useControlled(props.checked, !!props.defaultChecked, props.onChange);
  useEffect(function () { if (box_.current) box_.current.indeterminate = !!props.indeterminate; }, [props.indeterminate]);
  var msg = props.error || props.hint;
  var box = h('label', { className: cx('fd-check', props.error && 'fd-check--invalid', !msg && props.className) },
    h('input', attrs(props, { ref: mergeRefs(box_, ref), type: 'checkbox', checked: st[0], disabled: props.disabled, name: props.name, required: props.required, 'aria-label': props.children ? undefined : props.label,
      'aria-invalid': props.error ? 'true' : undefined, 'aria-describedby': msg ? mid : undefined, 'aria-readonly': props.readOnly ? 'true' : undefined, onClick: props.readOnly ? function (e: any) { e.preventDefault(); } : undefined, onChange: function (e) { if (!props.readOnly) st[1](e.target.checked); } }, ['readOnly'])),
    h('span', null, (st[0] || props.indeterminate) && h(Icon, { name: props.indeterminate ? 'minus' : 'check', size: 14, strokeWidth: 3 })),
    props.children && h('span', null, props.children, props.required && h('span', { className: 'fd-req', 'aria-hidden': 'true' }, ' *')));
  if (!msg) return box;
  return h('div', { className: cx('fd-choice-field', props.className) }, box, h(FieldMessage, { id: mid, error: props.error, hint: props.hint }));
});
const Radio = React.forwardRef<HTMLInputElement, RadioProps>(function Radio(props, ref) {
  return h('label', { className: cx('fd-radio', props.invalid && 'fd-radio--invalid', props.className) },
    h('input', attrs(props, { ref: ref, type: 'radio', name: props.name, value: props.value, checked: props.checked, defaultChecked: props.defaultChecked, disabled: props.disabled, 'aria-invalid': props.invalid ? 'true' : undefined, onChange: props.onChange })),
    h('span', null), props.children);
});
const RadioGroup = React.forwardRef<HTMLFieldSetElement, RadioGroupProps>(function RadioGroup(props, ref) {
  var name = useId(), mid = useId();
  var st = useControlled(props.value, props.defaultValue, props.onChange);
  var msg = props.error || props.hint;
  return h('fieldset', attrs(props, { ref: ref, role: 'radiogroup', className: cx('fd-radio-group', props.error && 'fd-radio-group--invalid', props.className), 'aria-invalid': props.error ? 'true' : undefined, 'aria-required': props.required ? 'true' : undefined, 'aria-describedby': msg ? mid : undefined }, ['name']),
    props.label && h('legend', null, props.label, props.required && h('span', { className: 'fd-req', 'aria-hidden': 'true' }, ' *'), props.optional && h('span', { className: 'fd-opt' }, ' (optional)')),
    h('div', { className: 'fd-radio-options', style: props.inline ? { flexDirection: 'row', flexWrap: 'wrap', gap: 20 } : null },
      (props.options || []).map(function (o) {
        var opt = typeof o === 'string' ? { value: o, label: o } : o;
        return h(Radio, { key: opt.value, name: props.name || name, value: opt.value, checked: st[0] === opt.value, disabled: opt.disabled, invalid: !!props.error, onChange: function () { st[1](opt.value); } }, opt.label);
      })),
    h(FieldMessage, { id: mid, error: props.error, hint: props.hint }));
});
const SegmentedControl = React.forwardRef<HTMLDivElement, SegmentedControlProps>(function SegmentedControl(props, ref) {
  need('SegmentedControl', 'options', props.options);
  var options: any[] = props.options || [];
  var st = useControlled(props.value, props.defaultValue !== undefined ? props.defaultValue : (options[0] && (options[0].value || options[0])), props.onChange);
  return h('div', attrs(props, { ref: ref, className: cx('fd-seg', props.className), role: 'group', 'aria-label': props.label }),
    options.map(function (o) {
      var opt = typeof o === 'string' ? { value: o, label: o } : o;
      return h('button', { key: opt.value, type: 'button', 'aria-pressed': st[0] === opt.value ? 'true' : 'false', onClick: function () { st[1](opt.value); } }, opt.icon ? ic(opt.icon, 15) : null, opt.label);
    }));
});
const Chip = React.forwardRef<HTMLButtonElement, ChipProps>(function Chip(props, ref) {
  const { t: tr } = useLocale();
  var o = rest(props, ['selected', 'icon', 'onRemove', 'variant', 'className']);
  o.type = 'button'; o.className = cx('fd-chip', props.variant === 'dashed' && 'fd-chip--dashed', props.className);
  if (props.selected !== undefined) o['aria-pressed'] = props.selected ? 'true' : 'false';
  o.ref = ref;
  return h('button', o, props.selected ? h(Icon, { name: 'check', size: 14, strokeWidth: 2.6 }) : props.icon && ic(props.icon, 14), props.children,
    props.onRemove && h('span', { className: 'fd-chip-remove', role: 'button', tabIndex: 0, 'aria-label': tr('Remove'), onClick: function (e) { e.stopPropagation(); props.onRemove(); } }, h(Icon, { name: 'xmark', size: 12, strokeWidth: 2.6 })));
});

export { Checkbox, Chip, FieldMessage, Radio, RadioGroup, SegmentedControl, Switch };
