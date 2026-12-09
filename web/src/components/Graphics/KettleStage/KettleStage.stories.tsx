import type { Meta, StoryObj } from '@storybook/react-vite';
import { cookStates } from '@/lib/guide/cooks';
import { PARTS, PARTS_STATE } from '@/lib/guide/parts';
import { KettleStage } from './KettleStage';

const ribs = cookStates('short-ribs');
const light = cookStates('light');

const meta = {
  title: 'Components/Graphics/KettleStage',
  component: KettleStage,
  parameters: { layout: 'padded' },
} satisfies Meta<typeof KettleStage>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The chimney tipped onto the grate, the coals following it down. */
export const Pouring: Story = { args: { state: light[5] ?? PARTS_STATE, prev: light[4] } };

/** Short ribs mid-cook: the snake has crept a third of the way round. */
export const Snake: Story = { args: { state: ribs[7] ?? PARTS_STATE, prev: ribs[6] } };

/** Numbered parts instead of notes. */
export const Parts: Story = {
  args: { state: PARTS_STATE, parts: { list: PARTS, selected: 1, onSelect: () => undefined } },
};
