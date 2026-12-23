'use client';
import * as React from 'react';
import { useLocale } from './locale';
import type { BarChartProps, DonutChartProps, LineChartProps, SparklineProps } from './types';
import { Button } from './actions';
import { attrs, cx } from './utils';

// Element creation is left loose; the public prop types live in types.ts.
const h: any = React.createElement;
const useState = React.useState;
const useEffect = React.useEffect;
const useRef = React.useRef;

/* ---------- Charts (validated palette: --fd-chart-1..5; one axis; hover tooltips; legend for 2+ series; table view) ---------- */
var CHART = ['var(--fd-chart-1)', 'var(--fd-chart-2)', 'var(--fd-chart-3)', 'var(--fd-chart-4)', 'var(--fd-chart-5)'];
function niceMax(v) { if (v <= 0) return 1; var p = Math.pow(10, Math.floor(Math.log10(v))), n = v / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p; }
// A loop, not Math.max.apply, which overflows the stack on large series.
function maxOf(list) { var m = 0; for (var i = 0; i < list.length; i++) if (list[i] > m) m = list[i]; return m; }
/** Indexes worth drawing: the lowest and highest point of each pixel column, so long series keep their shape. */
function sample(data, columns) {
  var n = data.length, out = [], i; columns = Math.max(1, columns);
  if (n <= columns * 2) { for (i = 0; i < n; i++) out.push(i); return out; }
  var size = n / columns;
  for (var b = 0; b < columns; b++) {
    var from = Math.floor(b * size), to = Math.min(n, Math.floor((b + 1) * size)), lo = from, hi = from;
    for (i = from + 1; i < to; i++) { if (data[i] < data[lo]) lo = i; if (data[i] > data[hi]) hi = i; }
    if (b === 0 && lo !== 0 && hi !== 0) out.push(0);
    out.push(Math.min(lo, hi)); if (lo !== hi) out.push(Math.max(lo, hi));
  }
  if (out[out.length - 1] !== n - 1) out.push(n - 1);
  return out;
}
function fmtNum(v, f) { return f ? f(v) : (Math.abs(v) >= 1000 ? (v / 1000).toFixed(v % 1000 ? 1 : 0) + 'k' : String(v)); }
function ChartFrame(props: any) {
  const { t: tr } = useLocale();
  var t = useState(false);
  return h('figure', attrs(props, { ref: props.frameRef, className: cx('fd-chart', props.className) }, ['title']),
    (props.title || props.series.length > 1 || props.allowTable !== false) && h('figcaption', { className: 'fd-chart-head' },
      h('div', { style: { flex: 1, minWidth: 0 } }, props.title && h('div', { className: 'fd-chart-title' }, props.title), props.subtitle && h('div', { className: 'fd-chart-sub' }, props.subtitle)),
      props.series.length > 1 && h('ul', { className: 'fd-legend' }, props.series.map(function (s, i) { return h('li', { key: s.name }, h('span', { className: 'fd-legend-key', style: { background: s.color || CHART[i % 5] } }), s.name); })),
      props.allowTable !== false && h(Button, { variant: 'plain', size: 'sm', onClick: function () { t[1](!t[0]); }, 'aria-pressed': t[0] ? 'true' : 'false' }, t[0] ? tr('Chart') : tr('Table'))),
    t[0] ? h('div', { className: 'fd-table-scroll' }, h('table', { className: 'fd-table fd-table--compact' }, h('thead', null, h('tr', null, h('th', null, props.xLabel || ''), props.series.map(function (s) { return h('th', { key: s.name, className: 'fd-num' }, s.name); }))),
      h('tbody', null, props.labels.map(function (l, i) { return h('tr', { key: i }, h('td', null, l), props.series.map(function (s) { return h('td', { key: s.name, className: 'fd-num' }, fmtNum(s.data[i], props.format)); })); }))))
      : props.children);
}
function useWidth(ref, def) {
  var s = useState(def || 560);
  useEffect(function () { if (!ref.current || typeof ResizeObserver === 'undefined') return; var ro = new ResizeObserver(function (e) { s[1](Math.max(200, e[0].contentRect.width)); }); ro.observe(ref.current); return function () { ro.disconnect(); }; }, []);
  return s[0];
}
function axisTicks(max) { return [0, 0.25, 0.5, 0.75, 1].map(function (f) { return max * f; }); }
const BarChart = React.forwardRef<HTMLElement, BarChartProps>(function BarChart(props, ref) {
  const { t: tr } = useLocale();
  var plot = useRef(null), W = useWidth(plot, props.width), H = props.height || 240, L = 40, B = 26, T = 10;
  var series = props.series || [], labels = props.labels || [], hov = useState(null);
  var stacked = !!props.stacked, n = labels.length, k = series.length;
  var mx = niceMax(maxOf(labels.map(function (_, i) { return stacked ? series.reduce(function (a, s) { return a + (s.data[i] || 0); }, 0) : maxOf(series.map(function (s) { return s.data[i] || 0; })); })));
  var pw = W - L - 8, ph = H - B - T, band = pw / Math.max(1, n), gw = Math.min(band * 0.7, stacked ? 40 : 18 * k + 2 * (k - 1)), bw = stacked ? gw : (gw - 2 * (k - 1)) / k;
  function y(v) { return T + ph - (v / mx) * ph; }
  var bars = [];
  labels.forEach(function (lab, i) {
    var x0 = L + band * i + (band - gw) / 2, acc = 0;
    series.forEach(function (s, j) {
      var v = s.data[i] || 0, x = stacked ? x0 : x0 + j * (bw + 2), top = stacked ? y(acc + v) : y(v), bot = stacked ? y(acc) : y(0);
      var hgt = Math.max(0, bot - top - (stacked && j > 0 ? 2 : 0)), r = Math.min(4, bw / 2, hgt);
      var isTop = !stacked || j === k - 1;
      var d = isTop ? 'M' + x + ',' + (top + hgt) + 'V' + (top + r) + 'Q' + x + ',' + top + ' ' + (x + r) + ',' + top + 'H' + (x + bw - r) + 'Q' + (x + bw) + ',' + top + ' ' + (x + bw) + ',' + (top + r) + 'V' + (top + hgt) + 'Z' : 'M' + x + ',' + top + 'h' + bw + 'v' + hgt + 'h' + (-bw) + 'Z';
      bars.push(h('path', { key: i + '-' + j, d: d, fill: s.color || CHART[j % 5], opacity: hov[0] === null || hov[0] === i ? 1 : 0.45 }));
      acc += v;
    });
  });
  var tip = hov[0] !== null && h('div', { className: 'fd-chart-tip', style: { left: Math.min(W - 160, L + band * hov[0] + band / 2 + 8), top: 8 } }, h('b', null, labels[hov[0]]), series.map(function (s, j) { return h('div', { key: j }, h('span', { className: 'fd-legend-key', style: { background: s.color || CHART[j % 5] } }), s.name, h('span', { style: { marginInlineStart: 'auto', paddingInlineStart: 12, fontVariantNumeric: 'tabular-nums' } }, fmtNum(s.data[hov[0]], props.format))); }));
  return h(ChartFrame, Object.assign({}, props, { frameRef: ref, series: series, labels: labels }), h('div', { ref: plot, style: { position: 'relative' } },
    h('svg', { width: '100%', height: H, viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': props.title || tr('Bar chart') },
      axisTicks(mx).map(function (tk, i) { return h('g', { key: i }, h('line', { x1: L, x2: W - 8, y1: y(tk), y2: y(tk), stroke: 'var(--fd-separator)', strokeDasharray: i ? '2 4' : undefined }), h('text', { x: L - 8, y: y(tk) + 4, textAnchor: 'end', fontSize: 11, fill: 'var(--fd-label-2)' }, fmtNum(tk, props.format))); }),
      bars,
      labels.map(function (lab, i) { return h('text', { key: i, x: L + band * i + band / 2, y: H - 8, textAnchor: 'middle', fontSize: 11, fill: 'var(--fd-label-2)' }, lab); }),
      labels.map(function (lab, i) { return h('rect', { key: 'hit' + i, x: L + band * i, y: T, width: band, height: ph, fill: 'transparent', onMouseEnter: function () { hov[1](i); }, onMouseLeave: function () { hov[1](null); } }); })), tip));
});
const LineChart = React.forwardRef<HTMLElement, LineChartProps>(function LineChart(props, ref) {
  const { t: tr } = useLocale();
  var plot = useRef(null), W = useWidth(plot, props.width), H = props.height || 240, L = 40, B = 26, T = 12, R = 12;
  var series = props.series || [], labels = props.labels || [], hov = useState(null), n = labels.length;
  var mx = niceMax(maxOf(series.map(function (s) { return maxOf(s.data); })));
  var pw = W - L - R, ph = H - B - T;
  function x(i) { return L + (n > 1 ? (pw * i) / (n - 1) : pw / 2); } function y(v) { return T + ph - (v / mx) * ph; }
  var tip = hov[0] !== null && h('div', { className: 'fd-chart-tip', style: { left: Math.min(W - 160, x(hov[0]) + 10), top: 8 } }, h('b', null, labels[hov[0]]), series.map(function (s, j) { return h('div', { key: j }, h('span', { className: 'fd-legend-key', style: { background: s.color || CHART[j % 5] } }), s.name, h('span', { style: { marginInlineStart: 'auto', paddingInlineStart: 12, fontVariantNumeric: 'tabular-nums' } }, fmtNum(s.data[hov[0]], props.format))); }));
  return h(ChartFrame, Object.assign({}, props, { frameRef: ref, series: series, labels: labels }), h('div', { ref: plot, style: { position: 'relative' } },
    h('svg', { width: '100%', height: H, viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': props.title || tr('Line chart'), onMouseLeave: function () { hov[1](null); },
      onMouseMove: function (e) { var r = e.currentTarget.getBoundingClientRect(); var px = (e.clientX - r.left) * (W / r.width); var i = Math.round(((px - L) / pw) * (n - 1)); hov[1](Math.max(0, Math.min(n - 1, i))); } },
      axisTicks(mx).map(function (tk, i) { return h('g', { key: i }, h('line', { x1: L, x2: W - R, y1: y(tk), y2: y(tk), stroke: 'var(--fd-separator)', strokeDasharray: i ? '2 4' : undefined }), h('text', { x: L - 8, y: y(tk) + 4, textAnchor: 'end', fontSize: 11, fill: 'var(--fd-label-2)' }, fmtNum(tk, props.format))); }),
      labels.map(function (lab, i) { return (n <= 12 || i % Math.ceil(n / 8) === 0) && h('text', { key: i, x: x(i), y: H - 8, textAnchor: 'middle', fontSize: 11, fill: 'var(--fd-label-2)' }, lab); }),
      hov[0] !== null && h('line', { x1: x(hov[0]), x2: x(hov[0]), y1: T, y2: T + ph, stroke: 'var(--fd-label-3)', strokeDasharray: '3 3' }),
      series.map(function (s, j) {
        var c = s.color || CHART[j % 5], pts = sample(s.data, Math.ceil(pw)).map(function (i) { return x(i) + ',' + y(s.data[i]); }).join(' L');
        return h('g', { key: j }, props.area && series.length === 1 && h('path', { d: 'M' + pts + ' L' + x(n - 1) + ',' + y(0) + ' L' + x(0) + ',' + y(0) + 'Z', fill: c, opacity: 0.12 }),
          h('path', { d: 'M' + pts, fill: 'none', stroke: c, strokeWidth: 2, strokeLinejoin: 'round', strokeLinecap: 'round' }),
          hov[0] !== null && h('circle', { cx: x(hov[0]), cy: y(s.data[hov[0]]), r: 4.5, fill: c, stroke: 'var(--fd-surface)', strokeWidth: 2 }));
      })), tip));
});
const DonutChart = React.forwardRef<HTMLElement, DonutChartProps>(function DonutChart(props, ref) {
  const { t: tr } = useLocale();
  var data = props.data || [], total = data.reduce(function (a, d) { return a + d.value; }, 0) || 1, size = props.size || 180, r = size / 2 - 12, sw = props.thickness || 22, hov = useState(null);
  var acc = 0, C = 2 * Math.PI * r;
  var arcs = data.map(function (d, i) {
    var frac = d.value / total, gap = data.length > 1 ? 2 : 0, len = Math.max(0, frac * C - gap), off = -acc * C; acc += frac;
    return h('circle', { key: i, cx: size / 2, cy: size / 2, r: r, fill: 'none', stroke: d.color || CHART[i % 5], strokeWidth: hov[0] === i ? sw + 4 : sw, strokeDasharray: len + ' ' + (C - len), strokeDashoffset: off, transform: 'rotate(-90 ' + size / 2 + ' ' + size / 2 + ')', onMouseEnter: function () { hov[1](i); }, onMouseLeave: function () { hov[1](null); }, style: { transition: 'stroke-width .15s' } }, h('title', null, d.label + ': ' + fmtNum(d.value, props.format)));
  });
  var cur = hov[0] !== null ? data[hov[0]] : null;
  return h(ChartFrame, Object.assign({}, props, { frameRef: ref, series: [{ name: props.valueLabel || tr('Value'), data: data.map(function (d) { return d.value; }) }], labels: data.map(function (d) { return d.label; }) }),
    h('div', { className: 'fd-donut' },
      h('div', { style: { position: 'relative', width: size, height: size, flexShrink: 0 } }, h('svg', { width: size, height: size, role: 'img', 'aria-label': props.title || tr('Donut chart') }, arcs),
        h('div', { className: 'fd-donut-center' }, h('span', { className: 'fd-donut-value' }, cur ? fmtNum(cur.value, props.format) : (props.centerValue !== undefined ? props.centerValue : fmtNum(total, props.format))), h('span', { className: 'fd-donut-label' }, cur ? cur.label : (props.centerLabel || tr('Total'))))),
      h('ul', { className: 'fd-legend fd-legend--col' }, data.map(function (d, i) { return h('li', { key: i }, h('span', { className: 'fd-legend-key', style: { background: d.color || CHART[i % 5] } }), h('span', { style: { flex: 1 } }, d.label), h('b', { style: { fontVariantNumeric: 'tabular-nums' } }, Math.round((d.value / total) * 100) + '%')); }))));
});
const Sparkline = React.forwardRef<SVGSVGElement, SparklineProps>(function Sparkline(props, ref) {
  const { t: tr } = useLocale();
  var d = props.data || [], w = props.width || 96, hgt = props.height || 28, mx = -Infinity, mn = Infinity;
  for (var k = 0; k < d.length; k++) { if (d[k] > mx) mx = d[k]; if (d[k] < mn) mn = d[k]; }
  var sp = mx - mn || 1;
  var pts = sample(d, w).map(function (i) { return (i * (w - 4)) / Math.max(1, d.length - 1) + 2 + ',' + (hgt - 3 - ((d[i] - mn) / sp) * (hgt - 6)); });
  var last = pts[pts.length - 1] || '0,0';
  return h('svg', attrs(props, { ref: ref, width: w, height: hgt, role: 'img', 'aria-label': props.label || tr('Trend'), className: props.className }, ['color']), h('path', { d: 'M' + pts.join(' L'), fill: 'none', stroke: props.color || 'var(--fd-chart-1)', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' }), h('circle', { cx: last.split(',')[0], cy: last.split(',')[1], r: 3, fill: props.color || 'var(--fd-chart-1)' }));
});

export { BarChart, CHART, ChartFrame, DonutChart, LineChart, Sparkline, axisTicks, fmtNum, niceMax, useWidth };
