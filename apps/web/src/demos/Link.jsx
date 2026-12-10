'use client';
import * as React from 'react';
import { Link } from '@fruit-labs/design';

export default function Demo() {
  return (
    <p
      style={{
        margin: 0,
        fontSize: 15,
        color: 'var(--fd-label)',
      }}
    >
      {'Read the '}
      <Link href="#">pricing guide</Link>
      {' or the '}
      <Link href="#" external>
        API docs
      </Link>
      .
    </p>
  );
}
