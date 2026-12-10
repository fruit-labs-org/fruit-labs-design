'use client';
import * as React from 'react';
import { AspectRatio } from '@fruit-labs/design';

export default function Demo() {
  return (
    <div
      style={{
        maxWidth: 280,
      }}
    >
      <AspectRatio ratio={16 / 9}>
        <div
          style={{
            background: 'var(--fd-fruit-grape)',
          }}
        />
      </AspectRatio>
    </div>
  );
}
