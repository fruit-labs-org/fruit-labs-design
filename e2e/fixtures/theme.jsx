import * as React from 'react';
import { createRoot } from 'react-dom/client';
import { Button, ThemeProvider, useTheme } from '@fruit-labs/design';

function Toggle() {
  const [theme, set] = useTheme();
  return <Button onClick={() => set(theme === 'dark' ? 'light' : 'dark')}>{theme}</Button>;
}
createRoot(document.getElementById('root')).render(<ThemeProvider storageKey="my-theme"><Toggle /></ThemeProvider>);
