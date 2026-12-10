'use client';
import * as React from 'react';
import { TabBar } from '@fruit-labs/design';

export default function Demo() {
  return (
    <div
      style={{
        position: 'relative',
        padding: 24,
        borderRadius: 22,
        overflow: 'hidden',
        background: 'var(--fd-bg)',
      }}
    >
      <TabBar
        items={[
          {
            value: 'home',
            label: 'Home',
            icon: 'home',
          },
          {
            value: 'browse',
            label: 'Browse',
            icon: 'compass',
          },
          {
            value: 'library',
            label: 'Library',
            icon: 'photo',
          },
          {
            value: 'me',
            label: 'Profile',
            icon: 'person',
          },
        ]}
      />
    </div>
  );
}
