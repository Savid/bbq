import { createFileRoute } from '@tanstack/react-router';
import { KettlePage } from '@/pages/kettle/KettlePage';

export const Route = createFileRoute('/kettle')({
  component: () => <KettlePage />,
  head: () => ({ meta: [{ title: 'Know your kettle' }] }),
});
