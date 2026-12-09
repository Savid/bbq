import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@/test-utils';
import { cookStates } from '@/lib/guide/cooks';
import { KettleStage } from './KettleStage';

const ribs = cookStates('short-ribs');

describe('KettleStage', () => {
  it('writes notes that follow the snake as it burns', () => {
    const { rerender } = render(<KettleStage state={ribs[0] ?? ribs[1]!} />);
    expect(screen.getByRole('group', { name: 'Top down' })).toHaveTextContent('Unlit snake');

    rerender(<KettleStage state={ribs[7]!} prev={ribs[6]} />);
    const top = screen.getByRole('group', { name: 'Top down' });
    expect(top).toHaveTextContent('Burning here');
    expect(top).not.toHaveTextContent('Unlit snake');
    expect(screen.getByRole('group', { name: 'Side cutaway' })).toHaveTextContent('Burnt out');
  });

  it('steps on a sideways swipe, not a scroll', () => {
    const onSwipe = vi.fn();
    render(<KettleStage state={ribs[0]!} onSwipe={onSwipe} />);
    const stage = screen.getByRole('group', { name: 'Side cutaway' });

    fireEvent.pointerDown(stage, { clientX: 300, clientY: 100 });
    fireEvent.pointerUp(stage, { clientX: 200, clientY: 110 });
    fireEvent.pointerDown(stage, { clientX: 200, clientY: 100 });
    fireEvent.pointerUp(stage, { clientX: 260, clientY: 300 });

    expect(onSwipe.mock.calls).toEqual([[1]]);
  });
});
