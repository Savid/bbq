import type { Meta, StoryObj } from '@storybook/react-vite';
import { cookFor, cookStates } from '@/lib/guide/cooks';
import { PARTS, PARTS_STATE } from '@/lib/guide/parts';
import { KettleStage } from './KettleStage';

const ribsCook = cookFor('short-ribs');
const ribs = cookStates(ribsCook);
const light = cookStates(cookFor('light'));

const meta = {
  title: 'Components/Graphics/KettleStage',
  component: KettleStage,
  parameters: { layout: 'padded' },
} satisfies Meta<typeof KettleStage>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Part way through tipping the chimney into the basket. */
export const Pouring: Story = { args: { state: light[4] ?? PARTS_STATE, next: light[5], mix: 0.5 } };

/** Short ribs mid-cook: the snake has crept a third of the way round. */
export const Snake: Story = {
  args: { state: ribs[ribsCook.steps.findIndex(s => s.title === 'Hands off, then top up')] ?? PARTS_STATE },
};

/** Numbered parts instead of notes. */
export const Parts: Story = {
  args: { state: PARTS_STATE, parts: { list: PARTS, selected: 1, onSelect: () => undefined } },
};
