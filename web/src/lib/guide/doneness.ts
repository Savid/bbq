/** Steak doneness: Weber's numbers, the steak cook's choices and the doneness slider's scale. */

export type Doneness = 'rare' | 'medium-rare' | 'medium' | 'medium-well' | 'well';

/** Weber's take-off and after-rest centre temperatures (°C) for steak or lamb. */
export const STEAK_DONENESS: readonly { key: Doneness; name: string; off: number; aim: number }[] = [
  { key: 'rare', name: 'Rare', off: 46, aim: 49 },
  { key: 'medium-rare', name: 'Medium-rare', off: 51, aim: 54 },
  { key: 'medium', name: 'Medium', off: 57, aim: 60 },
  { key: 'medium-well', name: 'Medium-well', off: 63, aim: 66 },
  { key: 'well', name: 'Well done', off: 65, aim: 68 },
];

export const DONENESS_MIN = 44;
export const DONENESS_MAX = 72;

export type DonenessShade = 'blue' | 'rare' | 'medium-rare' | 'medium' | 'medium-well' | 'well';

/** Each shade and the centre temperature (°C) it is painted at. */
export const SHADES: readonly { shade: DonenessShade; at: number }[] = [
  { shade: 'blue', at: 44 },
  { shade: 'rare', at: 49 },
  { shade: 'medium-rare', at: 54 },
  { shade: 'medium', at: 60 },
  { shade: 'medium-well', at: 66 },
  { shade: 'well', at: 72 },
];

/** What a steak at this centre temperature is called. */
export function donenessName(celsius: number): string {
  if (celsius < 52) return 'Rare';
  if (celsius < 57) return 'Medium-rare';
  if (celsius < 63) return 'Medium';
  if (celsius < 67) return 'Medium-well';
  return 'Well done';
}

/** How opaque each shade's layer is: the two shades either side of the temperature blend. */
export function shadeOpacity(celsius: number, shade: DonenessShade): number {
  const i = SHADES.findIndex(s => s.shade === shade);
  const here = SHADES[i];
  if (!here) return 0;
  if (i === 0) return 1;
  const prev = SHADES[i - 1];
  if (!prev || celsius <= prev.at) return 0;
  if (celsius >= here.at) return 1;
  return (celsius - prev.at) / (here.at - prev.at);
}

/** The pink centre shrinks as the steak cooks through. */
export function centreScale(celsius: number): number {
  const done = Math.max(0, Math.min(1, (celsius - DONENESS_MIN) / (DONENESS_MAX - DONENESS_MIN)));
  return 1 - done * 0.55;
}
