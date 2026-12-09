import { createFileRoute } from '@tanstack/react-router';
import { PlanPage } from '@/pages/plan/PlanPage';

export const Route = createFileRoute('/plan')({
  component: () => <PlanPage />,
  head: () => ({ meta: [{ title: 'When do I light it?' }] }),
});
