'use client';
import * as React from 'react';
import { Icon } from '@fruit-labs/design';

export default function Demo() {
  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: 16,
        color: 'var(--fd-label)',
      }}
    >
      {Icon.names.map((n) => (
        <Icon key={n} name={n} size={22} />
      ))}
    </div>
  );
}
