import { afterEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@/test-utils';
import { TimerPill } from '@/components/Feedback/TimerPill';
import { CookPage } from './CookPage';

afterEach(() => window.localStorage.clear());

describe('CookPage', () => {
  it('steps with the buttons and the arrow keys, and remembers the step', () => {
    const { unmount } = render(<CookPage cook="steak" />);
    expect(screen.getByText('Step 1 of 6')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Next step' }));
    expect(screen.getByText('Step 2 of 6')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Spread over one half' })).toBeInTheDocument();

    fireEvent.keyDown(document, { key: 'ArrowRight' });
    fireEvent.keyDown(document, { key: 'ArrowRight' });
    expect(screen.getByRole('heading', { level: 2, name: 'Sear over the coals' })).toBeInTheDocument();
    expect(screen.getByRole('list', { name: 'Kettle settings' })).toHaveTextContent('Lid on');

    fireEvent.keyDown(document, { key: 'ArrowLeft' });
    expect(screen.getByText('Step 3 of 6')).toBeInTheDocument();
    unmount();

    render(<CookPage cook="steak" />);
    expect(screen.getByText('Step 3 of 6')).toBeInTheDocument();
  });

  it('opens a step from the list and offers the next lesson on the last', () => {
    render(<CookPage cook="steak" />);
    fireEvent.click(screen.getByRole('button', { name: 'Step 6: Rest, then shut down' }));

    const open = screen.getByRole('heading', { level: 2, name: 'Rest, then shut down' });
    expect(open.closest('li')).toHaveAttribute('aria-current', 'step');
    // The other steps stay one line each, and the one just left is a button again.
    expect(screen.getByRole('button', { name: 'Step 1: Light a full chimney' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Next: Wings/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Back' })).toBeEnabled();
  });

  it('scrubs: the slider settles on a step, and its arrows and ticks move by whole steps', () => {
    render(<CookPage cook="wings" />);
    const slider = screen.getByRole('slider', { name: 'Step' });

    fireEvent.change(slider, { target: { value: '2.4' } });
    fireEvent.pointerUp(slider);
    expect(screen.getByText('Step 3 of 7')).toBeInTheDocument();
    expect(slider).toHaveAttribute('aria-valuetext', 'Step 3 of 7: Grate on, lid on, preheat');

    fireEvent.keyDown(slider, { key: 'ArrowRight' });
    expect(screen.getByText('Step 4 of 7')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Jump to 7' }));
    expect(screen.getByRole('heading', { level: 2, name: 'Check, sauce, shut down' })).toBeInTheDocument();
  });

  it("starts the step's timer", () => {
    render(
      <>
        <CookPage cook="light" />
        <TimerPill />
      </>
    );
    fireEvent.click(screen.getByRole('button', { name: 'Step 5: Wait for grey' }));
    fireEvent.click(screen.getByRole('button', { name: 'Start 30-minute timer' }));

    const pill = screen.getByRole('status');
    expect(pill).toHaveTextContent('30:00');
    expect(pill).toHaveTextContent('Chimney');
  });

  it('shows the short ribs’ day', () => {
    render(<CookPage cook="short-ribs" />);
    expect(screen.getByRole('heading', { name: 'How the day runs' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /stall about 4 to 6/ })).toBeInTheDocument();
  });
});
