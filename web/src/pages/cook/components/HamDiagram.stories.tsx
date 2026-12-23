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

export const Peel: Story = { args: { spec: { kind: 'peel', whole: false } } };

/** Both halves: the hock's gets foil in two spots, the chump's in one. */
export const Foil: Story = { args: { spec: { kind: 'foil', whole: false } } };
export const FoilWholeLeg: Story = { args: { spec: { kind: 'foil', whole: true } } };
export const Score: Story = { args: { spec: { kind: 'score', whole: false } } };
export const Probe: Story = { args: { spec: { kind: 'probe', whole: false } } };
export const Sit: Story = { args: { spec: { kind: 'sit', whole: false } } };
export const SitWholeLeg: Story = { args: { spec: { kind: 'sit', whole: true } } };
/** A honey glaze's quicker coats. */
export const Glaze: Story = { args: { spec: { kind: 'glaze', whole: false, every: 10 } } };
