import { createFileRoute } from '@tanstack/react-router';
import { CookPage } from '@/pages/cook/CookPage';

export const Route = createFileRoute('/wings')({
  component: () => <CookPage cook="wings" />,
  head: () => ({ meta: [{ title: 'Chicken wings' }] }),
});
