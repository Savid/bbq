import type { StreamConnection } from '@/hooks/useEventStream';

export interface ServerStatusProps {
  /** The current time in milliseconds, for the age of the last answer. */
  now: number;
  /** The event stream's state. */
  connection: StreamConnection;
}
