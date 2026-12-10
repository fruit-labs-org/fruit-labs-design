'use client';
import * as React from 'react';
import type { AspectRatioProps, CollapsibleProps, ContainerProps, GridProps, HeadingProps, ScrollAreaProps, StackProps, TextProps } from './types';
import { Icon } from './icons';
import { attrs, cx, rest, useControlled } from './utils';

// Element creation is left loose; the public prop types live in types.ts.
const h: any = React.createElement;
const useId = React.useId || function () { const r = React.useRef('fd' + Math.random().toString(36).slice(2, 8)); return r.current; };

/* ---------- Layout & typography ---------- */
var SP = { 0: 0, 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 8: 32, 10: 40, 14: 56, 16: 64 };
function gapOf(g) { return typeof g === 'number' && SP[g] !== undefined ? SP[g] : g; }
const Stack = React.forwardRef<HTMLElement, StackProps>(function Stack(props, ref) {
  var o = rest(props, ['direction', 'gap', 'align', 'justify', 'wrap', 'as', 'className', 'style']);
  o.className = cx('fd-stack', props.className);
  o.style = Object.assign({ display: 'flex', flexDirection: props.direction === 'row' ? 'row' : 'column', gap: gapOf(props.gap === undefined ? 4 : props.gap), alignItems: props.align, justifyContent: props.justify, flexWrap: props.wrap ? 'wrap' : undefined }, props.style);
  o.ref = ref;
  return h(props.as || 'div', o, props.children);
});
const Grid = React.forwardRef<HTMLElement, GridProps>(function Grid(props, ref) {
  var o = rest(props, ['columns', 'min', 'gap', 'as', 'className', 'style']);
  o.className = cx('fd-grid', props.className);
  o.style = Object.assign({ display: 'grid', gap: gapOf(props.gap === undefined ? 6 : props.gap), gridTemplateColumns: props.min ? 'repeat(auto-fill, minmax(' + props.min + 'px, 1fr))' : 'repeat(' + (props.columns || 3) + ', minmax(0, 1fr))' }, props.style);
  o.ref = ref;
  return h(props.as || 'div', o, props.children);
});
const Container = React.forwardRef<HTMLElement, ContainerProps>(function Container(props, ref) { return h(props.as || 'div', attrs(props, { ref: ref, className: cx('fd-container', props.className), style: Object.assign({ maxWidth: props.width || 1200 }, props.style) }), props.children); });
const Heading = React.forwardRef<HTMLHeadingElement, HeadingProps>(function Heading(props, ref) { var lv = props.level || 2, size = props.size || ({ 1: 'large-title', 2: 'title-1', 3: 'title-2', 4: 'title-3', 5: 'headline', 6: 'headline' })[lv]; return h('h' + lv, attrs(props, { ref: ref, className: cx('fd-heading', size, props.className) }), props.children); });
const Text = React.forwardRef<HTMLElement, TextProps>(function Text(props, ref) { var o = rest(props, ['size', 'tone', 'weight', 'as', 'className', 'style']); o.className = cx('fd-text', props.size || 'subhead', props.tone && 'fd-text--' + props.tone, props.className); o.style = Object.assign({ fontWeight: props.weight }, props.style); o.ref = ref;
  return h(props.as || 'p', o, props.children); });
const AspectRatio = React.forwardRef<HTMLDivElement, AspectRatioProps>(function AspectRatio(props, ref) { return h('div', attrs(props, { ref: ref, className: cx('fd-ratio', props.className), style: Object.assign({ aspectRatio: String(props.ratio || 16 / 9) }, props.style) }), props.children); });
const ScrollArea = React.forwardRef<HTMLDivElement, ScrollAreaProps>(function ScrollArea(props, ref) { return h('div', attrs(props, { ref: ref, className: cx('fd-scroll', props.className), tabIndex: 0, role: 'region', 'aria-label': props.label, style: Object.assign({ maxHeight: props.maxHeight || 240 }, props.style) }), props.children); });
const Collapsible = React.forwardRef<HTMLDivElement, CollapsibleProps>(function Collapsible(props, ref) {
  var st = useControlled(props.open, !!props.defaultOpen, props.onOpenChange), id = useId();
  return h('div', attrs(props, { ref: ref, className: cx('fd-collapsible', props.className) }, ['title', 'id']),
    h('button', { type: 'button', className: 'fd-collapse-trigger', 'aria-expanded': st[0] ? 'true' : 'false', 'aria-controls': id, onClick: function () { st[1](!st[0]); } }, h('span', null, props.title), h(Icon, { name: 'chevronDown', size: 14, strokeWidth: 2.4, style: { transform: st[0] ? 'rotate(180deg)' : 'none', transition: 'transform .2s' } })),
    st[0] && h('div', { id: id, className: 'fd-collapse-body' }, props.children));
});

export { AspectRatio, Collapsible, Container, Grid, Heading, SP, ScrollArea, Stack, Text, gapOf };
