import type { Metadata } from 'next';
import { Button } from '@fruit-labs/design';
import { PageHead } from '@/components/PageHead';

export const metadata: Metadata = { title: 'Page not found' };

export default function NotFound() {
  return (
    <>
      <PageHead color="cherry" title="Page not found" lead={<>That page does not exist.</>} />
      <Button href="/components/">Browse components</Button>
    </>
  );
}
