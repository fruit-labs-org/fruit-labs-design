/* Public prop types of every component. */
import * as React from "react";

/** Native attributes of the element a component renders. `data-*` attributes type-check in JSX as usual. */
export interface NativeAttributes<E> extends React.HTMLAttributes<E> { name?: string; form?: string; ref?: React.Ref<E> }
/** The same for components that render an `<svg>`. */
export interface SvgAttributes extends Omit<React.SVGAttributes<SVGSVGElement>, 'name'> { name?: string; form?: string; title?: string; ref?: React.Ref<SVGSVGElement> }
/** A selected date range; `end` is null while the second day is still being chosen. */
export interface DateRange { start: Date; end: Date | null }
export interface SidebarItem { label: React.ReactNode; href?: string; icon?: string; color?: string; count?: number; active?: boolean; onClick?: () => void }
export interface SelectOption { value: string; label: React.ReactNode; description?: React.ReactNode; group?: string; icon?: string; avatar?: React.ReactNode; meta?: React.ReactNode; disabled?: boolean }
export interface TreeNode { id: string; label: React.ReactNode; icon?: string; meta?: React.ReactNode; children?: TreeNode[] }
export interface FieldRule { required?: boolean | string; minLength?: number; minLengthMessage?: string; pattern?: RegExp; patternMessage?: string; validate?: (value: any, values: Record<string, any>) => string | null | undefined } // any: a rule is written for the type of its own field
// any: lets an interface (which has no index signature) be the form values type
export interface UseFormOptions<T extends Record<string, any>> { initialValues?: T; rules?: Partial<Record<keyof T, FieldRule>>; validate?: (values: T) => Partial<Record<keyof T | "_form", string>>; onSubmit?: (values: T) => void | Promise<void> }
// any: one binding is spread onto text inputs, selects, switches and date pickers alike
export interface FieldBinding { name: string; value?: any; checked?: boolean; error?: string; required: boolean; onChange: (eOrValue: any) => void; onBlur?: () => void }
export interface UseFormResult<T> { values: T; errors: Partial<Record<keyof T | "_form", string>>; touched: Partial<Record<keyof T, boolean>>; submitting: boolean; submitted: boolean; setValue: <K extends keyof T>(name: K, value: T[K]) => void; field: (name: keyof T, kind?: "event" | "value" | "checked") => FieldBinding; handleSubmit: (e?: React.FormEvent) => void; reset: () => void }

/** Stroke icon set, 24px grid, 2px stroke, round caps; inherits currentColor. */
export interface IconProps extends SvgAttributes {
  name: 'chevronRight'|'chevronLeft'|'chevronDown'|'chevronUp'|'updown'|'plus'|'minus'|'check'|'xmark'|'search'|'heart'|'share'|'upload'|'bell'|'home'|'compass'|'person'|'ellipsis'|'trash'|'moon'|'sun'|'grid'|'copy'|'star'|'sidebar'|'photo'|'pencil'|'info'|'warning'|'lock'|'calendar'|'chart'|'settings'|'filter'|'download'|'link'|'mail'|'play'|'music'|'file'|'logout'|'menu' | string;
  size?: number;
  strokeWidth?: number;
  label?: string;
  className?: string;
  style?: React.CSSProperties;
}

/** Sets `data-theme` on <html> (light, dark or system) and wraps the app in the .fd-root base. */
export interface ThemeProviderProps extends NativeAttributes<HTMLDivElement> {
  theme?: 'light' | 'dark' | 'system'; // default: the stored choice, else system
  storageKey?: string | null; // localStorage key for the choice, default 'fd-theme'; null to not store
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}

/** Translucent material: fill + 22px backdrop blur + 180% saturation + a bright top edge. */
export interface GlassPanelProps extends NativeAttributes<HTMLElement> {
  strong?: boolean;
  as?: keyof React.JSX.IntrinsicElements;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}

/** Capsule button in five styles and three sizes, with optional icons and a loading state. */
export interface ButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onClick'>, Pick<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'target' | 'rel' | 'download'> {
  ref?: React.Ref<HTMLButtonElement>;
  variant?: 'filled' | 'tinted' | 'gray' | 'plain' | 'destructive' | 'danger' | 'glass';
  size?: 'sm' | 'md' | 'lg';
  icon?: string | React.ReactNode;
  iconRight?: string | React.ReactNode;
  loading?: boolean;
  block?: boolean;
  href?: string;
  disabled?: boolean;
  onClick?: (e: React.MouseEvent) => void;
  type?: 'button' | 'submit' | 'reset';
  className?: string;
  children?: React.ReactNode;
}

/** Round icon-only button, 44px by default (32 / 56 for sm / lg). */
export interface IconButtonProps extends Omit<NativeAttributes<HTMLButtonElement>, 'onClick'> {
  style?: React.CSSProperties;
  icon: string | React.ReactNode;
  label: string;
  variant?: 'gray' | 'filled' | 'tinted' | 'plain' | 'destructive' | 'glass';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  onClick?: (e: React.MouseEvent) => void;
  className?: string;
}

/** Icon button that copies text to the clipboard and confirms with a check. */
export interface CopyButtonProps extends NativeAttributes<HTMLButtonElement> {
  text: string;
  label?: string;
  variant?: 'plain' | 'gray' | 'tinted';
  className?: string;
}

/** On/off switch for settings that apply immediately; supports required, hint and error. */
export interface SwitchProps extends Omit<NativeAttributes<HTMLButtonElement>, 'onChange'> {
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (checked: boolean) => void;
  label?: string;
  showLabel?: boolean;
  id?: string;
  className?: string;
  name?: string; // submitted with the form
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  error?: React.ReactNode;
  hint?: React.ReactNode;
  onBlur?: () => void; // focus left the control
}

/** Checkbox with checked, unchecked and indeterminate states, plus required, hint and visible error. */
export interface CheckboxProps extends Omit<NativeAttributes<HTMLInputElement>, 'onChange'> {
  checked?: boolean;
  defaultChecked?: boolean;
  indeterminate?: boolean;
  onChange?: (checked: boolean) => void;
  label?: string;
  className?: string;
  children?: React.ReactNode;
  name?: string; // submitted with the form
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  error?: React.ReactNode;
  hint?: React.ReactNode;
  onBlur?: () => void; // focus left the control
}

