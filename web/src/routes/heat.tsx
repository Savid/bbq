import { createFileRoute } from '@tanstack/react-router';
import { HeatPage } from '@/pages/heat/HeatPage';

export const Route = createFileRoute('/heat')({
  component: () => <HeatPage />,
  head: () => ({ meta: [{ title: 'Heat control' }] }),
});
