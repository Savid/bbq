import { afterEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@/test-utils';
import { HeatPage } from './HeatPage';

afterEach(() => window.localStorage.clear());

describe('HeatPage', () => {
  it('gives Heat Beads by weight, and Weber briquettes by count', () => {
    render(<HeatPage />);
    expect(screen.getByText('chimney full')).toBeInTheDocument();
    expect(screen.getByText(/for Heat Beads Classic \(red bag\)/)).toBeInTheDocument();
    expect(screen.queryByText('45–50')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Competition' }));
    expect(screen.getByText(/for Heat Beads Competition \(black bag\)/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Weber' }));
    expect(screen.getByText('45–50')).toBeInTheDocument();
    // Weber's low indirect is 14–16 per basket.
    expect(screen.getByText('14–16')).toBeInTheDocument();
  });
});
