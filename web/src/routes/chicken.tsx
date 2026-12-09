import { createFileRoute } from '@tanstack/react-router';
import { CookPage } from '@/pages/cook/CookPage';

export const Route = createFileRoute('/chicken')({
  component: () => <CookPage cook="chicken" />,
  head: () => ({ meta: [{ title: 'Whole roast chicken' }] }),
});
