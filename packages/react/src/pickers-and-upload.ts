'use client';
import * as React from 'react';
import { useLocale } from './locale';
import type { AccordionProps, CalendarProps, DatePickerProps, FileItemProps, FileUploadProps } from './types';
import { IconButton } from './actions';
import { Icon } from './icons';
import { attrs, cx, mergeRefs, useControlled, need } from './utils';

import { Floating, useDismiss } from './portal';

import { eachDay, fromDay, isoDay, toDay, weekStart } from './date';
import { CONTROL_OMIT, blurOut, hidden } from './control';
import { FieldMessage } from './selection';

// Element creation is left loose; the public prop types live in types.ts.
const h: any = React.createElement;
const useState = React.useState;
const useRef = React.useRef;
const Fragment = React.Fragment;
const useId = React.useId || function () { const r = React.useRef('fd' + Math.random().toString(36).slice(2, 8)); return r.current; };

/* ---------- Pickers & upload ---------- */
var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
function sameDay(a, b) { return a && b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate(); }
const Calendar = React.forwardRef<HTMLDivElement, CalendarProps>(function Calendar(props, ref) {
  const { t: tr, locale } = useLocale();
  // English unless a locale is given; the week starts as it does in that locale (Monday without one).
  var title = (m: Date) => new Intl.DateTimeFormat(locale || 'en-US', { month: 'long', year: 'numeric', calendar: 'gregory' }).format(m);
  var startsOn = weekStart(locale), tz = props.timeZone;
  var day_ = function (d: any) { return toDay(d, tz); };
  var min = toDay(props.min, tz), max = toDay(props.max, tz);
  // 2024-01-07 is a Sunday.
  var weekdays = [0, 1, 2, 3, 4, 5, 6].map(function (n) { var s = new Date(2024, 0, 7 + startsOn + n).toLocaleDateString(locale || 'en-US', { weekday: 'short' }); return !locale || locale.startsWith('en') ? s.slice(0, 2) : s; });
  var given: any = eachDay(props.value || props.defaultValue, day_);
  var init = given ? (given.start || given) : new Date();
  var mS = useState(new Date(init.getFullYear(), init.getMonth(), 1)), month = mS[0], setMonth = mS[1];
  var raw = useControlled(props.value, props.defaultValue || null, props.onChange as any);
  var st: [any, (v: any) => void] = [eachDay(raw[0], day_), function (v: any) { raw[1](eachDay(v, function (d: any) { return fromDay(d, tz); })); }];
  var range = props.mode === 'range';
  var first = (month.getDay() - startsOn + 7) % 7, days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate(), today = new Date();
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
  return h('div', attrs(props, { ref: ref, className: cx('fd-cal', props.className) }),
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
        var dis = (min && day < min) || (max && day > max);
        return h('button', { key: i, type: 'button', disabled: dis, 'aria-pressed': selected ? 'true' : 'false', 'aria-label': locale ? new Intl.DateTimeFormat(locale, { dateStyle: 'full', calendar: 'gregory' }).format(day) : day.toDateString().replace(' 0', ' '), className: cx('fd-cal-day', sameDay(day, today) && !selected && 'fd-cal-day--today', inR && 'fd-cal-day--range', lo && !hi && 'fd-cal-day--lo', hi && !lo && 'fd-cal-day--hi', preview && 'fd-cal-day--preview', (i % 7 === 0 || day.getDate() === 1) && 'fd-cal-day--row-start', (i % 7 === 6 || day.getDate() === days) && 'fd-cal-day--row-end'), 'data-day': day.getTime(), onFocus: waiting ? function () { setHover(day); } : undefined, onClick: function (e) { if (skipClick.current && e.detail) { skipClick.current = false; return; } pick(day); } }, day.getDate());
      })));
});
function fmtDate(d: any, locale?: string, timeZone?: string) { return d ? new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric', year: 'numeric', calendar: 'gregory', timeZone: timeZone }).format(d) : ''; }
const DatePicker = React.forwardRef<HTMLButtonElement, DatePickerProps>(function DatePicker(props, ref) {
  const { t: tr, locale } = useLocale();
  var box = useRef(null), oS = useState(false), open = oS[0], setOpen = oS[1], uid = useId(), id = props.id || uid;
  var st = useControlled(props.value, props.defaultValue || null, props.onChange as any);
  var trigger = function () { return box.current && box.current.querySelector('.fd-select-trigger'); };
  useDismiss(box, open, function () { setOpen(false); }, trigger);
  var v: any = st[0], tz = props.timeZone, range = props.mode === 'range';
  var same = v && range && v.end && sameDay(toDay(v.start, tz), toDay(v.end, tz));
  var text = range ? (v && v.start ? fmtDate(v.start, locale, tz) + (v.end && !same ? ' – ' + fmtDate(v.end, locale, tz) : '') : '') : fmtDate(v, locale, tz);
  // ISO 8601 in the picker's time zone; a range is an interval, start/end.
  var serial = range ? (v && v.start && v.end ? isoDay(toDay(v.start, tz)) + '/' + isoDay(toDay(v.end, tz)) : '') : isoDay(toDay(v, tz));
  var describe = props.error || props.hint ? id + '-help' : undefined;
  return h('div', { className: cx('fd-field', props.className), style: props.style, ref: box, onBlur: blurOut(props.onBlur) },
    props.label && h('label', { className: 'fd-field-label', htmlFor: id }, props.label, props.required && h('span', { className: 'fd-req', 'aria-hidden': 'true' }, ' *')),
    h('div', { className: 'fd-anchor', style: { display: 'flex' } },
      h('button', attrs(props, { ref: ref, id: id, type: 'button', className: cx('fd-select-trigger', !text && 'fd-select-trigger--placeholder', props.error && 'fd-select-trigger--invalid'), disabled: props.disabled, 'aria-expanded': open ? 'true' : 'false', 'aria-haspopup': 'dialog', 'aria-describedby': describe, 'aria-invalid': props.error ? 'true' : undefined, 'data-fd-name': props.name, 'aria-label': props.label ? (props.label + ': ' + (text || props.placeholder || tr('Pick a date'))) : undefined, onClick: function () { if (!props.readOnly) setOpen(!open); }, style: { minHeight: 44 } }, ['style'].concat(CONTROL_OMIT)),
        h('span', { style: { display: 'flex', alignItems: 'center', gap: 8 } }, h(Icon, { name: 'calendar', size: 18 }), text || props.placeholder || tr('Pick a date')), h(Icon, { name: 'chevronDown', size: 16, strokeWidth: 2.4 })),
      open && h(Floating, { anchor: box }, h('div', { className: 'fd-float', style: { zIndex: 'var(--fd-z-dropdown)' } }, h(Calendar as any, { mode: props.mode, value: v, min: props.min, max: props.max, timeZone: tz, onChange: function (n: any) { st[1](n); if (!range || (n && n.end)) { setOpen(false); var t = trigger(); if (t) t.focus(); } } })))),
    hidden(props, serial),
    describe && h(FieldMessage, { id: describe, error: props.error, hint: props.hint }));
});
const FileUpload = React.forwardRef<HTMLInputElement, FileUploadProps>(function FileUpload(props, ref) {
  const { t: tr } = useLocale();
  var inp = useRef(null), oS = useState(false), over = oS[0], setOver = oS[1], id = useId();
  function files(list) { if (props.onFiles) props.onFiles(Array.prototype.slice.call(list)); }
  var zone = h('div', { className: cx('fd-drop', over && 'fd-drop--over', props.size === 'sm' && 'fd-drop--sm', props.error && 'fd-drop--invalid'), role: 'button', tabIndex: props.disabled ? -1 : 0, 'aria-disabled': props.disabled ? 'true' : undefined,
    'aria-labelledby': props.label ? id + '-l ' + id + '-t' : undefined, 'aria-label': props.label ? undefined : (props.ariaLabel || tr('Upload files')), 'aria-describedby': props.hint ? id + '-h' : undefined,
    onClick: function () { if (!props.disabled) inp.current.click(); }, onKeyDown: function (e) { if (!props.disabled && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); inp.current.click(); } },
    onDragOver: function (e) { e.preventDefault(); setOver(true); }, onDragLeave: function () { setOver(false); }, onDrop: function (e) { e.preventDefault(); setOver(false); if (!props.disabled) files(e.dataTransfer.files); } },
    h('input', attrs(props, { ref: mergeRefs(inp, ref), type: 'file', hidden: true, multiple: props.multiple, accept: props.accept, onChange: function (e) { files(e.target.files); e.target.value = ''; }, onClick: function (e) { e.stopPropagation(); } }, ['style'])),
    h('span', { className: 'fd-drop-icon' }, h(Icon, { name: 'upload', size: props.size === 'sm' ? 16 : 20, strokeWidth: 2.2 })),
    h('div', { className: 'fd-drop-title', id: id + '-t' }, props.title || h(Fragment, null, h('b', null, tr('Choose a file')), ' or drag it here')),
    props.hint && h('div', { className: 'fd-drop-hint', id: id + '-h' }, props.hint));
  if (!props.label && !props.error) return h('div', { className: props.className, style: props.style }, zone);
  return h('div', { className: cx('fd-field', props.className), style: props.style },
    props.label && h('span', { className: 'fd-field-label', id: id + '-l' }, props.label, props.required && h('span', { className: 'fd-req', 'aria-hidden': 'true' }, ' *')),
    zone, props.error && h('span', { className: 'fd-field-help fd-field-help--error', role: 'alert' }, h(Icon, { name: 'warning', size: 14 }), props.error));
});
const FileItem = React.forwardRef<HTMLDivElement, FileItemProps>(function FileItem(props, ref) {
  const { t: tr } = useLocale();
 
  need('FileItem', 'name', props.name);
  var name = props.name || '';
  var ext = (name.split('.').pop() || '').slice(0, 4);
  return h('div', attrs(props, { ref: ref, className: cx('fd-file', props.className) }, ['name']),
    h('span', { className: 'fd-file-type' }, ext),
    h('div', { style: { flex: 1, minWidth: 0 } }, h('div', { className: 'fd-file-name' }, props.name),
      props.progress !== undefined ? h('div', { className: 'fd-progress-track', style: { height: 4, marginTop: 6 } }, h('div', { className: 'fd-progress-bar', style: { width: props.progress + '%' } })) : props.size && h('div', { className: 'fd-row-sub' }, h('bdi', null, props.size))),
    props.onRemove && h(IconButton, { icon: 'xmark', label: tr('Remove {name}', { name: name }), size: 'sm', onClick: props.onRemove }));
});
const Accordion = React.forwardRef<HTMLDivElement, AccordionProps>(function Accordion(props, ref) {
  var items = props.items || [];
  var st = useControlled(props.value, props.defaultValue || [], props.onChange);
  var base = useId();
  return h('div', attrs(props, { ref: ref, className: cx('fd-accordion', props.className) }), items.map(function (it, i) {
    var id = it.value || String(i), open = st[0].indexOf(id) !== -1;
    return h('div', { key: id, className: 'fd-acc-item' },
      h('h3', { style: { margin: 0 } }, h('button', { type: 'button', className: 'fd-acc-trigger', 'aria-expanded': open ? 'true' : 'false', 'aria-controls': base + id, onClick: function () { st[1](open ? st[0].filter(function (x) { return x !== id; }) : (props.multiple ? st[0].concat([id]) : [id])); } }, h('span', null, it.title), h(Icon, { name: 'chevronDown', size: 16, strokeWidth: 2.4 }))),
      open && h('div', { id: base + id, role: 'region', className: 'fd-acc-panel' }, it.content));
  }));
});

export { Accordion, Calendar, DatePicker, FileItem, FileUpload, MONTHS, fmtDate, sameDay };
