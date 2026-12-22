import { createFileRoute } from '@tanstack/react-router';
import { CookPage } from '@/pages/cook/CookPage';

export const Route = createFileRoute('/ham')({
  component: () => <CookPage cook="ham" />,
  head: () => ({ meta: [{ title: 'Ham' }] }),
});
