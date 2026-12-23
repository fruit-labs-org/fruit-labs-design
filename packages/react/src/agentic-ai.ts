'use client';
import * as React from 'react';
import { useLocale } from './locale';
import type { AgentPlanProps, AgentStatusProps, ApprovalCardProps, ArtifactPanelProps, AttachmentChipProps, ChatMessageProps, CitationProps, ConversationListProps, DiffViewProps, MessageActionsProps, ModelPickerProps, PromptInputProps, ReasoningProps, SourceListProps, SuggestionChipsProps, TokenMeterProps, ToolCallProps, TypingIndicatorProps } from './types';
import { Button, IconButton, Spinner } from './actions';
import { Progress } from './adjust-and-progress';
import { CopyButton, Timeline } from './content';
import { Badge } from './display';
import { Icon, ic } from './icons';
import { Select } from './listbox-engine';
import { SegmentedControl } from './selection';
import { attrs, cx, mergeRefs, useControlled, need } from './utils';

// Element creation is left loose; the public prop types live in types.ts.
const h: any = React.createElement;
const useState = React.useState;
const useEffect = React.useEffect;
const useRef = React.useRef;
const Fragment = React.Fragment;

/* ---------- Agentic / AI ---------- */
const ChatMessage = React.forwardRef<HTMLDivElement, ChatMessageProps>(function ChatMessage(props, ref) {
  var role = props.role || 'assistant';
  return h('div', attrs(props, { ref: ref, className: cx('fd-msg', 'fd-msg--' + role, props.className) }, ['role', 'name']),
    role !== 'user' && h('span', { className: 'fd-msg-avatar', 'aria-hidden': 'true' }, props.avatar || h(Icon, { name: 'star', size: 16, strokeWidth: 2.2 })),
    h('div', { className: 'fd-msg-col' },
      props.name && role !== 'user' && h('div', { className: 'fd-msg-name' }, props.name),
      h('div', { className: 'fd-msg-bubble' }, props.children, props.streaming && h('span', { className: 'fd-caret', 'aria-hidden': 'true' })),
      props.attachments && h('div', { className: 'fd-msg-attach' }, props.attachments),
      props.actions && h('div', { className: 'fd-msg-actions' }, props.actions)));
});
const TypingIndicator = React.forwardRef<HTMLSpanElement, TypingIndicatorProps>(function TypingIndicator(props, ref) {
  const { t: tr } = useLocale(); return h('span', attrs(props, { ref: ref, className: cx('fd-typing', props.className), role: 'status', 'aria-label': props.label || tr('Assistant is typing') }), h('i', null), h('i', null), h('i', null)); });
