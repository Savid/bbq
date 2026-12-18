import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@/test-utils';
import { cookFor, cookStates } from '@/lib/guide/cooks';
import { KettleStage } from './KettleStage';

const ribsCook = cookFor('short-ribs');
const ribs = cookStates(ribsCook);
const at = (title: string): number => ribsCook.steps.findIndex(s => s.title === title);

describe('KettleStage', () => {
  it('writes notes that follow the snake as it burns', () => {
    const { rerender } = render(<KettleStage state={ribs[at('Build the snake')]!} />);
    expect(screen.getByRole('group', { name: 'Top down' })).toHaveTextContent('Unlit snake');

    rerender(<KettleStage state={ribs[at('Hands off, then top up')]!} />);
    const top = screen.getByRole('group', { name: 'Top down' });
    expect(top).toHaveTextContent('Burning here');
    expect(top).not.toHaveTextContent('Unlit snake');
    expect(screen.getByRole('group', { name: 'Side cutaway' })).toHaveTextContent('Burnt out');
  });

  it('shows a close-up of the chunks on the snake until the grate goes on', () => {
    const side = (): HTMLElement => screen.getByRole('group', { name: 'Side cutaway' });
    const { rerender } = render(<KettleStage state={ribs[at('Build the snake')]!} />);
    expect(side()).not.toHaveTextContent('On the top row');
    rerender(<KettleStage state={ribs[at('Cherry chunks on the top row')]!} />);
    expect(side()).toHaveTextContent('On the top rows5 cmEnd onBare head');
    rerender(<KettleStage state={ribs[at('Let it settle, then throttle down')]!} />);
    expect(side()).not.toHaveTextContent('Close-up');
  });

  it('shows where the lit beads go: on the bare head, or on and against Weber’s end', () => {
    const side = (): HTMLElement => screen.getByRole('group', { name: 'Side cutaway' });
    const { rerender } = render(<KettleStage state={ribs[at('Lit beads onto the head')]!} />);
    // The default snake is three wide, so its head is 4 bare rows of 3.
    expect(side()).toHaveTextContent('Fire travelsLit, on the bare head4 bare rows of 3 under them');
    const weber = cookFor('short-ribs', {}, 'weber');
    const onEnd = weber.steps.findIndex(s => s.title === 'Lit briquettes onto the end');
    rerender(<KettleStage state={cookStates(weber)[onEnd]!} />);
    expect(side()).toHaveTextContent('Lit, on and against the end');
    expect(side()).not.toHaveTextContent('bare');
    rerender(<KettleStage state={ribs[at('Water pan in the middle')]!} />);
    expect(side()).not.toHaveTextContent('Close-up');
  });

  it('tweens between steps: the lid lowers into place as the mix rises', () => {
    const steak = cookStates(cookFor('steak'));
    // Step 3 to 4 puts the grate and the lid on.
    const { container, rerender } = render(<KettleStage state={steak[2]!} next={steak[3]} mix={0.25} />);
    const lidAt = (): string | null | undefined =>
      container
        .querySelector('[aria-label="Side cutaway"] path[fill="none"][d^="M130 235V229"]')
        ?.closest('g[opacity]')
        ?.getAttribute('transform');
    const early = lidAt();
    rerender(<KettleStage state={steak[2]!} next={steak[3]} mix={0.75} />);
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
