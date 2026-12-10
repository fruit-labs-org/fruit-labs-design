'use client';
import * as React from 'react';
import type { ButtonGroupProps, ToggleGroupProps, ToggleProps } from './types';
import { ic } from './icons';
import { attrs, cx, useControlled } from './utils';

// Element creation is left loose; the public prop types live in types.ts.
const h: any = React.createElement;

/* ---------- Toggles & groups ---------- */
const Toggle = React.forwardRef<HTMLButtonElement, ToggleProps>(function Toggle(props, ref) {
  var st = useControlled(props.pressed, !!props.defaultPressed, props.onPressedChange);
  return h('button', attrs(props, { ref: ref, type: 'button', 'aria-pressed': st[0] ? 'true' : 'false', 'aria-label': props.label && !props.children ? props.label : undefined, disabled: props.disabled, className: cx('fd-toggle', props.size === 'sm' && 'fd-toggle--sm', props.className), onClick: function () { st[1](!st[0]); } }), props.icon && ic(props.icon, 17), props.children);
});
const ToggleGroup = React.forwardRef<HTMLDivElement, ToggleGroupProps>(function ToggleGroup(props, ref) {
  var multiple = props.type === 'multiple';
  var st = useControlled(props.value, props.defaultValue !== undefined ? props.defaultValue : (multiple ? [] : undefined), props.onChange);
  return h('div', attrs(props, { ref: ref, className: cx('fd-toggle-group', props.className), role: 'group', 'aria-label': props.label }), (props.items || []).map(function (it) {
    var on = multiple ? (st[0] || []).indexOf(it.value) !== -1 : st[0] === it.value;
    return h('button', { key: it.value, type: 'button', className: 'fd-toggle', 'aria-pressed': on ? 'true' : 'false', 'aria-label': it.label && !it.text ? it.label : undefined, disabled: it.disabled, title: it.label,
      onClick: function () { if (multiple) st[1](on ? st[0].filter(function (v) { return v !== it.value; }) : (st[0] || []).concat([it.value])); else st[1](on && props.allowEmpty ? '' : it.value); } }, it.icon && ic(it.icon, 17), it.text);
  }));
});
const ButtonGroup = React.forwardRef<HTMLDivElement, ButtonGroupProps>(function ButtonGroup(props, ref) { return h('div', attrs(props, { ref: ref, className: cx('fd-btn-group', props.attached && 'fd-btn-group--attached', props.className), role: 'group', 'aria-label': props.label }), props.children); });

export { ButtonGroup, Toggle, ToggleGroup };