const MessageActions = React.forwardRef<HTMLDivElement, MessageActionsProps>(function MessageActions(props, ref) {
  const { t: tr } = useLocale();
  var s = useState(null);
  return h('div', attrs(props, { ref: ref, className: 'fd-msg-actions', role: 'group', 'aria-label': tr('Message actions') }),
    h(CopyButton, { text: props.text || '' }),
    h(IconButton, { icon: 'chevronUp', label: tr('Good response'), size: 'sm', variant: s[0] === 'up' ? 'tinted' : 'plain', onClick: function () { s[1]('up'); if (props.onFeedback) props.onFeedback('up'); } }),
    h(IconButton, { icon: 'chevronDown', label: tr('Bad response'), size: 'sm', variant: s[0] === 'down' ? 'tinted' : 'plain', onClick: function () { s[1]('down'); if (props.onFeedback) props.onFeedback('down'); } }),
    props.onRetry && h(IconButton, { icon: 'updown', label: tr('Regenerate'), size: 'sm', variant: 'plain', onClick: props.onRetry }));
});
const PromptInput = React.forwardRef<HTMLTextAreaElement, PromptInputProps>(function PromptInput(props, ref) {
  const { t: tr } = useLocale();
  var st = useControlled(props.value, props.defaultValue || '', props.onChange);
  var ta = useRef(null);
  useEffect(function () { var el = ta.current; if (el) { el.style.height = 'auto'; el.style.height = Math.min(el.scrollHeight, props.maxHeight || 200) + 'px'; } }, [st[0]]);
  function send() { if (!st[0].trim() || props.busy) return; if (props.onSubmit) props.onSubmit(st[0]); if (props.value === undefined) st[1](''); }
  return h('form', { className: cx('fd-prompt', props.className), style: props.style, onSubmit: function (e) { e.preventDefault(); send(); } },
    props.attachments && h('div', { className: 'fd-prompt-attach' }, props.attachments),
    h('textarea', attrs(props, { ref: mergeRefs(ta, ref), rows: 1, value: st[0], placeholder: props.placeholder || tr('Ask anything…'), 'aria-label': props.label || tr('Message'), onChange: function (e) { st[1](e.target.value); },
      onKeyDown: function (e) { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(); } } }, ['style'])),
    h('div', { className: 'fd-prompt-bar' },
      props.onAttach && h(IconButton, { icon: 'plus', label: tr('Attach'), size: 'sm', onClick: props.onAttach }),
      props.tools, h('span', { style: { flex: 1 } }), props.model,
      props.busy ? h(IconButton, { icon: 'minus', label: tr('Stop'), size: 'sm', variant: 'filled', onClick: props.onStop })
        : h(IconButton, { icon: 'chevronUp', label: tr('Send'), size: 'sm', variant: 'filled', type: 'submit', disabled: !st[0].trim() })));
});
const SuggestionChips = React.forwardRef<HTMLDivElement, SuggestionChipsProps>(function SuggestionChips(props, ref) {
  return h('div', attrs(props, { ref: ref, className: cx('fd-suggest', props.className) }), (props.items || []).map(function (s, i) {
    var it = typeof s === 'string' ? { label: s } : s;
    return h('button', { key: i, type: 'button', className: 'fd-suggest-item', onClick: function () { if (props.onSelect) props.onSelect(it.label); } }, it.icon && ic(it.icon, 16), it.label);
  }));
});
var TOOL_STATUS = { running: ['Running', 'accent'], done: ['Done', 'success'], error: ['Failed', 'danger'], pending: ['Waiting', 'neutral'], cancelled: ['Cancelled', 'neutral'] };
const ToolCall = React.forwardRef<HTMLDivElement, ToolCallProps>(function ToolCall(props, ref) {
  const { t: tr } = useLocale();
  var s = useState(!!props.defaultOpen), status = props.status || 'done', meta = TOOL_STATUS[status];
  return h('div', attrs(props, { ref: ref, className: cx('fd-tool', 'fd-tool--' + status, props.className) }, ['name']),
    h('button', { type: 'button', className: 'fd-tool-head', 'aria-expanded': s[0] ? 'true' : 'false', onClick: function () { s[1](!s[0]); } },
      h('span', { className: 'fd-tool-icon' }, status === 'running' ? h(Spinner, { size: 16, color: 'currentColor' }) : ic(props.icon || 'settings', 16)),
      h('span', { className: 'fd-tool-name' }, props.name, props.summary && h('span', { className: 'fd-tool-sum' }, props.summary)),
      props.duration && h('span', { className: 'fd-tool-time' }, props.duration),
      h(Badge, { tone: meta[1] }, meta[0]), h(Icon, { name: s[0] ? 'chevronUp' : 'chevronDown', size: 14, strokeWidth: 2.4 })),
    s[0] && h('div', { className: 'fd-tool-body' },
      props.input !== undefined && h('div', null, h('div', { className: 'fd-tool-label' }, tr('Input')), h('pre', null, typeof props.input === 'string' ? props.input : JSON.stringify(props.input, null, 2))),
      props.output !== undefined && h('div', null, h('div', { className: 'fd-tool-label' }, tr('Output')), h('pre', null, typeof props.output === 'string' ? props.output : JSON.stringify(props.output, null, 2)))));
});
const Reasoning = React.forwardRef<HTMLDivElement, ReasoningProps>(function Reasoning(props, ref) {
  const { t: tr } = useLocale();
  var s = useState(!!props.defaultOpen);
  return h('div', attrs(props, { ref: ref, className: cx('fd-reason', props.className) }),
    h('button', { type: 'button', className: 'fd-reason-head', 'aria-expanded': s[0] ? 'true' : 'false', onClick: function () { s[1](!s[0]); } },
      props.thinking ? h(Spinner, { size: 14 }) : h(Icon, { name: 'star', size: 14 }), h('span', null, props.thinking ? (props.label || tr('Thinking…')) : (props.label || 'Thought for ' + (props.duration || 'a few seconds'))), h(Icon, { name: s[0] ? 'chevronUp' : 'chevronDown', size: 13, strokeWidth: 2.4 })),
    s[0] && h('div', { className: 'fd-reason-body' }, props.children));
});
const AgentPlan = React.forwardRef<HTMLDivElement, AgentPlanProps>(function AgentPlan(props, ref) {
  const { t: tr } = useLocale();
  var steps = props.steps || [];
  var done = steps.filter(function (x) { return x.status === 'done'; }).length;
  return h('div', attrs(props, { ref: ref, className: cx('fd-plan', props.className) }, ['title']),
    h('div', { className: 'fd-plan-head' }, h('span', { className: 'fd-plan-title' }, props.title || tr('Plan')), h('span', { className: 'fd-plan-count' }, done + ' of ' + steps.length)),
    h(Progress, { value: steps.length ? done / steps.length * 100 : 0 }),
    h(Timeline, { items: steps }));
});
const ApprovalCard = React.forwardRef<HTMLDivElement, ApprovalCardProps>(function ApprovalCard(props, ref) {
  const { t: tr } = useLocale();
  var risk = props.risk || 'medium';
  return h('div', attrs(props, { ref: ref, className: cx('fd-approval', 'fd-approval--' + risk, props.className), role: 'group', 'aria-label': tr('Approval needed') }, ['title']),
    h('div', { className: 'fd-approval-head' }, h('span', { className: 'fd-approval-icon' }, h(Icon, { name: risk === 'high' ? 'warning' : 'lock', size: 18, strokeWidth: 2.2 })),
      h('div', { style: { flex: '1 1 180px', minWidth: 0 } }, h('div', { className: 'fd-approval-title' }, props.title || tr('Allow this action?')), props.description && h('div', { className: 'fd-approval-desc' }, props.description)),
      h(Badge, { tone: risk === 'high' ? 'danger' : risk === 'low' ? 'neutral' : 'warning' }, risk + ' risk')),
    props.detail && h('pre', { className: 'fd-approval-detail' }, props.detail),
    h('div', { className: 'fd-approval-actions' },
      h(Button, { variant: 'gray', size: 'sm', onClick: props.onDeny }, props.denyLabel || tr('Deny')),
      props.onAlwaysAllow && h(Button, { variant: 'tinted', size: 'sm', onClick: props.onAlwaysAllow }, tr('Always allow')),
      h(Button, { variant: risk === 'high' ? 'danger' : 'filled', size: 'sm', onClick: props.onApprove }, props.approveLabel || tr('Allow once'))));
});
const SourceList = React.forwardRef<HTMLDivElement, SourceListProps>(function SourceList(props, ref) {
  return h('div', attrs(props, { ref: ref, className: cx('fd-sources', props.className) }), (props.sources || []).map(function (s, i) {
    return h('a', { key: i, className: 'fd-source', href: s.href || '#', target: '_blank', rel: 'noopener noreferrer' }, h('span', { className: 'fd-source-n' }, i + 1), h('span', { className: 'fd-source-t' }, s.title), s.domain && h('span', { className: 'fd-source-d' }, s.domain));
  }));
});
const Citation = React.forwardRef<HTMLAnchorElement, CitationProps>(function Citation(props, ref) {
  const { t: tr } = useLocale();
  return h('a', attrs(props, { ref: ref, className: 'fd-cite', href: props.href || '#', 'aria-label': tr('Source {n}', { n: props.n }) }), props.n); });
