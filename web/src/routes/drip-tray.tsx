import { createFileRoute } from '@tanstack/react-router';
import { DripTrayPage } from '@/pages/drip-tray/DripTrayPage';

export const Route = createFileRoute('/drip-tray')({
  component: () => <DripTrayPage />,
  head: () => ({ meta: [{ title: 'Drip tray' }] }),
});
