import { createFileRoute } from '@tanstack/react-router';
import { FixPage } from '@/pages/fix/FixPage';

export const Route = createFileRoute('/fix')({
  component: () => <FixPage />,
  head: () => ({ meta: [{ title: 'Fix it' }] }),
});
