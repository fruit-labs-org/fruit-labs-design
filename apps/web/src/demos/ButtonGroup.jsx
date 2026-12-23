'use client';
import * as React from 'react';
import { Button, ButtonGroup, Stack } from '@fruit-labs/design';

export default function Demo() {
  return (
    <Stack direction="row" gap={6} wrap>
      <ButtonGroup attached label="History">
        <Button variant="gray" icon="chevronLeft">
          Back
        </Button>
        <Button variant="gray" iconRight="chevronRight">
          Next
        </Button>
      </ButtonGroup>
      <ButtonGroup>
        <Button variant="gray">Cancel</Button>
        <Button>Save</Button>
      </ButtonGroup>
    </Stack>
  );
}
