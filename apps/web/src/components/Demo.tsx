'use client';
import { useEffect, useState } from 'react';
import { demos } from '@/demos';

// Rendered after mount: several demos depend on the current date, locale or window size.
export function Demo({ name, height }: { name: string; height?: number }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const D = (demos as Record<string, React.ComponentType>)[name];
  return (
    <div className="preview" style={{ '--h': height ? `${height}px` : undefined } as React.CSSProperties}>
      {mounted ? <D /> : <noscript>Turn on JavaScript to see this example.</noscript>}
    </div>
  );
}
