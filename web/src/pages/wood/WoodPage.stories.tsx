import type { Meta, StoryObj } from '@storybook/react-vite';
import { WoodPage } from './WoodPage';

const meta = {
  title: 'Pages/Wood/WoodPage',
  component: WoodPage,
  tags: ['!autodocs'],
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof WoodPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
