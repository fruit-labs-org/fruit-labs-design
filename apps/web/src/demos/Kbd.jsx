'use client';
import * as React from 'react';
import { Kbd } from '@fruit-labs/design';

export default function Demo() {
  return (
    <div
      style={{
        display: 'flex',
        gap: 6,
        alignItems: 'center',
        color: 'var(--fd-label-2)',
        fontSize: 14,
      }}
    >
      <Kbd>⌘</Kbd>
      <Kbd>K</Kbd>
      {' Open command menu'}
    </div>
  );
}
