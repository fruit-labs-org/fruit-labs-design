'use client';
import * as React from 'react';
import { CommandPalette } from '@fruit-labs/design';

export default function Demo() {
  return (
    <div
      style={{
        position: 'relative',
        height: 430,
        borderRadius: 20,
        overflow: 'hidden',
        background: 'var(--fd-bg)',
      }}
    >
      <CommandPalette
        open
        contained
        {...{
          onClose() {},
        }}
        groups={[
          {
            label: 'Suggestions',
            items: [
              {
                label: 'New project',
                icon: 'plus',
                shortcut: '⌘N',
              },
              {
                label: 'Invite people',
                icon: 'person',
                shortcut: '⌘I',
              },
              {
                label: 'Toggle dark mode',
                icon: 'moon',
              },
            ],
          },
          {
            label: 'Projects',
            items: [
              {
                label: 'Website refresh',
                icon: 'grid',
              },
              {
                label: 'Mobile onboarding',
                icon: 'grid',
              },
            ],
          },
        ]}
      />
    </div>
  );
}
