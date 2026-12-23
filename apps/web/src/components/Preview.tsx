'use client';
import { useEffect, useState, type ReactNode } from 'react';

// Demos run only in the browser: several read the current date or measure the screen.
export function Preview({ children, height }: { children: ReactNode; height?: number }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return (
    <div className="preview" style={{ '--h': `${height ?? 0}px` } as React.CSSProperties}>
      {mounted ? children : <noscript>Turn on JavaScript to see this example.</noscript>}
    </div>
  );
}
