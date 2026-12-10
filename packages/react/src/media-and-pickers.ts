'use client';
import * as React from 'react';
import { useLocale, isRtl } from './locale';
import type { CarouselProps, ColorPickerProps, RatingProps, TreeViewProps } from './types';
import { IconButton } from './actions';
import { Field, inputShell } from './fields';
import { Icon, PATHS, ic } from './icons';
import { attrs, cx, useControlled } from './utils';

import { blurOut, hidden } from './control';
import { FieldMessage } from './selection';

// Element creation is left loose; the public prop types live in types.ts.
const h: any = React.createElement;
const useState = React.useState;
const useEffect = React.useEffect;
const Fragment = React.Fragment;

/* ---------- Media & pickers ---------- */
const Carousel = React.forwardRef<HTMLElement, CarouselProps>(function Carousel(props, ref) {
  const { t: tr } = useLocale();
  var slides = React.Children.toArray(props.children), n = slides.length;
  var st = useControlled(props.index, props.defaultIndex || 0, props.onIndexChange);
  var i = st[0];
  return h('section', attrs(props, { ref: ref, className: cx('fd-carousel', props.className), 'aria-roledescription': 'carousel', 'aria-label': props.label || tr('Carousel') }),
    h('div', { className: 'fd-carousel-track', style: { transform: 'translateX(calc(' + (-i * 100) + '% * var(--fd-dir, 1)))' } }, slides.map(function (s, k) { return h('div', { key: k, className: 'fd-carousel-slide', role: 'group', 'aria-roledescription': 'slide', 'aria-label': (k + 1) + ' of ' + n, 'aria-hidden': k !== i ? 'true' : undefined }, s); })),
    n > 1 && h(Fragment, null,
      h(IconButton, { icon: 'chevronLeft', label: tr('Previous slide'), variant: 'glass', size: 'sm', className: 'fd-carousel-prev', disabled: !props.loop && i === 0, onClick: function () { st[1]((i - 1 + n) % n); } }),
      h(IconButton, { icon: 'chevronRight', label: tr('Next slide'), variant: 'glass', size: 'sm', className: 'fd-carousel-next', disabled: !props.loop && i === n - 1, onClick: function () { st[1]((i + 1) % n); } }),
      h('div', { className: 'fd-carousel-dots' }, slides.map(function (_, k) { return h('button', { key: k, type: 'button', 'aria-label': tr('Go to slide {n}', { n: k + 1 }), 'aria-current': k === i ? 'true' : undefined, onClick: function () { st[1](k); } }); }))));
});
const Rating = React.forwardRef<HTMLDivElement, RatingProps>(function Rating(props, ref) {
  const { t: tr } = useLocale();
  var max = props.max || 5, st = useControlled(props.value, props.defaultValue || 0, props.onChange), hov = useState(0);
  var shown = hov[0] || st[0];
  var fixed = props.readOnly || props.disabled;
  var stars = h('div', attrs(props, { ref: ref, className: cx('fd-rating', props.className), role: props.readOnly ? 'img' : 'radiogroup', 'aria-label': (props.label || tr('Rating')) + (props.readOnly ? ': ' + st[0] + ' of ' + max : ''), onMouseLeave: function () { hov[1](0); }, onBlur: blurOut(props.onBlur), 'data-fd-name': props.name, 'aria-invalid': props.error ? 'true' : undefined, 'aria-required': props.required ? 'true' : undefined }, ['name', 'form', 'onBlur']),
    Array.from({ length: max }, function (_, k) {
      var n = k + 1, on = n <= Math.round(shown);
      var star = h('svg', { width: props.size || 22, height: props.size || 22, viewBox: '0 0 24 24', 'aria-hidden': 'true' }, h('path', { d: PATHS.star, fill: on ? 'var(--fd-fruit-mango)' : 'none', stroke: on ? 'var(--fd-fruit-mango)' : 'var(--fd-label-3)', strokeWidth: 1.8, strokeLinejoin: 'round' }));
      if (props.readOnly) return h('span', { key: k }, star);
      return h('button', { key: k, type: 'button', role: 'radio', 'aria-checked': st[0] === n ? 'true' : 'false', 'aria-label': n + ' star' + (n > 1 ? 's' : ''), className: 'fd-rating-star', disabled: props.disabled, onMouseEnter: function () { hov[1](n); }, onClick: function () { st[1](props.clearable && st[0] === n ? 0 : n); } }, star);
    }), props.showValue && h('span', { className: 'fd-rating-val' }, st[0] ? st[0].toFixed(1) : '—'), hidden(props, st[0] || ''));
  if (!props.error && !props.hint) return stars;
  return h('div', { className: 'fd-choice-field' }, stars, h(FieldMessage, { error: props.error, hint: props.hint }));
});
var DEFAULT_SWATCHES = ['#E5243B', '#F07A00', '#F5B400', '#22A34A', '#0E9F8E', '#0EA5E9', '#0A66FF', '#7A4DFF', '#E0306E', '#1C1C1F', '#76767E', '#FFFFFF'];
const ColorPicker = React.forwardRef<HTMLInputElement, ColorPickerProps>(function ColorPicker(props, ref) {
  const { t: tr } = useLocale();
  var st = useControlled(props.value, props.defaultValue || '#0A66FF', props.onChange);
  var txt = useState(st[0]); useEffect(function () { txt[1](st[0]); }, [st[0]]);
  var sw = props.swatches || DEFAULT_SWATCHES;
  var locked = props.readOnly || props.disabled;
  return h(Field, { id: props.id, label: props.label, hint: props.hint, error: props.error, required: props.required, className: props.className, style: props.style }, function (id) {
    return h('div', { className: 'fd-colorpicker', onBlur: blurOut(props.onBlur) }, hidden(props, st[0]),
      h('div', { className: 'fd-swatches', role: 'radiogroup', 'aria-label': props.label || tr('Color') }, sw.map(function (c) { var on = c.toLowerCase() === String(st[0]).toLowerCase(); return h('button', { key: c, type: 'button', role: 'radio', 'aria-checked': on ? 'true' : 'false', 'aria-label': c, className: cx('fd-swatch', on && 'fd-swatch--on'), style: { background: c }, disabled: props.disabled, onClick: function () { if (!locked) st[1](c); } }); })),
      inputShell({ size: 'sm', error: props.error, disabled: props.disabled, prefix: h('span', { className: 'fd-swatch-dot', style: { background: st[0] } }) },
        h('input', attrs(props, { ref: ref, id: props.id || id, type: 'text', value: txt[0], 'aria-label': tr('Hex color'), maxLength: 7, disabled: props.disabled, readOnly: props.readOnly, 'data-fd-name': props.name, 'aria-invalid': props.error ? 'true' : undefined, onChange: function (e) { txt[1](e.target.value); if (/^#[0-9a-fA-F]{6}$/.test(e.target.value)) st[1](e.target.value); } }, ['style', 'title', 'name', 'form', 'onBlur', 'readOnly']))));
  });
});
const TreeView = React.forwardRef<HTMLUListElement, TreeViewProps>(function TreeView(props, ref) {
  const { t: tr } = useLocale();
  var st = useControlled(props.expanded, props.defaultExpanded || [], props.onExpandedChange);
  var sel = useControlled(props.selected, props.defaultSelected, props.onSelect);
  function node(n, depth) {
    var kids = n.children && n.children.length, open = st[0].indexOf(n.id) !== -1, on = sel[0] === n.id;
    return h('li', { key: n.id, role: 'treeitem', 'aria-expanded': kids ? (open ? 'true' : 'false') : undefined, 'aria-selected': on ? 'true' : 'false' },
      h('div', { className: cx('fd-tree-row', on && 'fd-tree-row--on'), style: { paddingInlineStart: 8 + depth * 18 }, tabIndex: 0,
        onClick: function () { sel[1](n.id); if (kids) st[1](open ? st[0].filter(function (x) { return x !== n.id; }) : st[0].concat([n.id])); },
        onKeyDown: function (e) { var fwd = isRtl(e.currentTarget) ? 'ArrowLeft' : 'ArrowRight', back = fwd === 'ArrowLeft' ? 'ArrowRight' : 'ArrowLeft'; if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.currentTarget.click(); } if (e.key === fwd && kids && !open) st[1](st[0].concat([n.id])); if (e.key === back && open) st[1](st[0].filter(function (x) { return x !== n.id; })); } },
        h('span', { className: 'fd-tree-caret', style: { visibility: kids ? 'visible' : 'hidden', transform: open ? 'rotate(90deg)' : 'none' } }, h(Icon, { name: 'chevronRight', size: 13, strokeWidth: 2.6 })),
        ic(n.icon || (kids ? 'folder' : 'file'), 16), h('span', { className: 'fd-tree-label' }, n.label), n.meta && h('span', { className: 'fd-tree-meta' }, n.meta)),
      kids && open && h('ul', { role: 'group' }, n.children.map(function (c) { return node(c, depth + 1); })));
  }
  return h('ul', attrs(props, { ref: ref, role: 'tree', 'aria-label': props.label || tr('Tree'), className: cx('fd-tree', props.className) }), (props.items || []).map(function (n) { return node(n, 0); }));
});

export { Carousel, ColorPicker, DEFAULT_SWATCHES, Rating, TreeView };