/** Single choice from a short list, as a fieldset of radios; supports required, hint and error. */
export interface RadioGroupProps extends Omit<NativeAttributes<HTMLFieldSetElement>, 'onChange' | 'defaultValue'> {
  options: Array<string | { value: string; label: React.ReactNode; disabled?: boolean }>;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  label?: string;
  hint?: React.ReactNode;
  error?: React.ReactNode;
  required?: boolean;
  optional?: boolean;
  name?: string;
  inline?: boolean;
  className?: string;
}

/** Single radio input. Prefer RadioGroup. */
export interface RadioProps extends Omit<NativeAttributes<HTMLInputElement>, 'onChange'> {
  invalid?: boolean;
  name?: string;
  value?: string;
  checked?: boolean;
  defaultChecked?: boolean;
  disabled?: boolean;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  className?: string;
  children?: React.ReactNode;
}

/** Pill-shaped switcher between 2–5 views or modes. */
export interface SegmentedControlProps extends Omit<NativeAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  options: Array<string | { value: string; label: React.ReactNode; icon?: string }>;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  label?: string;
  className?: string;
  style?: React.CSSProperties;
}

/** Filter chip: toggles a filter on or off, or shows a removable applied filter. */
export interface ChipProps extends Omit<NativeAttributes<HTMLButtonElement>, 'onClick'> {
  selected?: boolean;
  icon?: string;
  variant?: 'default' | 'dashed';
  onRemove?: () => void;
  onClick?: (e: React.MouseEvent) => void;
  className?: string;
  children?: React.ReactNode;
}

/** Minus/plus control for small integer adjustments. */
export interface StepperProps extends Omit<NativeAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  showValue?: boolean;
  label?: string;
  className?: string;
}

/** Linear progress, determinate or indeterminate (omit `value`). */
export interface ProgressProps extends NativeAttributes<HTMLDivElement> {
  ariaLabel?: string;
  value?: number | null;
  label?: string;
  showValue?: boolean;
  className?: string;
}

/** Circular progress for compact spaces. */
export interface ProgressRingProps extends SvgAttributes {
  value: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
  className?: string;
}

/** Indeterminate loading spinner. */
export interface SpinnerProps extends Omit<SvgAttributes, 'color'> {
  size?: number;
  label?: string;
  color?: string;
  className?: string;
}

/** Date or date-range field that opens a calendar popover. */
export interface DatePickerBaseProps extends Omit<NativeAttributes<HTMLButtonElement>, 'onChange' | 'defaultValue'> {
  style?: React.CSSProperties;
  label?: string;
  placeholder?: string;
  min?: Date;
  timeZone?: string; // IANA zone the days are in, such as 'Asia/Kolkata'; default local. Values are Date objects.
  max?: Date;
  className?: string;
  name?: string; // submitted with the form
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  error?: React.ReactNode;
  hint?: React.ReactNode;
  onBlur?: () => void; // focus left the control
}
/** `mode="range"` makes the value a start/end pair instead of one date. */
export type DatePickerProps = DatePickerBaseProps & (
  | { mode?: 'single'; value?: Date | null; defaultValue?: Date | null; onChange?: (value: Date) => void }
  | { mode: 'range'; value?: DateRange | null; defaultValue?: DateRange | null; onChange?: (value: DateRange) => void }
);

/** Inline month calendar (single or range). */
export interface CalendarBaseProps extends Omit<NativeAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  min?: Date;
  timeZone?: string; // IANA zone the days are in, such as 'Asia/Kolkata'; default local. Values are Date objects.
  max?: Date;
  className?: string;
}
/** `mode="range"` makes the value a start/end pair instead of one date. */
export type CalendarProps = CalendarBaseProps & (
  | { mode?: 'single'; value?: Date | null; defaultValue?: Date | null; onChange?: (value: Date) => void }
  | { mode: 'range'; value?: DateRange | null; defaultValue?: DateRange | null; onChange?: (value: DateRange) => void }
);

/** One uploaded or uploading file with type tag, progress or size, and remove. */
export interface FileItemProps extends Omit<NativeAttributes<HTMLDivElement>, 'name'> {
  name: string;
  size?: string;
  progress?: number;
  onRemove?: () => void;
  className?: string;
}

/** Small status label; tone pairs color with a word. */
export interface BadgeProps extends NativeAttributes<HTMLSpanElement> {
  tone?: 'neutral' | 'accent' | 'success' | 'warning' | 'danger';
  dot?: boolean;
  className?: string;
  children?: React.ReactNode;
}

/** Red numeric badge for unread counts. */
export interface CountBadgeProps extends NativeAttributes<HTMLSpanElement> {
  count: number;
  max?: number;
  label?: string;
  className?: string;
}

/** Round avatar: image or initials on a fruit color derived from the name. */
export interface AvatarProps extends Omit<NativeAttributes<HTMLSpanElement>, 'color' | 'name'> {
  name?: string;
  src?: string;
  size?: number;
  color?: string;
  className?: string;
}

/** Overlapping avatars with a +N overflow. */
export interface AvatarGroupProps extends NativeAttributes<HTMLDivElement> {
  people: Array<string | { name: string; src?: string }>;
  max?: number;
  size?: number;
  className?: string;
}

/** Keycap for keyboard shortcuts. */
export interface KbdProps extends NativeAttributes<HTMLElement> {
  className?: string;
  children?: React.ReactNode;
}

/** 1px hairline separator. */
export interface DividerProps extends NativeAttributes<HTMLHRElement> {
  className?: string;
  style?: React.CSSProperties;
}

/** Content container on surface with optional title, subtitle and header actions. */
export interface CardProps extends Omit<NativeAttributes<HTMLElement>, 'title'> {
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  actions?: React.ReactNode;
  variant?: 'default' | 'flat' | 'inset';
  as?: keyof React.JSX.IntrinsicElements;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}

/** Inset grouped list with optional header and footer; holds ListRow items. */
export interface ListProps extends NativeAttributes<HTMLDivElement> {
  header?: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}

