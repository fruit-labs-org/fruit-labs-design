'use client';
import * as React from 'react';
import { ConfirmDialog } from '@fruit-labs/design';

export default function Demo() {
  return (
    <div
      style={{
        position: 'relative',
        height: 350,
        borderRadius: 20,
        overflow: 'hidden',
        background: 'var(--fd-bg)',
      }}
    >
      <ConfirmDialog
        open
        contained
        tone="danger"
        title="Delete “Billing migration”?"
        description="The project and its 14 files will be removed for everyone. This can’t be undone."
        confirmLabel="Delete"
        {...{
          onCancel() {},
        }}
        {...{
          onConfirm() {},
        }}
      />
    </div>
  );
}
