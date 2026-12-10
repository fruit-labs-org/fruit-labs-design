'use client';
import * as React from 'react';
import { Container } from '@fruit-labs/design';

export default function Demo() {
  return (
    <Container width={480}>
      <div
        style={{
          height: 40,
          borderRadius: 12,
          background: 'var(--fd-fill)',
        }}
      />
    </Container>
  );
}
