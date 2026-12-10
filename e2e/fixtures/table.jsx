import * as React from 'react';
import { createRoot } from 'react-dom/client';
import { Table } from '@fruit-labs/design';

const rows = Array.from({ length: 10000 }, (_, i) => ({ id: i + 1, name: 'Person ' + (i + 1), team: i % 2 ? 'Design' : 'Engineering' }));
const columns = [{ key: 'name', header: 'Name', sortable: true, width: 200 }, { key: 'team', header: 'Team', width: 160 }, { key: 'id', header: 'No.', align: 'right' }];

function App() {
  const [sort, setSort] = React.useState(null);
  const [clicked, setClicked] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  return (
    <div className="fd-root" style={{ padding: 24 }}>
      <div id="big"><Table virtualize maxHeight={400} rows={rows} columns={columns} selectable resizable pinFirstColumn onRowClick={(r) => setClicked(r.name)} /></div>
      <output id="clicked">{clicked}</output>
      <div id="server">
        <Table manual loading={loading} sort={sort} onSortChange={(s) => { setSort(s); setLoading(true); }} rows={rows.slice(0, 3)} columns={columns}
          renderExpanded={(r) => <p>Details for {r.name}</p>} />
      </div>
      <button onClick={() => setLoading(false)}>Loaded</button>
      <output id="sort">{JSON.stringify(sort)}</output>
    </div>
  );
}
createRoot(document.getElementById('root')).render(<App />);
