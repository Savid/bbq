import { createFileRoute } from '@tanstack/react-router';
import { CookPage } from '@/pages/cook/CookPage';

export const Route = createFileRoute('/steak')({
  component: () => <CookPage cook="steak" />,
  head: () => ({ meta: [{ title: 'Steak' }] }),
});
