'use client';
import * as React from 'react';
import { useLocale } from './locale';
import type { AccordionProps, CalendarProps, DatePickerProps, FileItemProps, FileUploadProps } from './types';
import { IconButton } from './actions';
import { Icon } from './icons';
import { cx, useControlled, useOutside } from './utils';

// Element creation is left loose; the public prop types live in types.ts.
const h: any = React.createElement;
const useState = React.useState;
const useRef = React.useRef;
const Fragment = React.Fragment;
const useId = React.useId || function () { const r = React.useRef('fd' + Math.random().toString(36).slice(2, 8)); return r.current; };

/* ---------- Pickers & upload ---------- */
var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
function sameDay(a, b) { return a && b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate(); }
function Calendar(props: CalendarProps) {
  const { t: tr, locale } = useLocale();
  // English unless a locale is given; weeks start on Monday.
  var title = (m: Date) => m.toLocaleDateString(locale || 'en-US', { month: 'long', year: 'numeric' });
  var weekdays = [1, 2, 3, 4, 5, 6, 7].map(function (n) { var s = new Date(2024, 0, n).toLocaleDateString(locale || 'en-US', { weekday: 'short' }); return !locale || locale.startsWith('en') ? s.slice(0, 2) : s; });
  var given: any = props.value || props.defaultValue;
  var init = given ? (given.start || given) : new Date();
  var mS = useState(new Date(init.getFullYear(), init.getMonth(), 1)), month = mS[0], setMonth = mS[1];
  var st = useControlled(props.value, props.defaultValue || null, props.onChange);
  var range = props.mode === 'range';
  var first = (month.getDay() + 6) % 7, days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate(), today = new Date();
  var cells = []; for (var i = 0; i < first; i++) cells.push(null); for (var d = 1; d <= days; d++) cells.push(new Date(month.getFullYear(), month.getMonth(), d));
  // Range mode: click start then end, click one day twice for a single day, or drag across days.
  var hS = useState(null), hover = hS[0], setHover = hS[1];
  var gS = useState(null), dragFrom = gS[0], setDragFrom = gS[1];
  var drag = useRef(null), skipClick = useRef(false), stop = useRef(null);
  var commit = useRef(st[1]); commit.current = st[1];
  React.useEffect(function () { return function () { if (stop.current) stop.current(); }; }, []);
  function order(a, b) { return a <= b ? { start: a, end: b } : { start: b, end: a }; }
  function pick(day) {
    if (!range) return st[1](day);
    var v = st[0] || {};
    setHover(null);
    if (!v.start || v.end) st[1]({ start: day, end: null }); else st[1](order(v.start, day));
  }
  function dayAt(e) {
    var el: any = document.elementFromPoint(e.clientX, e.clientY);
    var b = el && el.closest && el.closest('button[data-day]');
    return b && !b.disabled && e.currentTarget.contains(b) ? new Date(Number(b.getAttribute('data-day'))) : null;
  }
  function onDown(e) {
    skipClick.current = false;
    var from = e.button === 0 ? dayAt(e) : null;
    if (!from) return;
    drag.current = { id: e.pointerId, from: from, to: from, moved: false };
    function finish(ev) {
      var g = drag.current;
      if (!g || ev.pointerId !== g.id) return;
      stop.current();
      setDragFrom(null); setHover(null);
      if (ev.type === 'pointerup' && g.moved) { skipClick.current = true; commit.current(order(g.from, g.to)); }
    }
    if (stop.current) stop.current();
    window.addEventListener('pointerup', finish); window.addEventListener('pointercancel', finish);
    stop.current = function () { window.removeEventListener('pointerup', finish); window.removeEventListener('pointercancel', finish); drag.current = null; stop.current = null; };
    drag.current = { id: e.pointerId, from: from, to: from, moved: false };
  }
  function onMove(e) {
    var g = drag.current, day = dayAt(e);
    if (!day) return;
    if (g && g.id === e.pointerId) {
      if (sameDay(day, g.to)) return;
      g.to = day; g.moved = true; setDragFrom(g.from); setHover(day);
    } else if (!sameDay(day, hover)) setHover(day);
  }
  var val = st[0] || {}, waiting = range && val.start && !val.end;
  var span = !range ? null : dragFrom && hover ? order(dragFrom, hover) : waiting && hover ? order(val.start, hover) : val.start ? { start: val.start, end: val.end || val.start } : null;
  return h('div', { className: cx('fd-cal', props.className) },
    h('div', { className: 'fd-cal-head' }, h('span', { className: 'fd-cal-title', 'aria-live': 'polite' }, title(month)),
      h('div', { style: { display: 'flex', gap: 4 } },
        h(IconButton, { icon: 'chevronLeft', label: tr('Previous month'), size: 'sm', onClick: function () { setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1)); } }),
        h(IconButton, { icon: 'chevronRight', label: tr('Next month'), size: 'sm', onClick: function () { setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1)); } }))),
    h('div', { className: cx('fd-cal-grid', range && 'fd-cal-grid--range'), role: 'group', 'aria-label': title(month), onPointerDown: range ? onDown : undefined, onPointerMove: range ? onMove : undefined, onPointerLeave: range ? function () { if (!drag.current) setHover(null); } : undefined },
      weekdays.map(function (x) { return h('span', { key: x, className: 'fd-cal-dow' }, x); }),
      cells.map(function (day, i) {
        if (!day) return h('span', { key: 'b' + i });
        var lo = span && sameDay(day, span.start), hi = span && sameDay(day, span.end);
        var preview = waiting && !dragFrom && hover && sameDay(day, hover) && !sameDay(day, val.start);
        var selected = range ? !!(lo || hi) && !preview : sameDay(day, st[0]);
        var inR = span && day > span.start && day < span.end && !lo && !hi;
        var dis = (props.min && day < props.min) || (props.max && day > props.max);
        return h('button', { key: i, type: 'button', disabled: dis, 'aria-pressed': selected ? 'true' : 'false', 'aria-label': locale ? day.toLocaleDateString(locale, { dateStyle: 'full' }) : day.toDateString(), className: cx('fd-cal-day', sameDay(day, today) && !selected && 'fd-cal-day--today', inR && 'fd-cal-day--range', lo && !hi && 'fd-cal-day--lo', hi && !lo && 'fd-cal-day--hi', preview && 'fd-cal-day--preview', (i % 7 === 0 || day.getDate() === 1) && 'fd-cal-day--row-start', (i % 7 === 6 || day.getDate() === days) && 'fd-cal-day--row-end'), 'data-day': day.getTime(), onFocus: waiting ? function () { setHover(day); } : undefined, onClick: function (e) { if (skipClick.current && e.detail) { skipClick.current = false; return; } pick(day); } }, day.getDate());
      })));
}
function fmtDate(d, locale?: string) { return d ? d.toLocaleDateString(locale, { month: 'short', day: 'numeric', year: 'numeric' }) : ''; }
function DatePicker(props: DatePickerProps) {
  const { t: tr, locale } = useLocale();
  var ref = useRef(null), oS = useState(false), open = oS[0], setOpen = oS[1];
  var st = useControlled(props.value, props.defaultValue || null, props.onChange);
  useOutside(ref, open, function () { setOpen(false); });
  var v = st[0], text = props.mode === 'range' ? (v && v.start ? fmtDate(v.start, locale) + (v.end && !sameDay(v.start, v.end) ? ' – ' + fmtDate(v.end, locale) : '') : '') : fmtDate(v, locale);
  return h('div', { className: cx('fd-field', props.className), style: props.style, ref: ref },
    props.label && h('span', { className: 'fd-field-label' }, props.label),
    h('div', { className: 'fd-anchor', style: { display: 'flex' } },
      h('button', { type: 'button', className: cx('fd-select-trigger', !text && 'fd-select-trigger--placeholder'), 'aria-expanded': open ? 'true' : 'false', 'aria-haspopup': 'dialog', onClick: function () { setOpen(!open); }, style: { minHeight: 44 } },
        h('span', { style: { display: 'flex', alignItems: 'center', gap: 8 } }, h(Icon, { name: 'calendar', size: 18 }), text || props.placeholder || tr('Pick a date')), h(Icon, { name: 'chevronDown', size: 16, strokeWidth: 2.4 })),
      open && h('div', { className: 'fd-float', style: { zIndex: 'var(--z-dropdown)' } }, h(Calendar, { mode: props.mode, value: v, min: props.min, max: props.max, onChange: function (n) { st[1](n); if (props.mode !== 'range' || (n && n.end)) setOpen(false); } }))));
}
function FileUpload(props: FileUploadProps) {
  const { t: tr } = useLocale();
  var inp = useRef(null), oS = useState(false), over = oS[0], setOver = oS[1], id = useId();
  function files(list) { if (props.onFiles) props.onFiles(Array.prototype.slice.call(list)); }
  var zone = h('div', { className: cx('fd-drop', over && 'fd-drop--over', props.size === 'sm' && 'fd-drop--sm', props.error && 'fd-drop--invalid'), role: 'button', tabIndex: props.disabled ? -1 : 0, 'aria-disabled': props.disabled ? 'true' : undefined,
    'aria-labelledby': props.label ? id + '-l' : undefined, 'aria-label': props.label ? undefined : (props.ariaLabel || tr('Upload files')), 'aria-describedby': props.hint ? id + '-h' : undefined,
    onClick: function () { if (!props.disabled) inp.current.click(); }, onKeyDown: function (e) { if (!props.disabled && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); inp.current.click(); } },
    onDragOver: function (e) { e.preventDefault(); setOver(true); }, onDragLeave: function () { setOver(false); }, onDrop: function (e) { e.preventDefault(); setOver(false); if (!props.disabled) files(e.dataTransfer.files); } },
    h('input', { ref: inp, type: 'file', hidden: true, multiple: props.multiple, accept: props.accept, onChange: function (e) { files(e.target.files); e.target.value = ''; } }),
    h('span', { className: 'fd-drop-icon' }, h(Icon, { name: 'upload', size: props.size === 'sm' ? 16 : 20, strokeWidth: 2.2 })),
    h('div', { className: 'fd-drop-title' }, props.title || h(Fragment, null, h('b', null, tr('Choose a file')), ' or drag it here')),
    props.hint && h('div', { className: 'fd-drop-hint', id: id + '-h' }, props.hint));
  if (!props.label && !props.error) return h('div', { className: props.className, style: props.style }, zone);
  return h('div', { className: cx('fd-field', props.className), style: props.style },
    props.label && h('span', { className: 'fd-field-label', id: id + '-l' }, props.label, props.required && h('span', { className: 'fd-req', 'aria-hidden': 'true' }, ' *')),
    zone, props.error && h('span', { className: 'fd-field-help fd-field-help--error', role: 'alert' }, h(Icon, { name: 'warning', size: 14 }), props.error));
}
function FileItem(props: FileItemProps) {
  const { t: tr } = useLocale();
 
  var ext = (props.name.split('.').pop() || '').slice(0, 4);
  return h('div', { className: cx('fd-file', props.className) },
    h('span', { className: 'fd-file-type' }, ext),
    h('div', { style: { flex: 1, minWidth: 0 } }, h('div', { className: 'fd-file-name' }, props.name),
      props.progress !== undefined ? h('div', { className: 'fd-progress-track', style: { height: 4, marginTop: 6 } }, h('div', { className: 'fd-progress-bar', style: { width: props.progress + '%' } })) : props.size && h('div', { className: 'fd-row-sub' }, h('bdi', null, props.size))),
    props.onRemove && h(IconButton, { icon: 'xmark', label: tr('Remove {name}', { name: props.name }), size: 'sm', onClick: props.onRemove }));
}
function Accordion(props: AccordionProps) {
  var items = props.items || [];
  var st = useControlled(props.value, props.defaultValue || [], props.onChange);
  var base = useId();
  return h('div', { className: cx('fd-accordion', props.className) }, items.map(function (it, i) {
    var id = it.value || String(i), open = st[0].indexOf(id) !== -1;
    return h('div', { key: id, className: 'fd-acc-item' },
      h('h3', { style: { margin: 0 } }, h('button', { type: 'button', className: 'fd-acc-trigger', 'aria-expanded': open ? 'true' : 'false', 'aria-controls': base + id, onClick: function () { st[1](open ? st[0].filter(function (x) { return x !== id; }) : (props.multiple ? st[0].concat([id]) : [id])); } }, h('span', null, it.title), h(Icon, { name: 'chevronDown', size: 16, strokeWidth: 2.4 }))),
      open && h('div', { id: base + id, role: 'region', className: 'fd-acc-panel' }, it.content));
  }));
}

export { Accordion, Calendar, DatePicker, FileItem, FileUpload, MONTHS, fmtDate, sameDay };
