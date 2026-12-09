import { describe, expect, it } from 'vitest';
import { render, screen, server } from '@/test-utils';
import { healthHandlers } from '@/test-utils/handlers';
import { NOW_MS } from '@/test-utils/time';
import { ServerStatus } from './ServerStatus';

const now = NOW_MS;

describe('ServerStatus', () => {
  it('shows the version and the age of the last answer', async () => {
    server.use(healthHandlers.ok);
    render(<ServerStatus now={now} connection="live" />);

    expect(await screen.findByText('0.1.0')).toBeInTheDocument();
    expect(screen.getByText('12 s ago')).toBeInTheDocument();
    expect(screen.getByText('live')).toHaveAttribute('data-tone', 'ok');
  });

  it('says while it is loading', () => {
    server.use(healthHandlers.pending);
    render(<ServerStatus now={now} connection="live" />);

    expect(screen.getByRole('status')).toHaveTextContent("Loading the server's health…");
  });

  it('says when the server cannot be reached', async () => {
    server.use(healthHandlers.down);
    render(<ServerStatus now={now} connection="live" />);

    expect(await screen.findByRole('alert')).toHaveTextContent('Could not reach the server.');
  });
});
