import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { HomePage } from './HomePage';

const meta = {
  title: 'Pages/Home/HomePage',
  component: HomePage,
  tags: ['!autodocs'],
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof HomePage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: /Light the chimney/ })).toHaveAttribute('href', '/light');
    await expect(canvas.getByRole('link', { name: /Steak/ })).toHaveAttribute('href', '/steak');
  },
};
