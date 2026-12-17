import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@/test-utils';
import { TempsPage } from './TempsPage';

describe('TempsPage', () => {
  it('names the doneness and when to take the steak off', () => {
    render(<TempsPage />);
    const slider = screen.getByLabelText('Drag to the temperature inside the steak');
    const readout = (): HTMLElement => slider.parentElement?.querySelector('[aria-live]') as HTMLElement;
    expect(readout()).toHaveTextContent('Medium-rare');

    fireEvent.change(slider, { target: { value: '60' } });
    expect(readout()).toHaveTextContent('60 °C');
    expect(readout()).toHaveTextContent(/Medium$/);
    expect(screen.getByText(/Take it off at/)).toHaveTextContent('Take it off at 57 °C');

    // The small multiples set the slider too.
    fireEvent.click(screen.getByRole('button', { name: /49 °C/ }));
    expect(readout()).toHaveTextContent('Rare');
    expect(screen.getByRole('button', { name: /49 °C/ })).toHaveAttribute('aria-pressed', 'true');
  });

  it('gives the take-off numbers for what is on the grill', () => {
    render(<TempsPage />);
    const quick = (): HTMLElement => screen.getByRole('list', { name: /temperatures$/ });
    expect(quick()).toHaveTextContent('medium-rare51 °Crests to 54 °C');

    // Lamb has its own numbers, Australian Lamb's, not the steak's.
    fireEvent.click(screen.getByRole('button', { name: 'Lamb' }));
    expect(quick()).toHaveTextContent('medium-rare60 °Crests to 63 °C');

    fireEvent.click(screen.getByRole('button', { name: 'Chicken' }));
    expect(quick()).toHaveTextContent('whole or pieces75 °C');
    expect(quick()).not.toHaveTextContent('medium-rare');
  });

  it('carries the doneness to the steak', () => {
    render(<TempsPage />);
    fireEvent.click(screen.getByRole('button', { name: /66 °C/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Cook a medium-well steak' }));
    expect(JSON.parse(window.localStorage.getItem('bbq:cook:steak') ?? '{}')).toMatchObject({
      answers: { kind: 'plain', doneness: 'medium-well' },
    });
    window.localStorage.clear();
  });
});
