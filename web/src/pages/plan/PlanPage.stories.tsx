import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent } from 'storybook/test';
import { PlanPage } from './PlanPage';

const meta = {
  title: 'Pages/Plan/PlanPage',
  component: PlanPage,
  tags: ['!autodocs'],
  parameters: { layout: 'fullscreen' },
  beforeEach: () => window.localStorage.clear(),
} satisfies Meta<typeof PlanPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Chicken' }));
    await expect(canvas.getByRole('button', { name: 'Chicken' })).toHaveAttribute('aria-pressed', 'true');
  },
};
