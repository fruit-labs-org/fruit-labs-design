'use client';
import * as React from 'react';
import { CountBadge, List, ListRow, Switch } from '@fruit-labs/design';

export default function Demo() {
  return (
    <div
      style={{
        background: 'var(--fd-surface-2)',
        padding: 16,
        borderRadius: 22,
        maxWidth: 420,
      }}
    >
      <List header="General" footer="Changes apply to all devices.">
        <ListRow
          icon="bell"
          iconColor="var(--fd-tile-cherry)"
          title="Notifications"
          trailing={<CountBadge count={3} />}
          href="#"
        />
        <ListRow
          icon="moon"
          iconColor="var(--fd-tile-grape)"
          title="Dark mode"
          trailing={<Switch label="Dark mode" />}
        />
        <ListRow
          icon="grid"
          iconColor="var(--fd-tile-tangerine)"
          title="Storage"
          value="128 GB"
          href="#"
        />
      </List>
    </div>
  );
}
