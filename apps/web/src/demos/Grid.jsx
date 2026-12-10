'use client';
import * as React from 'react';
import { Grid } from '@fruit-labs/design';

export default function Demo() {
  return (
    <Grid columns={3} gap={3}>
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          style={{
            height: 60,
            borderRadius: 14,
            background: 'var(--fd-fill)',
          }}
        />
      ))}
    </Grid>
  );
}
