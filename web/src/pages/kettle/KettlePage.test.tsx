import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@/test-utils';
import { KettlePage } from './KettlePage';

describe('KettlePage', () => {
  it('shows the part picked on the drawing or in the list', () => {
    render(<KettlePage />);
    expect(screen.getByRole('heading', { level: 2, name: 'Lid vent' })).toBeInTheDocument();

    // The bowl handle is numbered on both drawings.
    fireEvent.click(screen.getAllByRole('button', { name: '6. Bowl handle' })[0] as HTMLElement);
    expect(screen.getByRole('heading', { level: 2, name: 'Bowl handle' })).toBeInTheDocument();
    expect(screen.getAllByText(/iGrill/).length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole('button', { name: /^9 ?Centre ring/ }));
    expect(screen.getByText('Part 9 of 17')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '9. Centre ring' })).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(screen.getByRole('button', { name: 'Next part' }));
    expect(screen.getByRole('heading', { level: 2, name: 'Char-Baskets' })).toBeInTheDocument();
  });
});
