import type { Meta, StoryObj } from '@storybook/react-vite';
import { FixPage } from './FixPage';

const meta = {
  title: 'Pages/Fix/FixPage',
  component: FixPage,
  tags: ['!autodocs'],
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof FixPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
