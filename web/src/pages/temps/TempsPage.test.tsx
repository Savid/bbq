import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@/test-utils';
import { TempsPage } from './TempsPage';

describe('TempsPage', () => {
  it('names the doneness and when to take the steak off', () => {
    render(<TempsPage />);
    const slider = screen.getByLabelText('Drag to the temperature inside the steak');
    expect(screen.getByText('Medium-rare')).toBeInTheDocument();

    fireEvent.change(slider, { target: { value: '60' } });
    expect(screen.getByText('Medium')).toBeInTheDocument();
    expect(screen.getByText(/take it off the grill at about 57/)).toBeInTheDocument();

    fireEvent.change(slider, { target: { value: '49' } });
    expect(screen.getByText('Rare')).toBeInTheDocument();
  });
});
