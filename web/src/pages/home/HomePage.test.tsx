import { afterEach, describe, expect, it } from 'vitest';
import { render, screen, within } from '@/test-utils';
import { HomePage } from './HomePage';

afterEach(() => window.localStorage.clear());

describe('HomePage', () => {
  it('shows each cook as you left it', () => {
    window.localStorage.setItem('bbq:step:short-ribs', '5');
    window.localStorage.setItem(
      'bbq:cook:steak',
      JSON.stringify({ answers: { thickness: '4', doneness: 'rare' }, when: { mode: 'now' }, cooking: true })
    );
    render(<HomePage />);

    const tiles = within(screen.getByRole('list', { name: 'Cooks' })).getAllByRole('link');
    expect(tiles.map(t => t.getAttribute('href'))).toEqual([
      '/steak',
      '/lamb-chops',
      '/chicken',
      '/pork',
      '/ham',
      '/short-ribs',
      '/corn',
    ]);
    expect(tiles[0]).toHaveTextContent('4 cm · Rare · sear first');
    expect(tiles[0]).toHaveTextContent('46 °C');
    expect(tiles[0]).toHaveTextContent('On the grill · step 1 of 8');
    expect(tiles[5]).toHaveTextContent('Left off · step 6 of 13');
    expect(tiles[1]).not.toHaveTextContent('step');
  });
});
