import * as React from 'react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { SearchField } from '@fruit-labs/design';

window.calls = [];
function App() {
  const [value, setValue] = React.useState('');
  return (
    <div className="fd-root" style={{ padding: 24, display: 'grid', gap: 16 }}>
      <SearchField aria-label="Own state" onClear={() => {}} onChange={(e) => window.calls.push(['own', e.target.value])} />
      <SearchField aria-label="Controlled" value={value} onClear={() => setValue('')} onChange={(e) => { window.calls.push(['controlled', e.target.value]); setValue(e.target.value); }} />
      <SearchField aria-label="Untouched" defaultValue="kiwi" onClear={() => {}} onChange={(e) => window.calls.push(['untouched', e.target.value])} />
    </div>
  );
}
// The server's HTML first; the test hydrates it later, like a page whose scripts are slow.
const root = document.getElementById('root');
root.innerHTML = renderToString(<App />);
window.hydrate = () => { hydrateRoot(root, <App />, { onRecoverableError: (e) => window.calls.push(['error', String(e)]) }); };
