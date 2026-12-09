import type { Meta, StoryObj } from '@storybook/react-vite';
import type { JSX } from 'react';
import { expect, userEvent } from 'storybook/test';
import { useTimer } from '@/hooks/useTimer';
import { TimerPill } from './TimerPill';

function WithStart(): JSX.Element {
  const { start } = useTimer();
  return (
    <>
      <button type="button" onClick={() => start(20, 'Wings, first side')} className="m-8 underline">
        Start
      </button>
      <TimerPill />
    </>
  );
}

const meta = {
  title: 'Components/Feedback/TimerPill',
  component: TimerPill,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof TimerPill>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Running: Story = {
  render: () => <WithStart />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Start' }));
    await expect(await canvas.findByRole('status')).toHaveTextContent('Wings, first side');
  },
};
