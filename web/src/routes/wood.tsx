import { createFileRoute } from '@tanstack/react-router';
import { WoodPage } from '@/pages/wood/WoodPage';

export const Route = createFileRoute('/wood')({
  component: () => <WoodPage />,
  head: () => ({ meta: [{ title: 'Smoking wood guide' }] }),
});
