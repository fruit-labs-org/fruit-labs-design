import * as React from 'react';
import { createRoot } from 'react-dom/client';
import { Controller, useForm as useHookForm } from 'react-hook-form';
import {
  Autocomplete, Button, Checkbox, ColorPicker, CurrencyInput, DatePicker, Form, InputOTP, MultiSelect, PhoneInput,
  Rating, Select, Slider, Switch, TagInput, TextField, TimePicker, useForm,
} from '@fruit-labs/design';

const day = (n) => new Date(2026, 0, n);

/** Plain HTML submit: every value arrives through FormData. */
function Native() {
  const [out, setOut] = React.useState('');
  return (
    <form id="native" onSubmit={(e) => {
      e.preventDefault();
      const data = new FormData(e.currentTarget);
      setOut(JSON.stringify(Object.fromEntries([...new Set(data.keys())].map((k) => [k, data.getAll(k).join('|')]))));
    }}>
      <DatePicker name="date" label="Date" defaultValue={day(5)} />
      <DatePicker name="range" label="Range" mode="range" defaultValue={{ start: day(5), end: day(9) }} />
      <TimePicker name="time" label="Time" defaultValue="09:30" />
      <ColorPicker name="color" label="Color" defaultValue="#7A4DFF" />
      <Select name="one" ariaLabel="One" options={['a', 'b']} defaultValue="b" />
      <MultiSelect name="many" label="Many" options={['a', 'b', 'c']} defaultValue={['a', 'c']} />
      <Autocomplete name="combo" label="Combo" options={['x']} defaultValue="free text" />
      <TagInput name="tags" label="Tags" defaultValue={['red', 'blue']} />
      <Slider name="volume" label="Volume" defaultValue={40} />
      <Slider name="price" label="Price" defaultValue={[10, 20]} />
      <Rating name="stars" defaultValue={4} />
      <Switch name="wifi" label="Wifi" defaultChecked />
      <Switch name="off" label="Off" />
      <Checkbox name="terms" label="Terms" defaultChecked />
      <PhoneInput name="phone" label="Phone" defaultValue="98765" />
      <CurrencyInput name="amount" label="Amount" defaultValue={12000} />
      <InputOTP name="otp" label="Code" length={4} defaultValue="1234" />
      <TextField name="skip" label="Disabled" defaultValue="no" disabled />
      <DatePicker name="skipDate" label="Disabled date" disabled defaultValue={day(1)} />
      <Button type="submit">Send</Button>
      <output>{out}</output>
    </form>
  );
}

/** useForm: rules, first invalid field focused, summary links. */
function Hooked() {
  const [out, setOut] = React.useState('');
  const form = useForm({
    initialValues: { name: '', plan: '', when: null, agree: false },
    rules: { name: { required: 'Name is missing.' }, plan: { required: 'Pick a plan.' }, when: { required: 'Pick a day.' }, agree: { required: 'Agree first.' } },
    onSubmit: (v) => setOut(JSON.stringify({ name: v.name, plan: v.plan, agree: v.agree, when: !!v.when })),
  });
  return (
    <Form id="hooked" onSubmit={form.handleSubmit} errors={form.errors} columns={1} actions={<Button type="submit">Save</Button>}>
      <TextField label="Full name" {...form.field('name')} />
      <Select label="Plan" options={['free', 'pro']} {...form.field('plan', 'value')} />
      <DatePicker label="Start" {...form.field('when', 'value')} />
      <Checkbox label="I agree" {...form.field('agree', 'checked')}>I agree</Checkbox>
      <output>{out}</output>
    </Form>
  );
}

/** react-hook-form: register for native inputs, Controller (value, onChange, onBlur, name, ref) for the rest. */
function Rhf() {
  const [out, setOut] = React.useState('');
  const { register, control, handleSubmit } = useHookForm({ defaultValues: { email: '', size: '', level: 0 } });
  return (
    <form id="rhf" noValidate onSubmit={handleSubmit((v) => setOut(JSON.stringify(v)))}>
      <TextField label="Email" {...register('email', { required: true })} />
      <Controller name="size" control={control} rules={{ required: 'Pick a size.' }} render={({ field, fieldState }) => <Select label="Size" options={['S', 'M']} {...field} error={fieldState.error?.message} />} />
      <Controller name="level" control={control} render={({ field }) => <Slider label="Level" {...field} />} />
      <Button type="submit">Go</Button>
      <output>{out}</output>
    </form>
  );
}

createRoot(document.getElementById('root')).render(
  <div className="fd-root" style={{ padding: 24, maxWidth: 420 }}><Native /><Hooked /><Rhf /></div>,
);
