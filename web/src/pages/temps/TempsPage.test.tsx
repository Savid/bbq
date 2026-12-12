import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@/test-utils';
import { TempsPage } from './TempsPage';

describe('TempsPage', () => {
  it('answers what’s my number for the meat and doneness you pick', () => {
    render(<TempsPage />);
    const answer = (): HTMLElement => screen.getByText('Take it off at').parentElement as HTMLElement;
    expect(answer()).toHaveTextContent('51 °C');
    expect(answer()).toHaveTextContent('Rests up to 54 °C');

    fireEvent.click(screen.getByRole('button', { name: 'Chicken' }));
    expect(answer()).toHaveTextContent('75 °C');
    fireEvent.click(screen.getByRole('button', { name: 'Wings' }));
    expect(answer()).toHaveTextContent('77–80 °C');

    fireEvent.click(screen.getByRole('button', { name: 'Low and slow' }));
    expect(answer()).toHaveTextContent('Done when a probe slides in');
  });

  it('names the doneness and when to take the steak off', () => {
    render(<TempsPage />);
    const slider = screen.getByLabelText('Drag to the temperature inside the steak');
    const readout = (): HTMLElement => slider.parentElement?.querySelector('[aria-live]') as HTMLElement;
    expect(readout()).toHaveTextContent('Medium-rare');

    fireEvent.change(slider, { target: { value: '60' } });
    expect(readout()).toHaveTextContent('60 °C');
    expect(readout()).toHaveTextContent(/Medium$/);
    expect(screen.getByText(/and rest it/)).toHaveTextContent('Take it off at 57 °C');

    // The small multiples set the slider too.
    fireEvent.click(screen.getByRole('button', { name: /49 °C/ }));
    expect(readout()).toHaveTextContent('Rare');
    expect(screen.getByRole('button', { name: /49 °C/ })).toHaveAttribute('aria-pressed', 'true');
  });
});
