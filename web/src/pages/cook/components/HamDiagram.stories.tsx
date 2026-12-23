import type { Meta, StoryObj } from '@storybook/react-vite';
import { HamDiagram } from './HamDiagram';

const meta = {
  title: 'Pages/Cook/Components/HamDiagram',
  component: HamDiagram,
  parameters: { layout: 'padded' },
  decorators: [
    Story => (
      <div className="max-w-panel">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof HamDiagram>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Both halves: the hock's gets foil in two spots, the chump's in one. */
export const Foil: Story = { args: { spec: { kind: 'foil', whole: false } } };
export const FoilWholeLeg: Story = { args: { spec: { kind: 'foil', whole: true } } };
export const Score: Story = { args: { spec: { kind: 'score', whole: false } } };