/** One list row: icon tile, title, subtitle, value, trailing control, chevron. */
export interface ListRowProps extends Omit<NativeAttributes<HTMLElement>, 'title' | 'onClick'> {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  icon?: string | React.ReactNode;
  iconColor?: string;
  value?: React.ReactNode;
  trailing?: React.ReactNode;
  chevron?: boolean;
  href?: string;
  onClick?: () => void;
  className?: string;
}

/** KPI tile: label, big tabular value, delta badge with arrow, footnote. */
export interface StatTileProps extends NativeAttributes<HTMLDivElement> {
  label: React.ReactNode;
  value: React.ReactNode;
  delta?: string;
  trend?: 'up' | 'down';
  good?: boolean;
  footnote?: React.ReactNode;
  className?: string;
}

/** Expandable sections for FAQs and grouped settings. */
export interface AccordionProps extends Omit<NativeAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  items: Array<{ value?: string; title: React.ReactNode; content: React.ReactNode }>;
  value?: string[];
  defaultValue?: string[];
  onChange?: (open: string[]) => void;
  multiple?: boolean;
  className?: string;
}

/** One column. `key` names a field of the row, or any unique id when you give `render`. */
export interface TableColumn<T = any> { // any: rows are untyped unless a row type is given
  key: string;
  header: React.ReactNode;
  render?: (row: T) => React.ReactNode;
  sortable?: boolean;
  sortValue?: (row: T) => string | number | boolean | Date | null | undefined;
  width?: number | string;
  align?: 'left' | 'right' | 'center';
}
export interface TableSort { key: string; dir: 'asc' | 'desc' }

/** Data table: toolbar slot, sortable columns, row selection, custom cells, empty state, footer. */
export interface TableProps<T = any> extends NativeAttributes<HTMLDivElement> { // any: rows are untyped unless a row type is given
  columns: Array<TableColumn<T>>;
  rows: T[];
  rowKey?: keyof T | ((row: T) => string); // default "id"
  selectable?: boolean;
  selected?: Array<string | number>;
  onSelectionChange?: (ids: Array<string | number>) => void;
  onRowClick?: (row: T) => void;
  defaultSort?: TableSort | null;
  sort?: TableSort | null; // controlled sort
  onSortChange?: (sort: TableSort | null) => void;
  manual?: boolean; // rows arrive already sorted (server side)
  loading?: boolean;
  stickyHeader?: boolean;
  maxHeight?: number | string; // height of the scrolling area
  pinFirstColumn?: boolean;
  resizable?: boolean; // drag or arrow keys on the column edge
  columnWidths?: Record<string, number>;
  defaultColumnWidths?: Record<string, number>;
  onColumnWidthsChange?: (widths: Record<string, number>) => void;
  renderExpanded?: (row: T) => React.ReactNode;
  expanded?: Array<string | number>;
  defaultExpanded?: Array<string | number>;
  onExpandedChange?: (ids: Array<string | number>) => void;
  rowNavigation?: boolean; // arrow keys move between rows; on when rows are clickable
  virtualize?: boolean; // only the visible rows are in the page; rows are rowHeight tall
  rowHeight?: number; // used by virtualize, default 52
  density?: 'default' | 'compact';
  toolbar?: React.ReactNode;
  footer?: React.ReactNode;
  empty?: React.ReactNode;
  caption?: string;
  className?: string;
  style?: React.CSSProperties;
}

/** Inline tinted message in the page flow: info, success, warning, danger. */
export interface CalloutProps extends Omit<NativeAttributes<HTMLDivElement>, 'title'> {
  tone?: 'info' | 'success' | 'warning' | 'danger';
  title?: React.ReactNode;
  icon?: string;
  className?: string;
  children?: React.ReactNode;
}

/** Page-level persistent message across the top of a page or section. */
export interface BannerProps extends NativeAttributes<HTMLDivElement> {
  tone?: 'info' | 'success' | 'warning' | 'danger';
  icon?: string;
  action?: React.ReactNode;
  onDismiss?: () => void;
  className?: string;
  children?: React.ReactNode;
}

/** Transient confirmation with optional action (Undo) and dismiss. Use via Toaster + toast(). */
export interface ToastProps extends Omit<NativeAttributes<HTMLDivElement>, 'title' | 'id'> {
  id?: number | string;
  title: React.ReactNode;
  description?: React.ReactNode;
  tone?: 'success' | 'danger' | 'warning' | 'neutral' | 'info';
  icon?: string;
  action?: { label: string; onClick: () => void };
  onDismiss?: () => void;
  className?: string;
}

/** Toast region (bottom-right). Pair with the `toast()` function. */
export interface ToasterProps extends NativeAttributes<HTMLDivElement> {
  max?: number;
  static?: boolean;
  items?: ToastProps[];
  className?: string;
}

/** Shimmering placeholder that matches the layout it replaces. */
export interface SkeletonProps extends NativeAttributes<HTMLDivElement> {
  width?: number | string;
  height?: number | string;
  circle?: boolean;
  radius?: number | string;
  className?: string;
  style?: React.CSSProperties;
}

/** What's missing and one action to fix it. */
export interface EmptyStateProps extends Omit<NativeAttributes<HTMLDivElement>, 'title'> {
  title: React.ReactNode;
  description?: React.ReactNode;
  icon?: string;
  action?: React.ReactNode;
  className?: string;
}

/** Dialog for focused tasks: header, scrollable body, footer. Traps focus; Esc and scrim close it. */
export interface ModalProps extends Omit<NativeAttributes<HTMLDivElement>, 'title'> {
  open: boolean;
  onClose?: () => void;
  title: React.ReactNode;
  description?: React.ReactNode;
  footer?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
  dismissible?: boolean;
  contained?: boolean;
  className?: string;
  children?: React.ReactNode;
}

/** Alert dialog that confirms an action; `tone="danger"` for destructive ones. */
export interface ConfirmDialogProps extends Omit<NativeAttributes<HTMLDivElement>, 'title'> {
  open: boolean;
  title: React.ReactNode;
  description?: React.ReactNode;
  tone?: 'default' | 'danger';
  icon?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  loading?: boolean;
  onConfirm?: () => void;
  onCancel?: () => void;
  contained?: boolean;
  className?: string;
}

