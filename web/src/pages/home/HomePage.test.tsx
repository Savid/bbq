import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@/test-utils';
import { HomePage } from './HomePage';

describe('HomePage', () => {
  it('offers every cook, and takes you back to the one under way', () => {
    window.localStorage.setItem('bbq:order:short-ribs', JSON.stringify({ answers: {}, eat: 'asap', started: 1 }));
    window.localStorage.setItem('bbq:step:short-ribs', '5');
    window.localStorage.setItem('bbq:step:steak', '3');
    render(<HomePage />);

    const cooks = within(screen.getByRole('region', { name: 'Cooks' })).getAllByRole('link');
    expect(cooks.map(a => a.getAttribute('href'))).toEqual(['/steak', '/wings', '/chicken', '/short-ribs', '/light']);
    expect(cooks[0]).toHaveTextContent('Asks thickness, doneness, marinade, fuel, when you eat');

    // Only a started cook is on the go, at the step it was left on.
    const going = within(screen.getByRole('region', { name: 'On the go' })).getAllByRole('link');
    expect(going).toHaveLength(1);
    expect(going[0]).toHaveTextContent('Cherry-smoked beef short ribsStep 6 of 10');
    window.localStorage.clear();
  });
});
