'use client';
import * as React from 'react';
import { Button, Modal, Select, TextField } from '@fruit-labs/design';

export default function Demo() {
  return (
    <div
      style={{
        position: 'relative',
        height: 430,
        borderRadius: 20,
        overflow: 'hidden',
        background: 'var(--fd-bg)',
      }}
    >
      <Modal
        open
        contained
        {...{
          onClose() {},
        }}
        title="Invite people"
        description="They’ll get an email with a link to this project."
        footer={
          <>
            <Button variant="gray">Cancel</Button>
            <Button>Send invite</Button>
          </>
        }
      >
        <TextField label="Email addresses" placeholder="name@company.com" />
        <Select label="Permission" options={['Can view', 'Can edit']} defaultValue="Can edit" />
      </Modal>
    </div>
  );
}