/** Side sheet for details and edits without leaving the page; bottom sheet on phones. */
export interface DrawerProps extends Omit<NativeAttributes<HTMLDivElement>, 'title'> {
  open: boolean;
  onClose?: () => void;
  title: React.ReactNode;
  footer?: React.ReactNode;
  width?: number | string;
  contained?: boolean;
  className?: string;
  children?: React.ReactNode;
}

/** Short inverted text hint on hover/focus. Never interactive. */
export interface TooltipProps extends Omit<NativeAttributes<HTMLSpanElement>, 'content'> {
  content: React.ReactNode;
  shortcut?: string;
  placement?: 'top' | 'bottom';
  open?: boolean;
  children: React.ReactNode;
}

/** Floating panel anchored to a trigger for rich, interactive content. */
export interface PopoverProps extends NativeAttributes<HTMLDivElement> {
  trigger: React.ReactElement;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  align?: 'start' | 'end';
  width?: number;
  label?: string;
  className?: string;
  children?: React.ReactNode;
}

/** Dropdown or context menu on strong glass; keyboard navigable. */
export interface MenuProps extends NativeAttributes<HTMLDivElement> {
  items: Array<'-' | { separator: true } | { section: string } | { label: React.ReactNode; icon?: string; shortcut?: string; danger?: boolean; disabled?: boolean; onSelect?: () => void }>;
  trigger?: React.ReactElement;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  align?: 'start' | 'end';
  label?: string;
  className?: string;
}

/** ⌘K command menu: search, grouped results, keyboard first. */
export interface CommandPaletteProps extends NativeAttributes<HTMLDivElement> {
  open: boolean;
  onClose?: () => void;
  groups: Array<{ label: string; items: Array<{ label: string; icon?: string; shortcut?: string; keywords?: string; onSelect?: () => void }> }>;
  placeholder?: string;
  label?: string;
  contained?: boolean;
}

/** Underline or pill tabs with keyboard arrows; optional panels via `content`. */
export interface TabsProps extends Omit<NativeAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  tabs: Array<string | { value: string; label: React.ReactNode; icon?: string; count?: number; content?: React.ReactNode }>;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  variant?: 'underline' | 'pill';
  className?: string;
  style?: React.CSSProperties;
}

/** Path to the current page; last item is the current page. */
export interface BreadcrumbsProps extends NativeAttributes<HTMLElement> {
  items: Array<{ label: React.ReactNode; href?: string; onClick?: () => void }>;
  className?: string;
}

/** Progress through a multi-step flow (done, current, upcoming). */
export interface StepsProps extends NativeAttributes<HTMLOListElement> {
  steps: React.ReactNode[];
  current?: number;
  className?: string;
}

/** Page buttons with prev/next and ellipses. */
export interface PaginationProps extends Omit<NativeAttributes<HTMLElement>, 'onChange'> {
  label?: string;
  pageCount: number;
  page?: number;
  defaultPage?: number;
  onChange?: (page: number) => void;
  className?: string;
}

/** Glass top bar: brand, primary nav, then any right-side children (search, bell, account). */
export interface AppHeaderProps extends NativeAttributes<HTMLElement> {
  brand?: React.ReactNode;
  logo?: React.ReactNode;
  brandHref?: string;
  links?: Array<{ label: React.ReactNode; href?: string; active?: boolean; onClick?: () => void }>;
  flat?: boolean;
  className?: string;
  children?: React.ReactNode;
}

/** App navigation column with sections, counts and colored team dots. */
export interface SidebarProps extends NativeAttributes<HTMLElement> {
  header?: React.ReactNode;
  items?: SidebarItem[];
  sections?: Array<{ title?: string; items: SidebarItem[] }>;
  glass?: boolean;
  label?: string;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}

/** Floating glass tab bar for phone layouts. */
export interface TabBarProps extends Omit<NativeAttributes<HTMLElement>, 'onChange' | 'defaultValue'> {
  items: Array<{ value: string; label: string; icon: string }>;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  label?: string;
  className?: string;
}

/** Monospace code panel with title and copy button. */
export interface CodeBlockProps extends Omit<NativeAttributes<HTMLElement>, 'title'> {
  code: string;
  language?: string;
  title?: string;
  className?: string;
}

/** Vertical list of events or steps with status dots. */
export interface TimelineProps extends NativeAttributes<HTMLOListElement> {
  items: Array<{ title: React.ReactNode; description?: React.ReactNode; time?: string; status?: 'done' | 'running' | 'pending' | 'error' }>;
  className?: string;
}

/** One chat turn: user bubble on the right, assistant text on the left with avatar, attachments and actions. */
export interface ChatMessageProps extends Omit<NativeAttributes<HTMLDivElement>, 'role' | 'name'> {
  role?: 'user' | 'assistant' | 'system';
  name?: string;
  avatar?: React.ReactNode;
  streaming?: boolean;
  attachments?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
  children?: React.ReactNode;
}

/** Auto-growing composer: Enter sends, Shift+Enter new line, attach, tools, model slot, send/stop. */
export interface PromptInputProps extends Omit<NativeAttributes<HTMLTextAreaElement>, 'onChange' | 'onSubmit' | 'defaultValue'> {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  onSubmit?: (value: string) => void;
  onStop?: () => void;
  onAttach?: () => void;
  busy?: boolean;
  placeholder?: string;
  attachments?: React.ReactNode;
  tools?: React.ReactNode;
  model?: React.ReactNode;
  maxHeight?: number;
  label?: string;
  className?: string;
}

/** Starter prompts shown before the first message. */
export interface SuggestionChipsProps extends Omit<NativeAttributes<HTMLDivElement>, 'onSelect'> {
  items: Array<string | { label: string; icon?: string }>;
  onSelect?: (label: string) => void;
  className?: string;
}

/** Three pulsing dots while the assistant prepares a reply. */
export interface TypingIndicatorProps extends NativeAttributes<HTMLSpanElement> {
  label?: string;
  className?: string;
}

/** Copy, thumbs up/down and regenerate under an assistant reply. */
export interface MessageActionsProps extends NativeAttributes<HTMLDivElement> {
  text?: string;
  onFeedback?: (v: 'up' | 'down') => void;
  onRetry?: () => void;
}

