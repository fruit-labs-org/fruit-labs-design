'use client';
import * as React from 'react';
import { Badge, Button, Drawer, List, ListRow } from '@fruit-labs/design';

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
      <Drawer
        open
        contained
        width={340}
        {...{
          onClose() {},
        }}
        title="Mobile onboarding"
        footer={
          <>
            <Button variant="gray">Cancel</Button>
            <Button>Save</Button>
          </>
        }
      >
        <List>
          <ListRow title="Owner" value="Marco Kim" />
          <ListRow
            title="Status"
            trailing={
              <Badge tone="warning" dot>
                Review
              </Badge>
            }
          />
          <ListRow title="Due" value="Dec 12" />
        </List>
      </Drawer>
    </div>
  );
}
