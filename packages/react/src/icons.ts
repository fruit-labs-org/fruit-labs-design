'use client';
import * as React from 'react';
import type { IconProps } from './types';
import { attrs, cx } from './utils';

// Element creation is left loose; the public prop types live in types.ts.
const h: any = React.createElement;

/* ---------- Icons ---------- */
var PATHS = {
  chevronRight: 'M9 6l6 6-6 6', chevronLeft: 'M15 6l-6 6 6 6', chevronDown: 'M6 9l6 6 6-6', chevronUp: 'M6 15l6-6 6 6', updown: 'M8 9l4-4 4 4M8 15l4 4 4-4',
  plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', check: 'M5 12.5l4.5 4.5L19 7.5', xmark: 'M6 6l12 12M18 6L6 18',
  search: 'M20 20l-3.5-3.5M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14z', heart: 'M12 20s-7-4.35-7-10a4 4 0 0 1 7-2.65A4 4 0 0 1 19 10c0 5.65-7 10-7 10z',
  share: 'M12 3v12M8 7l4-4 4 4M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6', upload: 'M12 16V4M7 9l5-5 5 5M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3',
  bell: 'M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10 21h4', home: 'M3 11l9-8 9 8M5 10v10h14V10',
  compass: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM15.5 8.5l-2 5-5 2 2-5z', person: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
  ellipsis: 'M5 12h.01M12 12h.01M19 12h.01', trash: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',
  moon: 'M20 14.5A8.5 8.5 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z', sun: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
  grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z', copy: 'M9 9h11v11H9zM5 15H4V4h11v1',
  star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z', sidebar: 'M4 5h16v14H4zM9 5v14',
  photo: 'M4 5h16v14H4zM9 11.6a1.6 1.6 0 1 0 0-3.2 1.6 1.6 0 0 0 0 3.2zM20 16l-5-5-8 8', pencil: 'M4 20h4L19 9l-4-4L4 16z',
  info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5M12 8h.01', warning: 'M12 4l9 16H3zM12 10v4M12 17h.01',
  lock: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3', calendar: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
  chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2', settings: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1',
  filter: 'M4 5h16l-6 8v6l-4-2v-4z', download: 'M12 4v12M7 11l5 5 5-5M4 20h16', link: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
  mail: 'M4 6h16v12H4zM4 7l8 6 8-6', play: 'M8 5v14l11-7z', music: 'M9 18V5l11-2v13M9 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM20 16a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z',
  file: 'M6 3h8l4 4v14H6zM14 3v4h4', logout: 'M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10', menu: 'M4 7h16M4 12h16M4 17h16', eye: 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', eyeOff: 'M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4M6.6 6.6A17 17 0 0 0 2 12s3.6 7 10 7a9.6 9.6 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2', clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2', tag: 'M3 12V3h9l9 9-9 9zM7.5 7.5h.01', folder: 'M3 6h6l2 2h10v11H3z', table: 'M4 5h16v14H4zM4 10h16M10 10v9'
};
const Icon = React.forwardRef<SVGSVGElement, IconProps>(function Icon(props, ref) {
  var size = props.size || 20, sw = props.strokeWidth || (props.name === 'ellipsis' ? 3 : 2);
  var d = PATHS[props.name] || PATHS.info;
  var label = props.label;
  return h('svg', attrs(props, { ref: ref, style: props.style, className: cx('fd-icon', /^chevron(Left|Right)$/.test(props.name) && 'fd-icon--flip', props.className), width: size, height: size, viewBox: '0 0 24 24', fill: props.name === 'play' ? 'currentColor' : 'none', stroke: 'currentColor', strokeWidth: sw, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': label ? undefined : 'true', role: label ? 'img' : undefined, 'aria-label': label }, ['name']), h('path', { d: d }));
});
const IconWithNames = Object.assign(Icon, { names: Object.keys(PATHS) });
function ic(x, size) { return typeof x === 'string' ? h(Icon, { name: x, size: size || 18 }) : x; }

export { IconWithNames as Icon, PATHS, ic };
