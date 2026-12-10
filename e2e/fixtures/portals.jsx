import * as React from 'react';
import { createRoot } from 'react-dom/client';
import { Button, Menu, Modal, Popover, Select, Tooltip } from '@fruit-labs/design';

function App() {
  const [first, setFirst] = React.useState(false);
  const [second, setSecond] = React.useState(false);
  return (
    <div className="fd-root" style={{ padding: 40, minHeight: '100vh' }}>
      {/* Everything that used to clip or trap a popup. */}
      <div id="box" style={{ overflow: 'hidden', transform: 'translateZ(0)', height: 70, width: 420, display: 'flex', gap: 12 }}>
        <Menu trigger={<Button>Actions</Button>} items={[{ label: 'Rename' }, { label: 'Delete', danger: true }]} />
        <div style={{ width: 160 }}><Select ariaLabel="Fruit" options={['Mango', 'Plum', 'Kiwi']} /></div>
        <Tooltip content="Copy link"><Button>Tip</Button></Tooltip>
        <Button onClick={() => setFirst(true)}>Open modal</Button>
      </div>
      <p><button id="behind">Behind</button></p>
      <Modal open={first} onClose={() => setFirst(false)} title="First">
        <Select ariaLabel="Size" options={['Small', 'Large']} />
        <Popover trigger={<Button>More</Button>} label="More"><button>Inside popover</button></Popover>
        <Button onClick={() => setSecond(true)}>Open second</Button>
      </Modal>
      <Modal open={second} onClose={() => setSecond(false)} title="Second">Stacked</Modal>
    </div>
  );
}
createRoot(document.getElementById('root')).render(<App />);
