import type { ReactNode } from 'react';
import type { StreamConnection } from '@/hooks/useEventStream';

export interface AppShellProps {
  /** The event stream's state, shown with the server status at the foot. */
  connection: StreamConnection;

  /** The current page. */
  children: ReactNode;
}
