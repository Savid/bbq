import { createFileRoute } from '@tanstack/react-router';
import { CookPage } from '@/pages/cook/CookPage';

export const Route = createFileRoute('/lamb-chops')({
  component: () => <CookPage cook="lamb-chops" />,
  head: () => ({ meta: [{ title: 'Lamb chops' }] }),
});
