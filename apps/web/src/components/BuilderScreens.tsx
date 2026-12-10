'use client';
// Preview pages that exist only in the theme builder; /templates is not affected.
import {
  Accordion, Avatar, Badge, BarChart, Button, Calendar, Card, Checkbox, DonutChart, EmptyState, FileItem, FileUpload,
  Grid, List, ListRow, RadioGroup, SearchField, Stack, StatTile, Table, Text, Textarea, TextField, Timeline,
} from '@fruit-labs/design';

const people = [
  { id: 1, name: 'Asha Rao', role: 'Design', status: 'Active' },
  { id: 2, name: 'Liam Chen', role: 'Engineering', status: 'Active' },
  { id: 3, name: 'Noor Ali', role: 'Support', status: 'Invited' },
  { id: 4, name: 'Mateo Cruz', role: 'Sales', status: 'Active' },
];
const title = (text: string) => <h2 style={{ margin: 0 }}>{text}</h2>;
const narrow = { maxWidth: 640, width: '100%', margin: '0 auto' };

function Team() {
  return (
    <Stack gap={4}>
      {title('Team')}
      <SearchField aria-label="Search people" placeholder="Search people" />
      <Card>
        <Table caption="Team members" rowKey="id" selectable rows={people} columns={[
          { key: 'name', header: 'Name', sortable: true },
          { key: 'role', header: 'Role' },
          { key: 'status', header: 'Status', render: (r: (typeof people)[number]) => <Badge tone={r.status === 'Active' ? 'success' : 'warning'} dot>{r.status}</Badge> },
        ]} />
      </Card>
    </Stack>
  );
}

function Analytics() {
  return (
    <Stack gap={4}>
      {title('Analytics')}
      <Grid min={160}>
        <StatTile label="Visits" value="82k" delta="9%" trend="up" good />
        <StatTile label="Sign-ups" value="1,204" delta="3%" trend="up" good />
        <StatTile label="Bounce rate" value="38%" delta="2%" trend="down" good />
      </Grid>
      <Card><BarChart title="Visits per month" labels={['Jan', 'Feb', 'Mar', 'Apr', 'May']} series={[{ name: 'Visits', data: [12, 18, 15, 22, 28] }]} /></Card>
      <Card><DonutChart title="Traffic sources" data={[{ label: 'Search', value: 52 }, { label: 'Direct', value: 30 }, { label: 'Social', value: 18 }]} /></Card>
    </Stack>
  );
}

function Inbox() {
  return (
    <Stack gap={4}>
      {title('Inbox')}
      <List>
        {people.map((p) => <ListRow key={p.id} icon={<Avatar name={p.name} size={32} />} iconColor="transparent" title={p.name} subtitle="Can you look at the latest draft?" value="9:41" />)}
      </List>
      <Card>
        <Stack gap={3}>
          <Textarea label="Reply" rows={3} />
          <div><Button>Send</Button></div>
        </Stack>
      </Card>
    </Stack>
  );
}

function Files() {
  return (
    <Stack gap={4}>
      {title('Files')}
      <FileUpload title="Drop files here" hint="Up to 20 MB each" />
      <Card title="Recent">
        <Stack gap={2}>
          <FileItem name="brand-guide.pdf" size="3.1 MB" />
          <FileItem name="homepage.fig" size="12 MB" />
          <FileItem name="report.xlsx" size="240 KB" progress={60} />
        </Stack>
      </Card>
    </Stack>
  );
}

function Schedule() {
  return (
    <Stack gap={4}>
      {title('Calendar')}
      <Grid min={300}>
        <Card><Calendar /></Card>
        <Card title="Today">
          <Timeline items={[{ title: 'Stand-up', time: '09:30' }, { title: 'Design review', time: '11:00' }, { title: 'Release', time: '16:00' }]} />
        </Card>
      </Grid>
    </Stack>
  );
}

function Profile() {
  return (
    <Stack gap={4} style={narrow}>
      <Stack direction="row" gap={3} align="center">
        <Avatar name="Asha Rao" size={64} />
        <div>{title('Asha Rao')}<Text tone="secondary">Product designer</Text></div>
      </Stack>
      <Card title="Details">
        <Stack gap={3}>
          <TextField label="Full name" defaultValue="Asha Rao" />
          <TextField label="Email" type="email" defaultValue="asha@example.com" />
          <Textarea label="About" rows={3} />
          <div><Button>Save changes</Button></div>
        </Stack>
      </Card>
    </Stack>
  );
}

function Checkout() {
  return (
    <Stack gap={4} style={narrow}>
      {title('Checkout')}
      <Card title="Delivery">
        <Stack gap={3}>
          <TextField label="Full name" />
          <TextField label="Address" />
          <RadioGroup label="Shipping" defaultValue="Standard" options={['Standard', 'Express']} />
        </Stack>
      </Card>
      <Card title="Order">
        <List><ListRow title="Pro plan" value="$12" /><ListRow title="Total" value="$12" /></List>
        <Stack gap={3}>
          <Checkbox>I accept the terms</Checkbox>
          <Button block>Place order</Button>
        </Stack>
      </Card>
    </Stack>
  );
}

function Landing() {
  return (
    <Stack gap={6} align="center" style={{ textAlign: 'center', paddingBlock: 32 }}>
      <Badge tone="accent">New</Badge>
      <h2 style={{ margin: 0, fontSize: 44, lineHeight: 1.1 }}>Ship your product faster</h2>
      <Text tone="secondary">One place for your team to plan, build and release.</Text>
      <Stack direction="row" gap={2}><Button size="lg">Get started</Button><Button size="lg" variant="gray">See demo</Button></Stack>
      <Grid min={200} style={{ width: '100%' }}>
        {['Plan', 'Build', 'Release'].map((t) => <Card key={t} title={t}><Text tone="secondary">Everything you need to {t.toLowerCase()} with confidence.</Text></Card>)}
      </Grid>
    </Stack>
  );
}

function Help() {
  return (
    <Stack gap={4} style={narrow}>
      {title('Help centre')}
      <SearchField aria-label="Search help" placeholder="Search help" />
      <Accordion items={['How do I invite my team?', 'Can I change my plan?', 'Where are my invoices?'].map((q) => ({ title: q, content: 'Open Settings, then follow the steps on screen.' }))} />
    </Stack>
  );
}

function NotFound() {
  return <EmptyState icon="search" title="Page not found" description="The page you wanted has moved or never existed." action={<Button>Go home</Button>} />;
}

export const extraScreens: Record<string, React.ComponentType> = {
  team: Team, analytics: Analytics, inbox: Inbox, files: Files, calendar: Schedule, profile: Profile,
  checkout: Checkout, landing: Landing, help: Help, 'not-found': NotFound,
};
