import { createFileRoute } from '@tanstack/react-router';
import { CookPage } from '@/pages/cook/CookPage';

export const Route = createFileRoute('/corn')({
  component: () => <CookPage cook="corn" />,
  head: () => ({ meta: [{ title: 'Corn on the cob' }] }),
});
