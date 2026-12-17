import { createFileRoute, redirect } from '@tanstack/react-router';
import { editSession } from '@/lib/guide/session';

/** Wings were their own page; they're a cut on the chicken page now, so old links land there with wings picked. */
export const Route = createFileRoute('/wings')({
  beforeLoad: () => {
    editSession('chicken', s => ({ ...s, answers: { ...s.answers, cut: 'wings' } }));
    throw redirect({ to: '/chicken', replace: true });
  },
});
