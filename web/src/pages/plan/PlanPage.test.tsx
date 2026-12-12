import { afterEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@/test-utils';
import { PlanPage } from './PlanPage';

afterEach(() => window.localStorage.clear());

describe('PlanPage', () => {
  it('works back from the meal to when the fire goes on', () => {
    render(<PlanPage />);
    // Short ribs, wrapped, at 6:30 pm start 11 h 58 min earlier, planned on the long end.
    expect(screen.getByText('Light the fire at').nextElementSibling).toHaveTextContent('6:32 am');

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

  it('plans from the cook’s docket and hands the time back to it', () => {
    window.localStorage.setItem(
      'bbq:cook:short-ribs',
      JSON.stringify({ answers: { rack: 'chuck' }, when: { mode: 'now' }, cooking: false })
    );
    render(<PlanPage />);
    // A chuck rack is planned two hours shorter than plate ribs.
    expect(screen.getByText('Light the fire at').nextElementSibling).toHaveTextContent('8:32 am');

    fireEvent.click(screen.getByRole('button', { name: /Open the short ribs docket/ }));
    expect(JSON.parse(window.localStorage.getItem('bbq:cook:short-ribs') ?? '{}')).toMatchObject({
      answers: { rack: 'chuck' },
      when: { mode: 'at', time: '18:30' },
    });
  });
});