const AttachmentChip = React.forwardRef<HTMLSpanElement, AttachmentChipProps>(function AttachmentChip(props, ref) {
  const { t: tr } = useLocale();
  need('AttachmentChip', 'name', props.name);
  var name = props.name || '';
  return h('span', attrs(props, { ref: ref, className: cx('fd-attach', props.className) }, ['name']), h('span', { className: 'fd-file-type', style: { width: 28, height: 28, fontSize: 9 } }, (name.split('.').pop() || '').slice(0, 4)),
    h('span', { className: 'fd-attach-name' }, props.name), props.size && h('span', { className: 'fd-attach-size' }, props.size),
    props.onRemove && h('button', { type: 'button', className: 'fd-chip-remove', 'aria-label': tr('Remove {name}', { name: name }), onClick: props.onRemove }, h(Icon, { name: 'xmark', size: 12, strokeWidth: 2.6 })));
});
const AgentStatus = React.forwardRef<HTMLSpanElement, AgentStatusProps>(function AgentStatus(props, ref) {
  const { t: tr } = useLocale();
  var st = props.status || 'idle';
  var map = { idle: [tr('Idle'), 'var(--fd-label-3)'], thinking: [tr('Thinking'), 'var(--fd-fruit-grape)'], running: ['Working', 'var(--fd-accent)'], waiting: ['Needs input', 'var(--fd-warning)'], done: [tr('Done'), 'var(--fd-success)'], error: [tr('Error'), 'var(--fd-danger)'] };
  var m = map[st];
  return h('span', attrs(props, { ref: ref, className: cx('fd-agent-status', 'fd-agent-status--' + st, props.className), role: 'status' }), h('span', { className: 'fd-agent-dot', style: { background: m[1] } }), props.label || m[0]);
});
const ModelPicker = React.forwardRef<HTMLButtonElement, ModelPickerProps>(function ModelPicker(props, ref) {
  const { t: tr } = useLocale(); return h(Select as any, attrs(props, { ref: ref, ariaLabel: props.label || tr('Model'), options: props.options || [], value: props.value, defaultValue: props.defaultValue, onChange: props.onChange, width: props.width || 180, className: props.className })); });
