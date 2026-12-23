'use client';
import { useState } from 'react';
import { PortalProvider, SegmentedControl, Select, Slider } from '@fruit-labs/design';
import { Code } from './Code';
import { Preview } from './Preview';
import { build, fonts } from '@/lib/theme';
import { templates } from '@/templates';

const presets = { Blueberry: '#0A66FF', Grape: '#7A4DFF', Cherry: '#D11D33', Tangerine: '#F07A00', Lime: '#1B8A3E' };
const Screen = templates['onboarding'];

export function ThemeBuilder() {
  const [accent, setAccent] = useState<string>(presets.Blueberry);
  const [radius, setRadius] = useState(1);
  const [font, setFont] = useState('DM Sans');
  const [mode, setMode] = useState('light');
  const theme = build({ accent, radius, font });
  const vars = theme[mode as 'light' | 'dark'];
  return (
    <>
      <div className="controls">
        <fieldset>
          <legend>Accent</legend>
          {Object.entries(presets).map(([name, hex]) => (
            <button key={name} className="pick" style={{ background: hex }} aria-label={name} aria-pressed={accent === hex} onClick={() => setAccent(hex)} />
          ))}
          <label>
            Custom <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} />
          </label>
        </fieldset>
        <div className="control">
          <span>Corner size</span>
          <Slider label="Corner size" min={0} max={1.6} step={0.1} value={radius} onChange={(v: number) => setRadius(v)} showValue format={(v: number) => `${v.toFixed(1)}×`} />
        </div>
        <Select label="Font" options={Object.keys(fonts)} value={font} onChange={(v: string) => setFont(v)} />
        <SegmentedControl label="Preview mode" options={[{ value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }]} value={mode} onChange={setMode} />
      </div>
      <div className="template themed" data-theme={mode} style={{ ...vars, fontFamily: vars['--fd-font-sans' as keyof typeof vars] } as React.CSSProperties}>
        <PortalProvider container={false}><Preview><Screen /></Preview></PortalProvider>
      </div>
      <h2>Your CSS</h2>
      <Code>{theme.css}</Code>
      <p>Save it as <code>theme.css</code> and import it after the Fruit Design tokens. Fonts other than system fonts must be loaded by your app.</p>
    </>
  );
}
