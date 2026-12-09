import type { JSX } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getHealthOptions } from '@/api/@tanstack/react-query.gen';
import { StatusBadge } from '@/components/Feedback/StatusBadge';
import type { StatusTone } from '@/components/Feedback/StatusBadge/StatusBadge.types';
import { formatAge } from '@/lib/format';
import type { ServerStatusProps } from './ServerStatus.types';

const connections: Record<ServerStatusProps['connection'], { label: string; tone: StatusTone }> = {
  connecting: { label: 'connecting', tone: 'neutral' },
  live: { label: 'live', tone: 'ok' },
  reconnecting: { label: 'reconnecting', tone: 'warn' },
};

/** The server in one line: its live stream, version and when it last answered. The stream keeps it fresh. */
export function ServerStatus({ now, connection }: ServerStatusProps): JSX.Element {
  const health = useQuery(getHealthOptions());
  const { label, tone } = connections[connection];

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-caption text-muted">
      <StatusBadge tone={tone}>{label}</StatusBadge>
      {health.isPending ? (
        <p role="status">Loading the server's health…</p>
      ) : health.isError ? (
        <p role="alert" className="text-danger">
          Could not reach the server.
        </p>
      ) : (
        <dl className="flex gap-4">
          <div className="flex gap-1.5">
            <dt>Version</dt>
            <dd className="font-mono text-foreground">{health.data.version}</dd>
          </div>
          <div className="flex gap-1.5">
            <dt>Last answer</dt>
            <dd className="font-mono text-foreground">{formatAge(health.data.at, now)} ago</dd>
          </div>
        </dl>
      )}
    </div>
  );
}
