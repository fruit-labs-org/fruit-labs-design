import * as React from 'react';
import { createRoot } from 'react-dom/client';
import { Button, Card } from '@fruit-labs/design';

createRoot(document.getElementById('root')).render(
  <div className="fd-root" style={{ padding: 24 }}>
    <div id="plain" className="rounded-md shadow-md font-sans">Tailwind</div>
    <Button>Fruit</Button>
    <Button className="rounded-none bg-red-500">Overridden</Button>
    <Card className="p-0" data-testid="card">Card</Card>
  </div>,
);
