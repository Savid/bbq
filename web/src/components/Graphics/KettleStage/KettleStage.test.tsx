import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@/test-utils';
import { cookFor, cookStates } from '@/lib/guide/cooks';
import { KettleStage } from './KettleStage';

const ribs = cookStates(cookFor('short-ribs'));

describe('KettleStage', () => {
  it('writes notes that follow the snake as it burns', () => {
    const { rerender } = render(<KettleStage state={ribs[0] ?? ribs[1]!} />);
    expect(screen.getByRole('group', { name: 'Top down' })).toHaveTextContent('Unlit snake');

    rerender(<KettleStage state={ribs[7]!} />);
    const top = screen.getByRole('group', { name: 'Top down' });
    expect(top).toHaveTextContent('Burning here');
    expect(top).not.toHaveTextContent('Unlit snake');
    expect(screen.getByRole('group', { name: 'Side cutaway' })).toHaveTextContent('Burnt out');
  });

  it('tweens between steps: the lid lowers into place as the mix rises', () => {
    const steak = cookStates(cookFor('steak'));
    // Step 2 to 3 puts the grate and the lid on.
    const { container, rerender } = render(<KettleStage state={steak[1]!} next={steak[2]} mix={0.25} />);
    const lidAt = (): string | null | undefined =>
      container
        .querySelector('[aria-label="Side cutaway"] path[fill="none"][d^="M130 235V229"]')
        ?.closest('g[opacity]')
        ?.getAttribute('transform');
    const early = lidAt();
    rerender(<KettleStage state={steak[1]!} next={steak[2]} mix={0.75} />);
    const late = lidAt();
    const drop = (t: string | null | undefined): number => Number(/translate\(0 (-?[\d.]+)\)/.exec(t ?? '')?.[1]);
    expect(drop(early)).toBeLessThan(drop(late));
    expect(drop(late)).toBeLessThan(0);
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
