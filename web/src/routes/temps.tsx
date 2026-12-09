import { createFileRoute } from '@tanstack/react-router';
import { TempsPage } from '@/pages/temps/TempsPage';

export const Route = createFileRoute('/temps')({
  component: () => <TempsPage />,
  head: () => ({ meta: [{ title: 'Temperature cheat sheet' }] }),
});
