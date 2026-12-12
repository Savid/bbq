import type { Meta, StoryObj } from '@storybook/react-vite';
import { SteakCut } from './SteakCut';

const meta = {
  title: 'Components/Graphics/SteakCut',
  component: SteakCut,
  args: { celsius: 54, className: 'w-72' },
} satisfies Meta<typeof SteakCut>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Cut in half from above, medium-rare. */
export const FromAbove: Story = {};

export const WellDone: Story = { args: { celsius: 68 } };

/** Side-on at 4 cm, measured off as on a drawing. */
export const SideOn: Story = { args: { thickness: 4 } };

export const ThinAndRare: Story = { args: { thickness: 2, celsius: 49 } };