/** Collapsible card for one tool/function call: name, summary, status, duration, input and output. */
export interface ToolCallProps extends Omit<NativeAttributes<HTMLDivElement>, 'name'> {
  name: string;
  summary?: React.ReactNode;
  status?: 'running' | 'done' | 'error' | 'pending' | 'cancelled';
  icon?: string;
  duration?: string;
  input?: unknown;
  output?: unknown;
  defaultOpen?: boolean;
  className?: string;
}

/** Collapsible “Thinking…” / “Thought for 8s” disclosure for model reasoning. */
export interface ReasoningProps extends NativeAttributes<HTMLDivElement> {
  thinking?: boolean;
  duration?: string;
  label?: string;
  defaultOpen?: boolean;
  className?: string;
  children?: React.ReactNode;
}

/** Task plan with progress bar and step timeline that updates as the agent works. */
export interface AgentPlanProps extends Omit<NativeAttributes<HTMLDivElement>, 'title'> {
  title?: React.ReactNode;
  steps: Array<{ title: React.ReactNode; description?: React.ReactNode; time?: string; status?: 'done' | 'running' | 'pending' | 'error' }>;
  className?: string;
}

/** Human-in-the-loop request: what the agent wants to do, risk level, details, Deny / Always allow / Allow once. */
export interface ApprovalCardProps extends Omit<NativeAttributes<HTMLDivElement>, 'title'> {
  title?: React.ReactNode;
  description?: React.ReactNode;
  detail?: string;
  risk?: 'low' | 'medium' | 'high';
  approveLabel?: string;
  denyLabel?: string;
  onApprove?: () => void;
  onDeny?: () => void;
  onAlwaysAllow?: () => void;
  className?: string;
}

/** Numbered source pills for grounded answers; pair with inline Citation markers. */
export interface SourceListProps extends NativeAttributes<HTMLDivElement> {
  sources: Array<{ title: string; href?: string; domain?: string }>;
  className?: string;
}

/** Inline numbered citation marker linking to a source. */
export interface CitationProps extends NativeAttributes<HTMLAnchorElement> {
  n: number;
  href?: string;
}

/** File attached to a prompt or message, with type tag, name, size and remove. */
export interface AttachmentChipProps extends Omit<NativeAttributes<HTMLSpanElement>, 'name'> {
  name: string;
  size?: string;
  onRemove?: () => void;
  className?: string;
}

/** Status dot + word for an agent or run: idle, thinking, running, waiting, done, error. */
export interface AgentStatusProps extends NativeAttributes<HTMLSpanElement> {
  status?: 'idle' | 'thinking' | 'running' | 'waiting' | 'done' | 'error';
  label?: string;
  className?: string;
}

/** Compact select for choosing a model or agent. */
export interface ModelPickerProps extends Omit<NativeAttributes<HTMLButtonElement>, 'onChange' | 'defaultValue'> {
  label?: string;
  options: Array<string | { value: string; label: React.ReactNode }>;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  width?: number;
  className?: string;
}

/** Context/usage meter that turns orange above 70% and red above 90%. */
export interface TokenMeterProps extends NativeAttributes<HTMLDivElement> {
  used: number;
  limit: number;
  label?: string;
  className?: string;
}

/** Unified diff of a proposed code change with +/− counts. */
export interface DiffViewProps extends NativeAttributes<HTMLElement> {
  lines: string[]; // each starts with '+', '-' or ' '
  filename?: string;
  className?: string;
}

/** Sidebar list of chats or agent runs, grouped by date, with live status. */
export interface ConversationListProps extends NativeAttributes<HTMLElement> {
  groups: Array<{ label: string; items: Array<{ title: string; href?: string; active?: boolean; status?: string; onClick?: () => void }> }>;
  label?: string;
  className?: string;
}

/** Side panel for an agent's output (document, code, preview) with tabs and actions. */
export interface ArtifactPanelProps extends Omit<NativeAttributes<HTMLElement>, 'title'> {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  icon?: string;
  tabs?: string[];
  tab?: string;
  onTabChange?: (v: string) => void;
  actions?: React.ReactNode;
  className?: string;
  children?: React.ReactNode;
}

/** Label + control + hint/error wrapper; adds a required asterisk or an (optional) marker. */
export interface FieldProps extends Omit<NativeAttributes<HTMLDivElement>, 'children'> {
  label?: React.ReactNode;
  hint?: React.ReactNode;
  error?: React.ReactNode;
  required?: boolean;
  optional?: boolean;
  id?: string;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode | ((id: string) => React.ReactNode);
}

/** Labelled input with prefix/suffix, attached add-ons, password reveal, strength meter, clear button, sizes and validation states. */
export interface TextFieldProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'prefix'> {
  ref?: React.Ref<HTMLInputElement>;
  label?: string;
  hint?: React.ReactNode;
  error?: React.ReactNode;
  required?: boolean;
  optional?: boolean;
  icon?: string;
  prefix?: string | React.ReactNode; // inline text/icon name/node before the value, e.g. '$' or 'https://'
  suffix?: string | React.ReactNode; // inline after the value, e.g. 'kg' or '.com'
  prefixAddon?: React.ReactNode; // attached box on the left, e.g. 'https://'
  suffixAddon?: React.ReactNode; // attached box on the right, e.g. 'USD'
  trailing?: React.ReactNode;
  clearable?: boolean;
  revealable?: boolean;
  showStrength?: boolean;
  onValueChange?: (value: string) => void;
  size?: 'sm' | 'md' | 'lg';
  pill?: boolean;
}

