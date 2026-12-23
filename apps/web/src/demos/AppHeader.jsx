'use client';
import * as React from 'react';
import { AppHeader, Avatar, IconButton, SearchField } from '@fruit-labs/design';

export default function Demo() {
  return (
    <div
      style={{
        padding: 12,
        background: 'var(--fd-bg)',
        borderRadius: 20,
      }}
    >
      <AppHeader
        brand="Orchard"
        logo={
          <span
            style={{
              width: 28,
              height: 28,
              borderRadius: 8,
              background: 'var(--fd-tile-blueberry)',
            }}
          />
        }
        links={[
          {
            label: 'Projects',
            active: true,
          },
          {
            label: 'Reports',
          },
        ]}
      >
        <SearchField
          placeholder="Search…"
          style={{
            width: 180,
            minWidth: 130,
            flexShrink: 1000,
            maxWidth: '100%',
          }}
        />
        <IconButton icon="bell" label="Notifications" variant="plain" size="sm" />
        <Avatar name="Ada Lovelace" size={32} />
      </AppHeader>
    </div>
  );
}
