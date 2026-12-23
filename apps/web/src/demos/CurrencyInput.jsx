'use client';
import * as React from 'react';
import { CurrencyInput } from '@fruit-labs/design';

export default function Demo() {
  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: 16,
        maxWidth: 560,
      }}
    >
      <CurrencyInput label="Annual CTC" currency="INR" locale="en-IN" defaultValue={1200000} style={{ flex: '1 1 200px' }} />
      <CurrencyInput label="Price" currency="USD" locale="en-US" decimals={2} defaultValue={49} style={{ flex: '1 1 200px' }} />
    </div>
  );
}
