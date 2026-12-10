'use client';
import { useState } from 'react';
import { Button, SegmentedControl, Slider, TextField } from '@fruit-labs/design';

const colours = { Grape: '#6A3DE8', Cherry: '#C81D32', Blueberry: '#0A66FF' };

// Shows that corners and colour are yours to change.
export function CustomDemo() {
  const [corner, setCorner] = useState(14);
  const [colour, setColour] = useState<keyof typeof colours>('Grape');
  const vars = {
    '--fd-radius-md': `${corner}px`, '--fd-radius-lg': `${Math.round(corner * 1.5)}px`,
    '--fd-radius-pill': corner >= 24 ? '999px' : `${corner}px`, '--fd-accent': colours[colour],
  } as React.CSSProperties;
  return (
    <div className="custom-ui">
      <SegmentedControl label="Colour" options={Object.keys(colours)} value={colour} onChange={(v: string) => setColour(v as keyof typeof colours)} />
      <Slider label="Corner size" min={0} max={24} value={corner} onChange={(v: number) => setCorner(v)} />
      <div className="custom-preview" style={vars}>
        <TextField label="Project name" defaultValue="Fruit stand" />
        <div className="row"><Button>Save</Button><Button variant="gray">Cancel</Button></div>
      </div>
    </div>
  );
}
