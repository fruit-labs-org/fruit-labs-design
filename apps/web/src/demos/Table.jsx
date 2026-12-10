'use client';
import * as React from 'react';
import { Avatar, Badge, Button, Chip, Pagination, SearchField, Table } from '@fruit-labs/design';

export default function Demo() {
  const tone = {
    Active: 'success',
    Review: 'warning',
    Blocked: 'danger',
    Draft: 'neutral',
  };
  const rows = [
    {
      id: 1,
      name: 'Website refresh',
      owner: 'Ada Lovelace',
      status: 'Active',
      progress: 72,
    },
    {
      id: 2,
      name: 'Mobile onboarding',
      owner: 'Marco Kim',
      status: 'Review',
      progress: 90,
    },
    {
      id: 3,
      name: 'Billing migration',
      owner: 'Jia Song',
      status: 'Blocked',
      progress: 35,
    },
    {
      id: 4,
      name: 'Help center',
      owner: 'Rosa Torres',
      status: 'Draft',
      progress: 10,
    },
  ];
  return (
    <Table
      caption="Projects"
      selectable
      rows={rows}
      toolbar={
        <>
          <SearchField
            placeholder="Search projects"
            style={{
              width: 240,
            }}
          />
          <Chip variant="dashed" icon="plus">
            Status
          </Chip>
          <span
            style={{
              flex: 1,
            }}
          />
          <Button icon="plus">New project</Button>
        </>
      }
      columns={[
        {
          key: 'name',
          header: 'Project',
          sortable: true,
          render: (r) => <b>{r.name}</b>,
        },
        {
          key: 'owner',
          header: 'Owner',
          render: (r) => (
            <span
              style={{
                display: 'inline-flex',
                gap: 10,
                alignItems: 'center',
              }}
            >
              <Avatar name={r.owner} size={26} />
              {r.owner}
            </span>
          ),
        },
        {
          key: 'status',
          header: 'Status',
          render: (r) => (
            <Badge tone={tone[r.status]} dot>
              {r.status}
            </Badge>
          ),
        },
        {
          key: 'progress',
          header: 'Progress',
          sortable: true,
          align: 'right',
          render: (r) => r.progress + '%',
        },
      ]}
      footer={
        <>
          <span>Showing 1–4 of 28</span>
          <Pagination pageCount={7} label="Projects pages" />
        </>
      }
    />
  );
}
