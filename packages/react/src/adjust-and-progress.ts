'use client';
import * as React from 'react';
import { useLocale } from './locale';
import type { ProgressProps, ProgressRingProps, StepperProps } from './types';
import { Icon } from './icons';
import { attrs, cx, useControlled } from './utils';

// Element creation is left loose; the public prop types live in types.ts.
const h: any = React.createElement;

/* ---------- Adjust & progress ---------- */
const Stepper = React.forwardRef<HTMLDivElement, StepperProps>(function Stepper(props, ref) {
  const { t: tr } = useLocale();
  var min = props.min === undefined ? -Infinity : props.min, max = props.max === undefined ? Infinity : props.max, step = props.step || 1;
  var st = useControlled(props.value, props.defaultValue || 0, props.onChange);
  return h('div', attrs(props, { ref: ref, className: cx('fd-stepper', props.className), role: 'group', 'aria-label': props.label }),
    h('button', { type: 'button', 'aria-label': tr('Decrease'), disabled: st[0] - step < min, onClick: function () { st[1](st[0] - step); } }, h(Icon, { name: 'minus', size: 18, strokeWidth: 2.4 })),
    props.showValue ? h('output', { 'aria-live': 'polite' }, st[0]) : h('i', null),
    h('button', { type: 'button', 'aria-label': tr('Increase'), disabled: st[0] + step > max, onClick: function () { st[1](st[0] + step); } }, h(Icon, { name: 'plus', size: 18, strokeWidth: 2.4 })));
});
const Progress = React.forwardRef<HTMLDivElement, ProgressProps>(function Progress(props, ref) {
  const { t: tr } = useLocale();
  var ind = props.value === undefined || props.value === null;
  return h('div', attrs(props, { ref: ref, className: cx('fd-progress', props.className) }),
    h('div', { className: cx('fd-progress-track', ind && 'fd-progress-track--indeterminate'), role: 'progressbar', 'aria-label': props.label || props.ariaLabel || tr('Progress'), 'aria-valuenow': ind ? undefined : props.value, 'aria-valuemin': 0, 'aria-valuemax': 100 },
      h('div', { className: 'fd-progress-bar', style: ind ? null : { width: Math.max(0, Math.min(100, props.value)) + '%' } })),
    (props.label || props.showValue) && h('div', { className: 'fd-progress-meta' }, h('span', null, props.label), props.showValue && !ind && h('span', null, Math.round(props.value) + '%')));
});
const ProgressRing = React.forwardRef<SVGSVGElement, ProgressRingProps>(function ProgressRing(props, ref) {
  const { t: tr } = useLocale();
  var s = props.size || 44, sw = props.strokeWidth || 5, r = (s - sw) / 2, c = 2 * Math.PI * r, v = Math.max(0, Math.min(100, props.value || 0));
  return h('svg', attrs(props, { ref: ref, width: s, height: s, viewBox: '0 0 ' + s + ' ' + s, role: 'img', 'aria-label': (props.label || tr('Progress')) + ' ' + Math.round(v) + '%', className: props.className }),
    h('circle', { cx: s / 2, cy: s / 2, r: r, fill: 'none', stroke: 'var(--fd-fill-2)', strokeWidth: sw }),
    h('circle', { cx: s / 2, cy: s / 2, r: r, fill: 'none', stroke: 'var(--fd-accent)', strokeWidth: sw, strokeLinecap: 'round', strokeDasharray: (c * v / 100) + ' ' + c, transform: 'rotate(-90 ' + s / 2 + ' ' + s / 2 + ')' }));
});

export { Progress, ProgressRing, Stepper };
