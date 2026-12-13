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
    await expect(canvas.getByRole('dialog', { name: 'Cooking: Steak' })).toHaveTextContent('Step 5 of 8');
  },
};

/** Forequarter chops: only medium and past it, since the shoulder is chewy pink. */
export const LambChops: Story = {
  args: { cook: 'lamb-chops' },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('radio', { name: /^Forequarter/ }));
    await expect(canvas.queryByRole('radio', { name: /^Rare/ })).not.toBeInTheDocument();
    await expect(canvas.getByRole('radio', { name: /^Medium-well/ })).toBeChecked();
  },
};

export const Wings: Story = { args: { cook: 'wings' } };

export const Chicken: Story = { args: { cook: 'chicken' } };

export const ShortRibs: Story = {
  args: { cook: 'short-ribs' },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: /Wait for the bark, then wrap/ }));
    await expect(canvas.getByRole('button', { name: 'Cook from this step' })).toBeInTheDocument();
  },
};

/** The quickest short ribs: cut into single ribs, run at 135–150 °C and wrapped at the stall. */
export const ShortRibsQuick: Story = {
  args: { cook: 'short-ribs' },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('radio', { name: /^Single ribs/ }));
    await userEvent.click(canvas.getByRole('radio', { name: /^135–150 °C/ }));
    await expect(canvas.getByRole('img', { name: /Over about 7 hours/ })).toBeInTheDocument();
  },
};

/** Corn in the husk asks where on the grate and whether to soak; husked, it doesn't. */
export const Corn: Story = {
  args: { cook: 'corn' },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('group', { name: 'Soak the husks?' })).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole('radio', { name: /^In the husk/ }));
    await userEvent.click(canvas.getByRole('radio', { name: /^Beside them/ }));
    await expect(canvas.getByRole('group', { name: 'Soak the husks?' })).toBeInTheDocument();
    await expect(canvas.getByRole('button', { name: /Corn on the cool side/ })).toBeInTheDocument();
  },
};
