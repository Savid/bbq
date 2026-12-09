import { afterEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@/test-utils';
import { PlanPage } from './PlanPage';

afterEach(() => window.localStorage.clear());

describe('PlanPage', () => {
  it('works back from the meal to when the fire goes on', () => {
    render(<PlanPage />);
    // Short ribs at 6:30 pm start 12 h 40 min earlier.
    expect(screen.getByText('Light the fire at').nextElementSibling).toHaveTextContent('5:50 am');

    fireEvent.click(screen.getByRole('button', { name: 'Steak' }));
    expect(screen.getByRole('button', { name: 'Steak' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('Light the fire at').nextElementSibling).toHaveTextContent('5:35 pm');

    fireEvent.change(screen.getByLabelText('Eating at'), { target: { value: '12:00' } });
    expect(screen.getByText('Light the fire at').nextElementSibling).toHaveTextContent('11:05 am');
    expect(JSON.parse(window.localStorage.getItem('bbq:plan') ?? '{}')).toEqual({ cook: 'steak', serve: '12:00' });
  });

  it('says when the fire goes on the day before', () => {
    window.localStorage.setItem('bbq:plan', JSON.stringify({ cook: 'short-ribs', serve: '09:00' }));
    render(<PlanPage />);
    expect(screen.getByText('The day before you eat')).toBeInTheDocument();
  });
});
