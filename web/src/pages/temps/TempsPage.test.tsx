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
});
