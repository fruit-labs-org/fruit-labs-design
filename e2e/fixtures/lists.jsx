import * as React from 'react';
import { createRoot } from 'react-dom/client';
import { Autocomplete, Select } from '@fruit-labs/design';

const options = Array.from({ length: 1000 }, (_, i) => `Item ${i + 1}`);
createRoot(document.getElementById('root')).render(
  <div className="fd-root" style={{ padding: 24, maxWidth: 360, display: 'grid', gap: 16 }}>
    <Select label="Long" searchable options={options} />
    <Autocomplete label="Type" options={options} />
  </div>,
);
