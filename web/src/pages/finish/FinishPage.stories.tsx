import type { Meta, StoryObj } from '@storybook/react-vite';
import { FinishPage } from './FinishPage';

const meta = {
  title: 'Pages/Finish/FinishPage',
  component: FinishPage,
  tags: ['!autodocs'],
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof FinishPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
