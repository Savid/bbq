import { createFileRoute } from '@tanstack/react-router';
import { FinishPage } from '@/pages/finish/FinishPage';

export const Route = createFileRoute('/finish')({
  component: () => <FinishPage />,
  head: () => ({ meta: [{ title: 'Shut down' }] }),
});
