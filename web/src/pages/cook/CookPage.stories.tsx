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
    await userEvent.click(canvas.getByRole('radio', { name: /^4 cm/ }));
    await expect(canvas.getByRole('group', { name: 'Which way round?' })).toBeInTheDocument();
  },
};

/** Cook mode, on the sear. */
export const Cooking: Story = {
  args: { cook: 'steak' },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: /Sear the first side/ }));
    await userEvent.click(canvas.getByRole('button', { name: 'Cook from this step' }));
    await expect(canvas.getByRole('dialog', { name: 'Cooking: Steak' })).toHaveTextContent('Step 4 of 7');
  },
};

export const Wings: Story = { args: { cook: 'wings' } };

export const Chicken: Story = { args: { cook: 'chicken' } };

export const ShortRibs: Story = {
  args: { cook: 'short-ribs' },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: /Wrap at the stall, probe for tender/ }));
    await expect(canvas.getByRole('button', { name: 'Cook from this step' })).toBeInTheDocument();
  },
};