/** TextField preset for passwords: lock icon, show/hide toggle, optional strength meter. */
export interface PasswordFieldProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'prefix'> {
  ref?: React.Ref<HTMLInputElement>;
  label?: string;
  showStrength?: boolean;
  revealable?: boolean;
  error?: React.ReactNode;
  hint?: React.ReactNode;
  required?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

/** Pill search input that can hold search tags (tokens); Enter turns the text into a tag, Backspace removes the last one. */
export interface SearchFieldProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'prefix'> {
  ref?: React.Ref<HTMLInputElement>;
  tags?: Array<string | { label: string }>;
  onTagsChange?: (tags: Array<string | { label: string }>) => void;
  onSearch?: (query: string, tags: Array<string | { label: string }>) => void;
  onClear?: () => void;
  tagOnEnter?: boolean;
  size?: 'sm' | 'md';
}

/** Multi-line input with sizes, required/optional, error and character count. */
export interface TextareaProps extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'size'> {
  ref?: React.Ref<HTMLTextAreaElement>;
  label?: string;
  hint?: React.ReactNode;
  error?: React.ReactNode;
  required?: boolean;
  optional?: boolean;
  maxLength?: number;
  showCount?: boolean;
  rows?: number;
  size?: 'sm' | 'md';
}

/** Design dropdown (no native select): single or multiple, optional search box, groups, icons, descriptions, clearable, keyboard support. */
export interface SelectBaseProps extends Omit<NativeAttributes<HTMLButtonElement>, 'onChange' | 'defaultValue'> {
  defaultQuery?: string;
  optional?: boolean;
  options: Array<string | SelectOption>;
  searchable?: boolean;
  searchPlaceholder?: string;
  onSearch?: (q: string) => void;
  loading?: boolean;
  clearable?: boolean;
  label?: string;
  placeholder?: string;
  icon?: string;
  size?: 'sm' | 'md';
  width?: number | string;
  menuWidth?: number;
  maxHeight?: number;
  maxChips?: number;
  emptyText?: string;
  defaultOpen?: boolean;
  ariaLabel?: string; // name when there is no visible label
  className?: string;
  style?: React.CSSProperties;
  name?: string; // submitted with the form
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  error?: React.ReactNode;
  hint?: React.ReactNode;
  onBlur?: () => void; // focus left the control
}
/** `multiple` decides the value type: one string, or a list of strings. */
export type SelectProps = SelectBaseProps & (
  | { multiple?: false; value?: string; defaultValue?: string; onChange?: (value: string) => void }
  | { multiple: true; value?: string[]; defaultValue?: string[]; onChange?: (value: string[]) => void }
);

/** Select preset with multiple=true, search and clear: chips in the trigger, checkboxes in the list. */
export interface MultiSelectProps extends SelectBaseProps {
  value?: string[];
  defaultValue?: string[];
  onChange?: (value: string[]) => void;
}

/** Combobox: type to filter suggestions (or fetch them with onSearch + loading), match highlighted, keyboard navigation, free text allowed. */
export interface AutocompleteProps extends Omit<NativeAttributes<HTMLInputElement>, 'onChange' | 'onSelect' | 'onSubmit' | 'defaultValue' | 'prefix'> {
  options?: Array<string | SelectOption>;
  value?: string;
  defaultValue?: string;
  onChange?: (text: string) => void;
  onSelect?: (option: SelectOption) => void;
  onSearch?: (q: string) => void;
  onSubmit?: (text: string) => void;
  loading?: boolean;
  filter?: boolean;
  limit?: number;
  allowFreeText?: boolean;
  openOnFocus?: boolean;
  clearable?: boolean;
  label?: string;
  placeholder?: string;
  icon?: string | null;
  prefix?: string | React.ReactNode; // inline text/icon name/node before the value, e.g. '$' or 'https://'
  suffix?: string | React.ReactNode; // inline after the value, e.g. 'kg' or '.com'
  size?: 'sm' | 'md' | 'lg';
  pill?: boolean;
  emptyText?: string;
  footer?: React.ReactNode;
  defaultOpen?: boolean;
  className?: string;
  style?: React.CSSProperties;
  name?: string; // submitted with the form
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  error?: React.ReactNode;
  hint?: React.ReactNode;
  onBlur?: () => void; // focus left the control
}

/** Multi-value input: type and press Enter or comma to add tags, Backspace to remove; optional suggestions, max and allowCustom. */
export interface TagInputProps extends Omit<NativeAttributes<HTMLInputElement>, 'onChange' | 'defaultValue' | 'prefix'> {
  defaultQuery?: string;
  value?: string[];
  defaultValue?: string[];
  onChange?: (tags: string[]) => void;
  suggestions?: Array<string | SelectOption>;
  allowCustom?: boolean;
  max?: number;
  limit?: number;
  label?: string;
  placeholder?: string;
  icon?: string;
  size?: 'sm' | 'md';
  defaultOpen?: boolean;
  className?: string;
  style?: React.CSSProperties;
  name?: string; // submitted with the form
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  error?: React.ReactNode;
  hint?: React.ReactNode;
  onBlur?: () => void; // focus left the control
}

/** Numeric field with design +/− buttons, arrow-key stepping, min/max clamp, prefix/suffix. */
export interface NumberInputProps extends Omit<NativeAttributes<HTMLInputElement>, 'onChange' | 'defaultValue' | 'prefix'> {
  value?: number | string;
  defaultValue?: number | string;
  onChange?: (value: number | string) => void;
  min?: number;
  max?: number;
  step?: number;
  label?: string;
  hint?: React.ReactNode;
  error?: React.ReactNode;
  placeholder?: string;
  prefix?: string | React.ReactNode; // inline text/icon name/node before the value, e.g. '$' or 'https://'
  suffix?: string | React.ReactNode; // inline after the value, e.g. 'kg' or '.com'
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  id?: string;
  className?: string;
  style?: React.CSSProperties;
}

/** One-time code: N boxes, auto-advance, paste fills all, onComplete when full. */
export interface InputOTPProps extends Omit<NativeAttributes<HTMLDivElement>, 'onChange' | 'defaultValue' | 'ref'> {
  ref?: React.Ref<HTMLInputElement>; // the first box
  length?: number;
  value?: string;
  defaultValue?: string;
  onChange?: (code: string) => void;
  onComplete?: (code: string) => void;
  alphanumeric?: boolean;
  separatorAt?: number;
  label?: string;
  className?: string;
  name?: string; // submitted with the form
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  error?: React.ReactNode;
  hint?: React.ReactNode;
  onBlur?: () => void; // focus left the control
}

/** Time slot dropdown built on Select (searchable), 12h or 24h, configurable step and hours. */
export interface TimePickerProps extends Omit<NativeAttributes<HTMLButtonElement>, 'onChange' | 'defaultValue'> {
  value?: string; // 'HH:mm'
  defaultValue?: string;
  onChange?: (value: string) => void;
  step?: number; // minutes
  startHour?: number;
  endHour?: number;
  use24h?: boolean;
  searchable?: boolean;
  label?: string;
  placeholder?: string;
  width?: number | string;
  className?: string;
  style?: React.CSSProperties;
  name?: string; // submitted with the form
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  error?: React.ReactNode;
  hint?: React.ReactNode;
  onBlur?: () => void; // focus left the control
}

/** Swatch grid plus hex field. */
export interface ColorPickerProps extends Omit<NativeAttributes<HTMLInputElement>, 'onChange' | 'defaultValue'> {
  value?: string;
  defaultValue?: string;
  onChange?: (hex: string) => void;
  swatches?: string[];
  label?: string;
  className?: string;
  style?: React.CSSProperties;
  name?: string; // submitted with the form
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  error?: React.ReactNode;
  hint?: React.ReactNode;
  onBlur?: () => void; // focus left the control
}

/** Custom slider (no native range): pointer drag, keyboard (arrows, Page, Home/End), single value or range, value tooltip. */
export interface SliderProps<V extends number | [number, number] = number | [number, number]> extends Omit<NativeAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  value?: V;
  defaultValue?: V;
  onChange?: (value: [V] extends [[number, number]] ? [number, number] : number) => void;
  min?: number;
  max?: number;
  step?: number;
  label?: string;
  showValue?: boolean;
  format?: (v: number) => string;
  iconStart?: string;
  iconEnd?: string;
  className?: string;
  name?: string; // submitted with the form
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  error?: React.ReactNode;
  hint?: React.ReactNode;
  onBlur?: () => void; // focus left the control
}

