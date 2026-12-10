'use client';
import * as React from 'react';
import { ConversationList } from '@fruit-labs/design';

export default function Demo() {
  return (
    <div
      style={{
        maxWidth: 280,
        background: 'var(--fd-surface-2)',
        padding: 12,
        borderRadius: 20,
      }}
    >
      <ConversationList
        groups={[
          {
            label: 'Today',
            items: [
              {
                title: 'Refactor billing module',
                active: true,
                status: 'running',
              },
              {
                title: 'Q3 report summary',
                status: 'done',
              },
            ],
          },
          {
            label: 'Yesterday',
            items: [
              {
                title: 'Onboarding email drafts',
              },
              {
                title: 'Fix flaky tests',
                status: 'error',
              },
            ],
          },
        ]}
      />
    </div>
  );
}
