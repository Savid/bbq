import { afterEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen, within } from '@/test-utils';
import { TimerPill } from '@/components/Feedback/TimerPill';
import { CookPage } from './CookPage';

afterEach(() => window.localStorage.clear());

/** A readout's value as a screen reader reads it, without the rolling copy drawn for the eye. */
function readout(label: string): string | null | undefined {
  const value = within(screen.getByLabelText('The numbers')).getByText(label).nextElementSibling?.cloneNode(true);
  if (!(value instanceof Element)) return undefined;
  for (const hidden of value.querySelectorAll('[aria-hidden="true"]')) hidden.remove();
  return value.textContent;
}

describe('CookPage', () => {
  it('tailors the steak to its thickness and doneness', () => {
    render(<CookPage cook="steak" />);
    // 2.5 cm, medium-rare until told otherwise: Weber's 6–8 minutes, off at 51 °C.
    expect(screen.getByRole('radio', { name: /^2\.5 cm/ })).toBeChecked();
    expect(readout('Off at')).toBe('51 °C');
    expect(readout('On the grill')).toBe('6–8 min');

    fireEvent.click(screen.getByRole('radio', { name: /Well done/ }));
    expect(readout('Off at')).toBe('65 °C');

    // Marinated or tenderised steak cooks to 75 °C, so it stops asking how it's liked.
    fireEvent.click(screen.getByRole('radio', { name: /^Marinated or tenderised/ }));
    expect(screen.queryByRole('group', { name: 'How do you like it?' })).not.toBeInTheDocument();
    expect(readout('Off at')).toBe('75 °C');
    fireEvent.click(screen.getByRole('radio', { name: /^Plain/ }));
    expect(readout('Off at')).toBe('65 °C');

    // Only a 4 cm steak asks which way round; it sears first unless told to reverse.
    expect(screen.queryByRole('group', { name: 'Which way round?' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('radio', { name: /^4 cm/ }));
    expect(screen.getByRole('group', { name: 'Which way round?' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Finish on the cool side/ })).toBeInTheDocument();

    // 5 cm is always Weber's reverse sear: off the cool side 10 °C under the 68 °C it ends at.
    fireEvent.click(screen.getByRole('radio', { name: /^5 cm/ }));
    expect(screen.queryByRole('group', { name: 'Which way round?' })).not.toBeInTheDocument();
    expect(readout('Off the cool side at')).toBe('58 °C');
    expect(screen.getByRole('button', { name: /Light 1 kg of Classic/ })).toBeInTheDocument();
  });

  it('prints the run sheet back from when you eat', () => {
    render(<CookPage cook="steak" />);
    fireEvent.click(screen.getByRole('button', { name: 'Set a time' }));
    fireEvent.change(screen.getByLabelText('Eat at'), { target: { value: '18:30' } });

    // 55 minutes from lighting the chimney to eating.
    expect(readout('Light up at')).toBe('5:35 pm');
    const sheet = screen.getByRole('region', { name: 'Run sheet' });
    expect(within(sheet).getByRole('button', { name: /Light 3 kg of Classic/ })).toHaveTextContent('5:35 pm');
    expect(within(sheet).getAllByRole('listitem').at(-1)).toHaveTextContent('6:30 pmEat');
  });

  it('opens cook mode, steps through it, and comes back to the same step', () => {
    const { unmount } = render(<CookPage cook="steak" />);
    fireEvent.click(screen.getByRole('button', { name: /Start cooking/ }));

    const mode = screen.getByRole('dialog', { name: 'Cooking: Steak' });
    // Prep is a step too: salt first, then the fire.
    expect(within(mode).getByRole('heading', { level: 2 })).toHaveTextContent('Salt the steaks');
    fireEvent.click(within(mode).getByRole('button', { name: 'Next step' }));
    expect(within(mode).getByRole('heading', { level: 2 })).toHaveTextContent('Light 3 kg of Classic');
    fireEvent.keyDown(document, { key: 'ArrowRight' });
    fireEvent.keyDown(document, { key: 'ArrowRight' });
    fireEvent.keyDown(document, { key: 'ArrowRight' });
    expect(within(mode).getByRole('heading', { level: 2 })).toHaveTextContent('Sear the first side');
    expect(within(mode).getByRole('list', { name: 'Kettle settings' })).toHaveTextContent('Lid on');
    expect(within(mode).getByText('Step 5 of 8')).toBeInTheDocument();
    unmount();

    // A reload lands back in cook mode on the same step.
    render(<CookPage cook="steak" />);
    const again = screen.getByRole('dialog', { name: 'Cooking: Steak' });
    expect(within(again).getByText('Step 5 of 8')).toBeInTheDocument();
    fireEvent.click(within(again).getByRole('button', { name: 'Leave cook mode' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    // Out of cook mode, the button picks up where it left off; step 1 is a tap away.
    fireEvent.click(screen.getByRole('button', { name: /Cook from step 5/ }));
    expect(within(screen.getByRole('dialog')).getByText('Step 5 of 8')).toBeInTheDocument();
    fireEvent.keyDown(document, { key: 'Escape' });
    fireEvent.click(screen.getByRole('button', { name: 'Start from step 1' }));
    expect(within(screen.getByRole('dialog')).getByText('Step 1 of 8')).toBeInTheDocument();
  });

  it("starts the step's timer in cook mode, not the corner", () => {
    render(
      <>
        <CookPage cook="light" />
        <TimerPill />
      </>
    );
    fireEvent.click(screen.getByRole('button', { name: /Wait for grey/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Cook from this step' }));
    fireEvent.click(screen.getByRole('button', { name: /^Timer · 30 min.*Start$/ }));

    expect(screen.getByRole('button', { name: /^Chimney.*30:00.*Stop$/ })).toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Leave cook mode' }));
    expect(screen.getByRole('status')).toHaveTextContent('Chimney');
  });

  it('runs the short ribs hotter, and the day follows', () => {
    render(<CookPage cook="short-ribs" />);
    expect(screen.getByRole('heading', { name: 'How the day runs' })).toBeInTheDocument();
    expect(readout('On the grill')).toBe('7–9 h');
    expect(screen.getByRole('img', { name: /in paper 5 to 7, the tender window 7 to 9/ })).toBeInTheDocument();
    // Each answer says what it would make the cook.
    expect(screen.getByRole('radio', { name: /^135–150 °C\s*6–8 h/ })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('radio', { name: /^135–150 °C/ }));
    expect(readout('On the grill')).toBe('6–8 h');
    expect(readout('Grill')).toBe('135–150 °C');
    expect(screen.getByText('snake, 3 wide + 2 on top')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /Over about 8 hours/ })).toBeInTheDocument();
  });

  it('writes the cook for the fuel picked, and keeps it for every cook', () => {
    const { unmount } = render(<CookPage cook="short-ribs" />);
    expect(screen.getByRole('radio', { name: /^Classic/ })).toBeChecked();
    expect(screen.getByRole('button', { name: /Light about 15 beads/ })).toBeInTheDocument();

    // Weber's own snake has nothing on top, here three rows wide, lit with its own count.
    fireEvent.click(screen.getByRole('radio', { name: /^Weber/ }));
    expect(screen.getByText('snake, 3 wide')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Light about 15 briquettes/ })).toBeInTheDocument();
    unmount();

    // Another cook picks it up: Weber's count for a hot direct fire, lit with 3 firelighters.
    render(<CookPage cook="steak" />);
    expect(screen.getByRole('radio', { name: /^Weber/ })).toBeChecked();
    expect(screen.getByText('45–50 briquettes')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Light 45–50 briquettes/ }));
    expect(screen.getAllByText(/3 firelighters in the V of the charcoal grate/).length).toBeGreaterThan(0);
  });
});
