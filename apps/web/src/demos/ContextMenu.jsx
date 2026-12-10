'use client';
import * as React from 'react';
import { ContextMenu } from '@fruit-labs/design';

export default function Demo() {
  return (
    <ContextMenu
      defaultOpen
      defaultPosition={{
        x: 140,
        y: 30,
      }}
      items={[
        {
          label: 'Open',
          icon: 'file',
        },
        {
          label: 'Rename',
          icon: 'pencil',
          shortcut: '↵',
        },
        {
          label: 'Duplicate',
          icon: 'copy',
          shortcut: '⌘D',
        },
        '-',
        {
          label: 'Delete',
          icon: 'trash',
          danger: true,
        },
      ]}
    >
      <div
        style={{
          height: 250,
          borderRadius: 18,
          border: '1.5px dashed var(--fd-label-3)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'var(--fd-label-2)',
        }}
      >
        Right-click here
      </div>
    </ContextMenu>
  );
}
