import type { JSX } from 'react';
import { createRootRoute, HeadContent, Outlet } from '@tanstack/react-router';
import { AppShell } from '@/components/Layout/AppShell';
import { useEventStream } from '@/hooks/useEventStream';
import { TimerProvider } from '@/hooks/useTimer';

/** One event stream and one kitchen timer for the whole app. */
function Root(): JSX.Element {
  useEventStream();

  return (
    <TimerProvider>
      <HeadContent />
      <AppShell>
        <Outlet />
      </AppShell>
    </TimerProvider>
  );
}

export const Route = createRootRoute({ component: Root });