const TokenMeter = React.forwardRef<HTMLDivElement, TokenMeterProps>(function TokenMeter(props, ref) {
  const { t: tr } = useLocale();
  var pct = Math.min(100, (props.used / props.limit) * 100), tone = pct > 90 ? 'var(--fd-danger)' : pct > 70 ? 'var(--fd-warning)' : 'var(--fd-accent)';
  return h('div', attrs(props, { ref: ref, className: cx('fd-meter', props.className) }),
    h('div', { className: 'fd-progress-meta' }, h('span', null, props.label || tr('Context')), h('span', null, Math.round(pct) + '%')),
    h('div', { className: 'fd-progress-track', role: 'meter', 'aria-valuenow': props.used, 'aria-valuemin': 0, 'aria-valuemax': props.limit, 'aria-label': props.label || tr('Context used') }, h('div', { className: 'fd-progress-bar', style: { width: pct + '%', background: tone } })));
});
const DiffView = React.forwardRef<HTMLElement, DiffViewProps>(function DiffView(props, ref) {
  return h('figure', attrs(props, { ref: ref, className: cx('fd-code fd-diff', props.className) }),
    h('figcaption', { className: 'fd-code-head' }, h('span', null, props.filename || 'diff'), h('span', { className: 'fd-diff-stat' }, h('b', { className: 'fd-diff-add' }, '+' + (props.lines || []).filter(function (l) { return l[0] === '+'; }).length), ' ', h('b', { className: 'fd-diff-del' }, '−' + (props.lines || []).filter(function (l) { return l[0] === '-'; }).length))),
    h('pre', null, (props.lines || []).map(function (l, i) { var t = l[0] === '+' ? 'add' : l[0] === '-' ? 'del' : 'ctx'; return h('div', { key: i, className: 'fd-diff-line fd-diff-line--' + t }, h('span', { 'aria-hidden': 'true' }, t === 'add' ? '+' : t === 'del' ? '−' : ' '), l.slice(1)); })));
});
const ConversationList = React.forwardRef<HTMLElement, ConversationListProps>(function ConversationList(props, ref) {
  const { t: tr } = useLocale();
  return h('nav', attrs(props, { ref: ref, 'aria-label': props.label || tr('Conversations'), className: cx('fd-convos', props.className) }), (props.groups || []).map(function (g, gi) {
    return h(Fragment, { key: gi }, h('div', { className: 'fd-side-section' }, g.label), g.items.map(function (c, i) {
      return h('a', { key: i, href: c.href || '#', className: 'fd-side-link', 'aria-current': c.active ? 'page' : undefined, onClick: c.onClick }, h('span', null, c.title), c.status && h(AgentStatus, { status: c.status, label: ' ' }));
    }));
  }));
});
const ArtifactPanel = React.forwardRef<HTMLElement, ArtifactPanelProps>(function ArtifactPanel(props, ref) {
  return h('section', attrs(props, { ref: ref, className: cx('fd-artifact', props.className), 'aria-label': props.title }, ['title']),
    h('header', { className: 'fd-artifact-head' }, h('span', { className: 'fd-artifact-icon' }, ic(props.icon || 'file', 16)), h('div', { style: { flex: '1 1 140px', minWidth: 0 } }, h('div', { className: 'fd-artifact-title' }, props.title), props.subtitle && h('div', { className: 'fd-row-sub' }, props.subtitle)),
      props.tabs && h(SegmentedControl, { options: props.tabs, value: props.tab, onChange: props.onTabChange, style: { width: 180 } }), props.actions),
    h('div', { className: 'fd-artifact-body' }, props.children));
});

export { AgentPlan, AgentStatus, ApprovalCard, ArtifactPanel, AttachmentChip, ChatMessage, Citation, ConversationList, DiffView, MessageActions, ModelPicker, PromptInput, Reasoning, SourceList, SuggestionChips, TOOL_STATUS, TokenMeter, ToolCall, TypingIndicator };
