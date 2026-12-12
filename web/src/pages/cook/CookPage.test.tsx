import { afterEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen, within } from '@/test-utils';
import { TimerPill } from '@/components/Feedback/TimerPill';
import { CookPage } from './CookPage';

afterEach(() => window.localStorage.clear());

const docket = (): HTMLElement => screen.getByRole('complementary', { name: 'Docket' });
const runSheetTimes = (): string[] =>
  within(screen.getByRole('list', { name: 'Run sheet' }))
    .getAllByRole('listitem')
    .map(li => li.textContent?.match(/\d{1,2}:\d{2} [ap]m/)?.[0] ?? '');

/** Eat at a set time, so the clock times don't depend on when the test runs. */
function eatAt(time: string): void {
  fireEvent.click(screen.getByRole('radio', { name: /At a set time/ }));
  fireEvent.change(screen.getByLabelText('Eating at'), { target: { value: time } });
}

describe('CookPage', () => {
  it('builds the run sheet from the docket: thickness, doneness and when you eat', () => {
    render(<CookPage cook="steak" />);
    eatAt('19:00');
    // Weber's 2.5 cm steak, medium-rare: 55 minutes all up, so light at 6:05 pm.
    expect(docket()).toHaveTextContent('Take off at51 °C');
    expect(runSheetTimes()[0]).toBe('6:05 pm');
    expect(runSheetTimes().at(-1)).toBe('6:55 pm');

    fireEvent.click(screen.getByRole('radio', { name: /^4 cm/ }));
    fireEvent.click(screen.getByRole('radio', { name: /^Medium ?57/ }));
    // A 4 cm steak adds the cool side, so the fire goes on earlier; medium comes off at 57 °C.
    expect(docket()).toHaveTextContent('Take off at57 °C');
    expect(docket()).toHaveTextContent('4 cm · Medium · Plain');
    expect(runSheetTimes()[0]).toBe('5:54 pm');
    expect(screen.getByRole('heading', { name: /Before you start/ })).toHaveTextContent('by 5:09 pm');
  });

  it('steps through the cook with the buttons and the arrow keys, and keeps its place', () => {
    const { unmount } = render(<CookPage cook="steak" />);
    eatAt('19:00');
    fireEvent.click(screen.getByRole('button', { name: 'Start the cook' }));
    expect(screen.getByText('Step 1 of 6')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Next step' }));
    expect(screen.getByRole('heading', { level: 2, name: 'Spread over one half' })).toBeInTheDocument();

    fireEvent.keyDown(document, { key: 'ArrowRight' });
    fireEvent.keyDown(document, { key: 'ArrowRight' });
    const card = screen.getByRole('article');
    expect(within(card).getByRole('heading', { level: 2, name: 'Sear over the coals' })).toBeInTheDocument();
    expect(card).toHaveTextContent('6:45 pm');
    expect(card).toHaveTextContent('3–4 minutes a side');
    expect(card).toHaveTextContent('Take off at51 °C');
    expect(screen.getByRole('list', { name: 'Kettle settings' })).toHaveTextContent('Lid on');

    fireEvent.keyDown(document, { key: 'ArrowLeft' });
    expect(screen.getByText('Step 3 of 6')).toBeInTheDocument();
    unmount();

    render(<CookPage cook="steak" />);
    expect(screen.getByText('Step 3 of 6')).toBeInTheDocument();
  });

  it('re-plans a cook in progress when the docket changes, without losing the step', () => {
    render(<CookPage cook="steak" />);
    fireEvent.click(screen.getByRole('button', { name: 'Start the cook' }));
    fireEvent.click(screen.getByRole('button', { name: 'Step 4: Sear over the coals' }));

    fireEvent.click(screen.getByRole('button', { name: 'Change' }));
    fireEvent.click(screen.getByRole('radio', { name: /^2 cm/ }));
    fireEvent.click(screen.getByRole('radio', { name: /^Marinated/ }));

    const card = screen.getByRole('article');
    expect(card).toHaveTextContent('Step 4 of 6');
    expect(card).toHaveTextContent('2–3 minutes a side for a 2 cm steak');
    expect(card).toHaveTextContent('Take off at75 °C');
    expect(screen.getByRole('region', { name: 'Docket' })).toHaveTextContent('2 cm · Medium-rare · Marinated');
  });

  it("starts the step's timer, and finishes the cook past the last step", () => {
    render(
      <>
        <CookPage cook="light" />
        <TimerPill />
      </>
    );
    fireEvent.click(screen.getByRole('radio', { name: /^Competition/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Start lighting' }));
    fireEvent.click(screen.getByRole('button', { name: 'Step 5: Wait for grey' }));
    fireEvent.click(screen.getByRole('button', { name: 'Start 40-minute timer' }));
    expect(screen.getByRole('status')).toHaveTextContent('40:00');
    expect(screen.getByRole('status')).toHaveTextContent('Chimney');

    fireEvent.click(screen.getByRole('button', { name: 'Step 7: Grate on, lid on, preheat' }));
    fireEvent.click(screen.getByRole('button', { name: /Finish the cook/ }));
    expect(screen.getByRole('button', { name: 'Start lighting' })).toBeInTheDocument();
  });

  it('scrubs: the slider settles on a step, and its arrows and ticks move by whole steps', () => {
    render(<CookPage cook="wings" />);
    fireEvent.click(screen.getByRole('button', { name: 'Start the cook' }));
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

  it('shows the short ribs’ day', () => {
    render(<CookPage cook="short-ribs" />);
    expect(screen.getByRole('heading', { name: 'How the day runs' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /stall about 4 to 6/ })).toBeInTheDocument();
  });
});
