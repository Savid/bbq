import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@/test-utils';
import { useTimer } from '@/hooks/useTimer';
import { TimerPill } from './TimerPill';

function Starter(): React.JSX.Element {
  const { start } = useTimer();
  return (
    <button type="button" onClick={() => start(1, 'Sear')}>
      start
    </button>
  );
}

afterEach(() => vi.useRealTimers());

describe('TimerPill', () => {
  it('counts down, says when time is up, and stops', () => {
    vi.useFakeTimers();
    render(
      <>
        <Starter />
        <TimerPill />
      </>
    );
    expect(screen.queryByRole('status')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'start' }));
    expect(screen.getByRole('status')).toHaveTextContent('01:00');

    act(() => vi.advanceTimersByTime(30_000));
    expect(screen.getByRole('status')).toHaveTextContent('00:30');

    act(() => vi.advanceTimersByTime(31_000));
    expect(screen.getByRole('status')).toHaveTextContent('00:00');
    expect(screen.getByRole('status')).toHaveTextContent('Time: Sear');

    fireEvent.click(screen.getByRole('button', { name: 'Stop timer' }));
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });
});
