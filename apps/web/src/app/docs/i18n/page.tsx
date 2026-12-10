import type { Metadata } from 'next';
import { PageHead } from '@/components/PageHead';
import { Code } from '@/components/Code';
import { RtlDemo } from '@/components/RtlDemo';

export const metadata: Metadata = { title: 'Languages and right-to-left', description: "Translations, locale formats and right-to-left layout in Fruit Design React components." };

export default function I18n() {
  return (
    <>
      <PageHead crumb="Docs" color="grape" title="Languages and right-to-left" lead={<>Translate the built-in text, format dates and numbers for a locale, and mirror the layout.</>} />
      <RtlDemo />
      <h2>Use it</h2>
      <Code>{`import { LocaleProvider } from '@fruit-labs/design';

<LocaleProvider
  locale="ar"
  dir="rtl"
  messages={{ 'Next page': 'الصفحة التالية', 'Remove {name}': 'إزالة {name}' }}
>
  <App />
</LocaleProvider>`}</Code>
      <h2>How it works</h2>
      <ul>
        <li>The key of each message is the English text the component shows. Untranslated keys stay English.</li>
        <li><code>{'{name}'}</code> and <code>{'{n}'}</code> are replaced with values.</li>
        <li>Text you pass as props, such as labels and options, is yours to translate.</li>
        <li><code>locale</code> sets month names, weekdays, dates and number formats. Calendar weeks start as they do in that locale; without one, on Monday.</li>
        <li>Layout follows <code>dir</code>. Charts, code and one-time codes stay left-to-right.</li>
        <li>No translations are bundled.</li>
      </ul>
    </>
  );
}
