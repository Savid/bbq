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

export const Chicken: Story = { args: { cook: 'chicken' } };

/** Every cut on one page: pieces in rows of three, and a crumb that takes away the coals and the doneness question. */
export const ChickenPieces: Story = {
  args: { cook: 'chicken' },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('radio', { name: /^Drumsticks/ }));
    await expect(canvas.getByRole('radio', { name: /^Drumsticks/ })).toBeChecked();
    await expect(canvas.getByRole('group', { name: 'How do you like them?' })).toBeInTheDocument();
    await userEvent.click(canvas.getByRole('radio', { name: /^Crumbed/ }));
    await expect(canvas.queryByRole('group', { name: 'How do you like them?' })).not.toBeInTheDocument();
    await expect(canvas.getByRole('button', { name: /Crumb the drumsticks/ })).toBeInTheDocument();
    await expect(canvas.queryByRole('button', { name: /Crisp over the coals/ })).not.toBeInTheDocument();
  },
};

export const Pork: Story = { args: { cook: 'pork' } };

/** The cut sets the fire: a belly roast crackles between heaped baskets, belly bites go low and slow on a snake. */
export const PorkBelly: Story = {
  args: { cook: 'pork' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('group', { name: 'How do you like it?' })).toBeInTheDocument();
    await userEvent.click(canvas.getByRole('radio', { name: /^Belly roast/ }));
    await expect(canvas.queryByRole('group', { name: 'How do you like it?' })).not.toBeInTheDocument();
    await expect(canvas.getByRole('group', { name: 'Dry the rind?' })).toBeInTheDocument();
    await expect(canvas.getByRole('button', { name: /Both baskets heaped, tray between/ })).toBeInTheDocument();
    await userEvent.click(canvas.getByRole('radio', { name: /^Belly bites/ }));
    await expect(canvas.getByRole('button', { name: /Build the snake/ })).toBeInTheDocument();
  },
};

export const Ham: Story = { args: { cook: 'ham' } };

/** Glazed and served cold takes an hour whatever the size, so the sizes say half or whole instead. */
export const HamCold: Story = {
  args: { cook: 'ham' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { name: 'Will the skin crisp?' })).toBeInTheDocument();
    await userEvent.click(canvas.getByRole('radio', { name: /^Glazed, then cold/ }));
    await expect(canvas.getByRole('radio', { name: /^8 kg\s*whole/ })).toBeInTheDocument();
    await userEvent.click(canvas.getByRole('radio', { name: /^Peel and skip it/ }));
    await expect(canvas.queryByRole('button', { name: /finish the rind/ })).not.toBeInTheDocument();
  },
};

/** A honey glaze goes on later than the rest; one that boils down is made before the fire's lit. */
export const HamGlazes: Story = {
  args: { cook: 'ham' },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('radio', { name: /^Hoisin/ }));
    await expect(canvas.getByRole('button', { name: /Mix the glaze/ })).toBeInTheDocument();
    await userEvent.click(canvas.getByRole('radio', { name: /^Pineapple chilli/ }));
    await expect(canvas.getByRole('button', { name: /Simmer the glaze/ })).toBeInTheDocument();
  },
};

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
