import type { Meta, StoryObj } from '@storybook/react-vite';
import { HeatPage } from './HeatPage';

const meta = {
  title: 'Pages/Heat/HeatPage',
  component: HeatPage,
  tags: ['!autodocs'],
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof HeatPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
