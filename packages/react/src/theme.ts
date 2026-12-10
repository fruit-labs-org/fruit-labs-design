'use client';
import * as React from 'react';
import type { ThemeProviderProps } from './types';
import { attrs, cx } from './utils';

// Element creation is left loose; the public prop types live in types.ts.
const h: any = React.createElement;

/* ---------- Theme ---------- */
const KeyContext = React.createContext<string | null>('fd-theme');
function read(key: string | null) { try { return key ? localStorage.getItem(key) : null; } catch (e) { return null; } }
function write(key: string | null, value: string) { try { if (key) localStorage.setItem(key, value); } catch (e) { /* storage can be blocked */ } }
const dark = () => window.matchMedia('(prefers-color-scheme: dark)');
function show(theme: string) { document.documentElement.setAttribute('data-theme', theme === 'system' ? (dark().matches ? 'dark' : 'light') : theme); }

const ThemeProvider = React.forwardRef<HTMLDivElement, ThemeProviderProps>(function ThemeProvider(props, ref) {
  const key = props.storageKey === undefined ? 'fd-theme' : props.storageKey;
  React.useEffect(function () {
    // A `theme` prop is the app's choice; without one, the stored choice wins.
    if (props.theme) write(key, props.theme);
    const current = () => props.theme || read(key) || 'system';
    const apply = () => show(current());
    apply();
    const mq = dark();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [props.theme, key]);
  return h(KeyContext.Provider, { value: key }, h('div', attrs(props, { ref: ref, className: cx('fd-root', props.className) }), props.children));
});

function watch(changed: () => void) {
  const o = new MutationObserver(changed);
  o.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  return () => o.disconnect();
}
/** The theme on <html>, and a setter that also remembers the choice ('light', 'dark' or 'system'). */
function useTheme(): [string, (theme: 'light' | 'dark' | 'system') => void] {
  const key = React.useContext(KeyContext);
  const theme = React.useSyncExternalStore(watch, () => document.documentElement.getAttribute('data-theme') || 'light', () => 'light');
  const set = React.useCallback((next: 'light' | 'dark' | 'system') => { write(key, next); show(next); }, [key]);
  return [theme, set];
}

export { ThemeProvider, useTheme };
