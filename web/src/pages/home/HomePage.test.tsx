import { describe, expect, it } from 'vitest';
import { render, screen } from '@/test-utils';
import { HomePage } from './HomePage';

describe('HomePage', () => {
  it('lists every cook, and where each was left', () => {
    window.localStorage.setItem('bbq:step:short-ribs', '5');
    render(<HomePage />);

    const rows = screen.getAllByRole('row').slice(1);
    expect(rows.map(r => r.querySelector('a')?.textContent)).toEqual([
      'Light the chimney',
      'Steak',
      'Chicken wings',
      'Whole roast chicken',
      'Cherry-smoked beef short ribs',
    ]);
    expect(rows[4]).toHaveTextContent('Step 6/10');
    expect(rows[1]).toHaveTextContent('6 steps');
    expect(screen.getByRole('link', { name: 'Cherry-smoked beef short ribs' })).toHaveAttribute('href', '/short-ribs');
    window.localStorage.clear();
  });
});
