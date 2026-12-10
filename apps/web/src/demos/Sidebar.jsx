'use client';
import * as React from 'react';
import { Sidebar } from '@fruit-labs/design';

export default function Demo() {
  return (
    <Sidebar
      header="Orchard"
      sections={[
        {
          items: [
            {
              label: 'Home',
              icon: 'home',
              active: true,
            },
            {
              label: 'Projects',
              icon: 'grid',
              count: 28,
            },
            {
              label: 'Reports',
              icon: 'chart',
            },
            {
              label: 'Inbox',
              icon: 'bell',
              count: 3,
            },
          ],
        },
        {
          title: 'Teams',
          items: [
            {
              label: 'Design',
              color: 'var(--fd-fruit-grape)',
            },
            {
              label: 'Engineering',
              color: 'var(--fd-fruit-kiwi)',
            },
          ],
        },
      ]}
    />
  );
}
