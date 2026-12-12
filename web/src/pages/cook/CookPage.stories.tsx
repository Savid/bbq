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

/** Before it starts: the docket's questions, the ticket and the run sheet. */
export const SteakDocket: Story = {
  args: { cook: 'steak' },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('radio', { name: /^4 cm/ }));
    await expect(canvas.getByRole('complementary', { name: 'Docket' })).toHaveTextContent('4 cm · Medium-rare');
  },
};

/** A cook under way, on the sear, with the docket pinned on top. */
export const SteakCooking: Story = {
  args: { cook: 'steak' },
  beforeEach: () => {
    window.localStorage.setItem(
      'bbq:order:steak',
      JSON.stringify({ answers: { thickness: '3', doneness: 'medium' }, eat: '19:00', started: 1 })
    );
    window.localStorage.setItem('bbq:step:steak', '3');
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Step 4 of 6')).toBeInTheDocument();
    await expect(canvas.getByRole('article')).toHaveTextContent('4–5 minutes a side');
  },
};

export const Light: Story = { args: { cook: 'light' } };

export const Wings: Story = { args: { cook: 'wings' } };

export const Chicken: Story = { args: { cook: 'chicken' } };

export const ShortRibs: Story = {
  args: { cook: 'short-ribs' },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Start the cook' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Step 9: Ride the stall, probe for tender' }));
    await expect(
      canvas.getByRole('heading', { level: 2, name: 'Ride the stall, probe for tender' })
    ).toBeInTheDocument();
  },
};