/** Click-or-drop zone with a visible label, custom title, hint, sizes and error; pair with FileItem rows. */
export interface FileUploadProps extends Omit<NativeAttributes<HTMLInputElement>, 'title'> {
  onFiles?: (files: File[]) => void;
  accept?: string;
  multiple?: boolean;
  label?: React.ReactNode;
  title?: React.ReactNode;
  hint?: string;
  error?: React.ReactNode;
  required?: boolean;
  size?: 'sm' | 'md';
  disabled?: boolean;
  ariaLabel?: string;
  className?: string;
  style?: React.CSSProperties;
}

/** Form recipe: grid layout, sections, required fields, inline validation on blur, error summary, submit with loading. Includes useForm(), FormRow and FormSection. */
export interface FormProps extends Omit<NativeAttributes<HTMLFormElement>, 'title' | 'onSubmit'> {
  errors?: Record<string, string | undefined>; // listed above the fields; each entry jumps to its field
  columns?: number;
  gap?: number;
  title?: React.ReactNode;
  description?: React.ReactNode;
  error?: React.ReactNode;
  actions?: React.ReactNode;
  onSubmit?: (e: React.FormEvent) => void;
  className?: string;
  children?: React.ReactNode;
}

/** Flex stack with token gaps (gap={4} = 16px). */
export interface StackProps extends NativeAttributes<HTMLElement> {
  direction?: 'column' | 'row';
  gap?: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 8 | 10 | 14 | 16 | string;
  align?: React.CSSProperties['alignItems'];
  justify?: React.CSSProperties['justifyContent'];
  wrap?: boolean;
  as?: keyof React.JSX.IntrinsicElements;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}

/** CSS grid with N equal columns or auto-fill by `min` width. */
export interface GridProps extends NativeAttributes<HTMLElement> {
  columns?: number;
  min?: number;
  gap?: number | string;
  as?: keyof React.JSX.IntrinsicElements;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}

/** Centered page container with max width and responsive side padding. */
export interface ContainerProps extends NativeAttributes<HTMLElement> {
  width?: number | string;
  as?: keyof React.JSX.IntrinsicElements;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}

/** Semantic heading (h1–h6) mapped to the type ramp. */
export interface HeadingProps extends NativeAttributes<HTMLHeadingElement> {
  level?: 1 | 2 | 3 | 4 | 5 | 6;
  size?: 'large-title' | 'title-1' | 'title-2' | 'title-3' | 'headline';
  id?: string;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}

/** Paragraph/inline text with type-ramp size and tone (secondary, accent, danger, success). */
export interface TextProps extends NativeAttributes<HTMLElement> {
  size?: 'body' | 'callout' | 'subhead' | 'footnote' | 'caption-1' | 'caption-2' | 'headline';
  tone?: 'default' | 'secondary' | 'accent' | 'danger' | 'success';
  weight?: number;
  as?: keyof React.JSX.IntrinsicElements;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}

/** Keeps media at a fixed ratio (16:9 default). */
export interface AspectRatioProps extends NativeAttributes<HTMLDivElement> {
  ratio?: number;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}

/** Scrollable region with thin themed scrollbar, keyboard focusable. */
export interface ScrollAreaProps extends NativeAttributes<HTMLDivElement> {
  maxHeight?: number | string;
  label?: string;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}

/** Single show/hide section. */
export interface CollapsibleProps extends Omit<NativeAttributes<HTMLDivElement>, 'title'> {
  title: React.ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
  children?: React.ReactNode;
}

/** Two-state button (bold, mute, pin). */
export interface ToggleProps extends NativeAttributes<HTMLButtonElement> {
  pressed?: boolean;
  defaultPressed?: boolean;
  onPressedChange?: (pressed: boolean) => void;
  icon?: string;
  label?: string;
  size?: 'sm' | 'md';
  disabled?: boolean;
  className?: string;
  children?: React.ReactNode;
}

/** Row of toggles; single or multiple selection (text alignment, view mode, formatting). */
export interface ToggleGroupBaseProps extends Omit<NativeAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  items: Array<{ value: string; icon?: string; text?: React.ReactNode; label?: string; disabled?: boolean }>;
  allowEmpty?: boolean;
  label?: string;
  className?: string;
}
export type ToggleGroupProps = ToggleGroupBaseProps & (
  | { type?: 'single'; value?: string; defaultValue?: string; onChange?: (value: string) => void }
  | { type: 'multiple'; value?: string[]; defaultValue?: string[]; onChange?: (value: string[]) => void }
);

/** Groups related buttons; `attached` joins them into one capsule. */
export interface ButtonGroupProps extends NativeAttributes<HTMLDivElement> {
  attached?: boolean;
  label?: string;
  className?: string;
  children?: React.ReactNode;
}

