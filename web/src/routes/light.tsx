import { createFileRoute } from '@tanstack/react-router';
import { CookPage } from '@/pages/cook/CookPage';

export const Route = createFileRoute('/light')({
  component: () => <CookPage cook="light" />,
  head: () => ({ meta: [{ title: 'Light the chimney' }] }),
});
