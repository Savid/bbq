import type { Meta, StoryObj } from '@storybook/react-vite';
import { SteakSection } from './SteakSection';

const meta = {
  title: 'Components/Graphics/SteakSection',
  component: SteakSection,
  parameters: { layout: 'padded' },
  args: { className: 'w-64' },
} satisfies Meta<typeof SteakSection>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Medium-rare: a warm pink centre. */
export const MediumRare: Story = { args: { celsius: 54 } };

/** Well done: grey right through. */
export const WellDone: Story = { args: { celsius: 68 } };
