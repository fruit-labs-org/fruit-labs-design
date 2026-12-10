/* Compiled with tsc --strict by types.test.mjs: what an app writes against the published types. */
import * as React from 'react';
import {
  AlertDialog, Badge, Button, Calendar, Card, Checkbox, DatePicker, Dialog, Icon, Modal, Rating, Select, Slider,
  Switch, Table, TextField, Textarea, ToggleGroup, Tooltip, useForm,
} from '../dist/index.js';

type User = { id: number; name: string };
const users: User[] = [{ id: 1, name: 'Ada' }];

export function App() {
  const button = React.useRef<HTMLButtonElement>(null);
  const input = React.useRef<HTMLInputElement>(null);
  const area = React.useRef<HTMLTextAreaElement>(null);
  const div = React.useRef<HTMLDivElement>(null);
  const [one, setOne] = React.useState('a');
  const [many, setMany] = React.useState<string[]>([]);
  const [n, setN] = React.useState(0);
  const [range, setRange] = React.useState<[number, number]>([1, 2]);
  const [date, setDate] = React.useState<Date | null>(null);
  const form = useForm<{ email: string; ok: boolean; plan: string }>({ initialValues: { email: '', ok: false, plan: '' } });

  return (
    <>
      <Button ref={button} aria-label="Save" data-testid="save" id="s" form="f" name="n" title="t" style={{ margin: 0 }} />
      <Badge aria-label="3 new" data-testid="b" id="b" title="t" name="x" form="f">3</Badge>
      <Card title={<b>Title</b>} aria-labelledby="x" onClick={() => {}} />
      <Icon name="check" ref={React.createRef<SVGSVGElement>()} aria-hidden />
      <TextField ref={input} aria-label="Email" {...form.field('email')} />
      <Textarea ref={area} data-testid="bio" />
      <Checkbox ref={input} onChange={(c: boolean) => c} />
      <Switch ref={button} {...form.field('ok', 'checked')} />
      <Select ref={button} options={['a']} value={one} onChange={setOne} />
      <Select multiple options={['a']} value={many} onChange={setMany} />
      <Select options={['a']} {...form.field('plan', 'value')} />
      {/* @ts-expect-error a single select gives one string */}
      <Select options={['a']} onChange={(v: string[]) => v} />
      <Slider value={n} onChange={setN} />
      <Slider value={range} onChange={setRange} />
      <Slider defaultValue={5} onChange={(v) => v.toFixed()} />
      <Rating ref={div} />
      <ToggleGroup items={[{ value: 'a' }]} value={one} onChange={setOne} />
      <DatePicker ref={button} value={date} onChange={setDate} />
      <Calendar mode="range" onChange={(r) => r.start.getTime()} />
      <Modal ref={div} open title="Hi" data-testid="m" />
      <Dialog open title="Hi" />
      <AlertDialog open title="Sure?" />
      <Tooltip content="tip" data-testid="tip">x</Tooltip>
      <Table<User> ref={div} aria-label="Users" rows={users} rowKey="name" columns={[{ key: 'name', header: 'Name', render: (r) => r.name }]} />
      <Table rows={users} rowKey={(u) => u.name} columns={[{ key: 'x', header: 'X', sortValue: (r) => r.id }]} onRowClick={(r) => r.name} />
      {/* @ts-expect-error typo in a row field */}
      <Table<User> rows={users} columns={[{ key: 'name', header: 'Name', render: (r) => r.nmae }]} />
      {/* @ts-expect-error rowKey is not a field of User */}
      <Table<User> rows={users} rowKey="idd" columns={[]} />
    </>
  );
}
