import * as React from 'react';
import { createRoot } from 'react-dom/client';
import { DatePicker, LocaleProvider } from '@fruit-labs/design';

const query = new URLSearchParams(location.search);
function App() {
  const [range, setRange] = React.useState({ start: new Date('2026-03-02T12:00:00Z'), end: null });
  const zone = query.get('zone') || undefined;
  return (
    <LocaleProvider locale={query.get('locale') || undefined}>
      <div className="fd-root" style={{ padding: 24, maxWidth: 360 }}>
        <form id="f">
          <DatePicker name="stay" label="Stay" mode="range" timeZone={zone} value={range} onChange={setRange} />
        </form>
        <output id="iso">{range.start.toISOString()} {range.end ? range.end.toISOString() : ''}</output>
      </div>
    </LocaleProvider>
  );
}
createRoot(document.getElementById('root')).render(<App />);
