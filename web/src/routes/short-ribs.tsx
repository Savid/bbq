import { createFileRoute } from '@tanstack/react-router';
import { CookPage } from '@/pages/cook/CookPage';

export const Route = createFileRoute('/short-ribs')({
  component: () => <CookPage cook="short-ribs" />,
  head: () => ({ meta: [{ title: 'Cherry-smoked short ribs' }] }),
});
