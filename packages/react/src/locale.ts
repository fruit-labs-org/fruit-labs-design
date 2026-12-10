'use client';
import * as React from 'react';
import type { LocaleProviderProps } from './types';
import { attrs } from './utils';

const h: any = React.createElement;

export type Translate = (text: string, values?: Record<string, unknown>) => string;
const LocaleContext = React.createContext<{ locale?: string; messages?: Record<string, string> }>({});

/** The built-in English text of the components is the key; `{name}` marks a value. */
function useLocale() {
  const { locale, messages } = React.useContext(LocaleContext);
  const t: Translate = (text, values) => {
    const s = messages?.[text] ?? text;
    return values ? s.replace(/\{(\w+)\}/g, (m, k) => (k in values ? String(values[k]) : m)) : s;
  };
  return { t, locale };
}

const LocaleProvider = React.forwardRef<HTMLDivElement, LocaleProviderProps>(function LocaleProvider(props, ref) {
  const value = React.useMemo(() => ({ locale: props.locale, messages: props.messages }), [props.locale, props.messages]);
  const body = props.dir || props.locale ? h('div', attrs(props, { ref: ref, dir: props.dir, lang: props.locale, className: props.className }), props.children) : props.children;
  return h(LocaleContext.Provider, { value }, body);
});

/** Read the direction at event time, so it follows `dir` on any ancestor. */
const isRtl = (el: Element) => getComputedStyle(el).direction === 'rtl';

export { LocaleProvider, useLocale, isRtl };
