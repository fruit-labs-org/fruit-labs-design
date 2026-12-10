'use client';
import * as React from 'react';
import { Carousel } from '@fruit-labs/design';

export default function Demo() {
  return (
    <div
      style={{
        maxWidth: 440,
      }}
    >
      <Carousel label="Featured" loop>
        {['var(--fd-tile-grape)', 'var(--fd-tile-tangerine)', 'var(--fd-tile-kiwi)'].map((c, i) => (
          <div
            key={i}
            style={{
              height: 220,
              background: c,
              display: 'flex',
              alignItems: 'flex-end',
              padding: 20,
              color: '#fff',
              fontWeight: 700,
              fontSize: 20,
            }}
          >
            {'Slide ' + (i + 1)}
          </div>
        ))}
      </Carousel>
    </div>
  );
}
