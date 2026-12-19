import { createFileRoute } from '@tanstack/react-router';
import { CookPage } from '@/pages/cook/CookPage';

export const Route = createFileRoute('/pork')({
  component: () => <CookPage cook="pork" />,
  head: () => ({ meta: [{ title: 'Pork' }] }),
});
