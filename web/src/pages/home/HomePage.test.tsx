import { describe, expect, it } from 'vitest';
import { render, screen } from '@/test-utils';
import { HomePage } from './HomePage';

describe('HomePage', () => {
  it('offers the four cooks, and picks up a cook where it was left', () => {
    window.localStorage.setItem('bbq:step:short-ribs', '5');
    render(<HomePage />);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Fire up the kettle.');
    const cooks = screen.getAllByRole('heading', { level: 3 }).map(h => h.textContent);
    expect(cooks).toEqual(['Steak', 'Chicken wings', 'Whole roast chicken', 'Cherry-smoked beef short ribs']);
    expect(screen.getByRole('link', { name: /short ribs.*Pick up at step 6 of 10/i })).toHaveAttribute(
      'href',
      '/short-ribs'
    );
    expect(screen.getByRole('link', { name: /^Steak.*6 steps/i })).toBeInTheDocument();
    window.localStorage.clear();
  });
});
