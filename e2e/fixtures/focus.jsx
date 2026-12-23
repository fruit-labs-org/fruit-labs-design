import * as React from 'react';
import { createRoot } from 'react-dom/client';
import { Button, CommandPalette, Modal } from '@fruit-labs/design';

// Where the focus is as soon as each panel is on the page, before the browser can handle another key.
window.focusLog = [];
new MutationObserver((records) => {
  for (const r of records) for (const n of r.addedNodes) {
    const panel = n.nodeType === 1 && (n.matches('[role=dialog]') ? n : n.querySelector('[role=dialog]'));
    if (panel) window.focusLog.push(panel.contains(document.activeElement));
  }
}).observe(document.body, { childList: true, subtree: true });

function App() {
  const [open, setOpen] = React.useState('');
  const close = () => setOpen('');
  return (
    <div className="fd-root" style={{ padding: 40 }}>
      <div id="behind">
        {['palette', 'contained', 'step 1'].map((n) => (
          <React.Fragment key={n}>
            <Button onClick={() => setOpen(n)}>{`Open ${n}`}</Button>
            <Button onClick={() => setTimeout(() => setOpen(n))}>{`Later ${n}`}</Button>
          </React.Fragment>
        ))}
      </div>
      <CommandPalette open={open === 'palette'} onClose={close} groups={[{ label: 'Go to', items: [{ label: 'Date' }] }]} />
      <Modal contained open={open === 'contained'} onClose={close} title="Contained"><input aria-label="Name" /></Modal>
      <Modal open={open === 'step 1'} onClose={close} title="Step 1"><Button onClick={() => setOpen('step 2')}>Next</Button></Modal>
      <Modal open={open === 'step 2'} onClose={close} title="Step 2"><input aria-label="City" /></Modal>
    </div>
  );
}
createRoot(document.getElementById('root')).render(<App />);