/** Right-click menu on any area; same items API as Menu. */
export interface ContextMenuProps extends NativeAttributes<HTMLDivElement> {
  items: MenuProps['items'];
  label?: string;
  defaultOpen?: boolean;
  defaultPosition?: { x: number; y: number };
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}

/** Preview card on hover/focus of a link or avatar. */
export interface HoverCardProps extends NativeAttributes<HTMLDivElement> {
  trigger: React.ReactNode;
  defaultOpen?: boolean;
  openDelay?: number;
  width?: number;
  label?: string;
  children?: React.ReactNode;
}

/** Desktop-app style menu bar (File, Edit, View) with dropdown menus. */
export interface MenubarProps extends NativeAttributes<HTMLDivElement> {
  menus: Array<{ label: string; items: MenuProps['items'] }>;
  label?: string;
  className?: string;
}

/** Slides with prev/next glass buttons and dots; keyboard and screen-reader labelled. */
export interface CarouselProps extends NativeAttributes<HTMLElement> {
  index?: number;
  defaultIndex?: number;
  onIndexChange?: (i: number) => void;
  loop?: boolean;
  label?: string;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}

/** Star rating input or read-only display. */
export interface RatingProps extends Omit<NativeAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  value?: number;
  defaultValue?: number;
  onChange?: (v: number) => void;
  max?: number;
  clearable?: boolean;
  showValue?: boolean;
  size?: number;
  label?: string;
  className?: string;
  name?: string; // submitted with the form
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  error?: React.ReactNode;
  hint?: React.ReactNode;
  onBlur?: () => void; // focus left the control
}

/** Hierarchical list (files, folders, categories) with expand/collapse and selection; arrow keys open and close. */
export interface TreeViewProps extends Omit<NativeAttributes<HTMLUListElement>, 'onSelect'> {
  items: TreeNode[];
  expanded?: string[];
  defaultExpanded?: string[];
  onExpandedChange?: (ids: string[]) => void;
  selected?: string;
  defaultSelected?: string;
  onSelect?: (id: string) => void;
  label?: string;
  className?: string;
}

/** Grouped or stacked bars on one axis with hover tooltip, legend (2+ series) and a table view. */
export interface BarChartProps extends Omit<NativeAttributes<HTMLElement>, 'title'> {
  width?: number;
  labels: string[];
  series: Array<{ name: string; data: number[]; color?: string }>;
  stacked?: boolean;
  height?: number;
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  format?: (v: number) => string;
  xLabel?: string;
  allowTable?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

/** Trend over time: 2px lines, crosshair + tooltip on hover, optional area for one series, table view. */
export interface LineChartProps extends Omit<NativeAttributes<HTMLElement>, 'title'> {
  width?: number;
  labels: string[];
  series: Array<{ name: string; data: number[]; color?: string }>;
  area?: boolean;
  height?: number;
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  format?: (v: number) => string;
  allowTable?: boolean;
  className?: string;
}

/** Part-to-whole for ≤5 slices with center total, hover detail and % legend. */
export interface DonutChartProps extends Omit<NativeAttributes<HTMLElement>, 'title'> {
  valueLabel?: React.ReactNode;
  data: Array<{ label: string; value: number; color?: string }>;
  size?: number;
  thickness?: number;
  centerValue?: React.ReactNode;
  centerLabel?: string;
  title?: React.ReactNode;
  format?: (v: number) => string;
  allowTable?: boolean;
  className?: string;
}

/** Tiny inline trend line for tables and stat tiles. */
export interface SparklineProps extends Omit<SvgAttributes, 'color'> {
  data: number[];
  width?: number;
  height?: number;
  color?: string;
  label?: string;
  className?: string;
}

/** Inline text link in accent ink; `external` opens a new tab with an icon. */
export interface LinkProps extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  ref?: React.Ref<HTMLAnchorElement>;
  href: string;
  external?: boolean;
  className?: string;
  children?: React.ReactNode;
}

/** Phone number with a searchable country-code dropdown (search by country or +code) and a tel input. */
export interface PhoneInputProps extends Omit<NativeAttributes<HTMLInputElement>, 'onChange' | 'defaultValue'> {
  value?: string;
  defaultValue?: string;
  onChange?: (number: string) => void;
  country?: string;
  defaultCountry?: string;
  onCountryChange?: (iso: string) => void;
  countries?: Array<[string, string, string]>;
  label?: string;
  placeholder?: string;
  size?: 'sm' | 'md';
  className?: string;
  style?: React.CSSProperties;
  name?: string; // submitted with the form
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  error?: React.ReactNode;
  hint?: React.ReactNode;
  onBlur?: () => void; // focus left the control
}

/** Money amount with the currency symbol, locale grouping (12,00,000 in en-IN), and an attached currency code. */
export interface CurrencyInputProps extends Omit<NativeAttributes<HTMLInputElement>, 'onChange' | 'defaultValue'> {
  value?: number | null;
  defaultValue?: number | null;
  onChange?: (value: number | string | null) => void;
  currency?: string;
  locale?: string;
  decimals?: number;
  showCode?: boolean;
  label?: string;
  placeholder?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  style?: React.CSSProperties;
  name?: string; // submitted with the form
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  error?: React.ReactNode;
  hint?: React.ReactNode;
  onBlur?: () => void; // focus left the control
}

export interface FormRowProps extends NativeAttributes<HTMLDivElement> { span?: number | 'full'; children?: React.ReactNode }
export interface FormSectionProps extends Omit<NativeAttributes<HTMLFieldSetElement>, 'title'> { title: React.ReactNode; description?: React.ReactNode; columns?: number; children?: React.ReactNode }


/** Translations, date and number language, and text direction for everything inside. */
export interface LocaleProviderProps extends NativeAttributes<HTMLDivElement> {
  locale?: string; // BCP 47 tag such as 'ar' or 'hi-IN'
  dir?: 'ltr' | 'rtl';
  messages?: Record<string, string>; // keys are the English strings
  className?: string;
  children?: React.ReactNode;
}

/** Where overlays and popups mount. Default: document.body. `false` renders them in place. */
export interface PortalProviderProps {
  container?: HTMLElement | null | false;
  children?: React.ReactNode;
}
