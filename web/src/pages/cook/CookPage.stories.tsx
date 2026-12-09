import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent } from 'storybook/test';
import { CookPage } from './CookPage';

const meta = {
  title: 'Pages/Cook/CookPage',
  component: CookPage,
  tags: ['!autodocs'],
  parameters: { layout: 'fullscreen' },
  beforeEach: () => window.localStorage.clear(),
} satisfies Meta<typeof CookPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Light: Story = { args: { cook: 'light' } };

export const Steak: Story = {
  args: { cook: 'steak' },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Step 4: Sear over the coals' }));
    await expect(canvas.getByText('Step 4 of 6')).toBeInTheDocument();
  },
};

export const Wings: Story = { args: { cook: 'wings' } };

export const Chicken: Story = { args: { cook: 'chicken' } };

export const ShortRibs: Story = {
  args: { cook: 'short-ribs' },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Step 9: Ride the stall, probe for tender' }));
    await expect(
      canvas.getByRole('heading', { level: 2, name: 'Ride the stall, probe for tender' })
    ).toBeInTheDocument();
  },
};
