import { describe, expect, it } from 'vitest';
import { donenessName, shadeOpacity } from './doneness';

describe('donenessName', () => {
  it('follows Weber’s bands', () => {
    expect([49, 51, 52, 56, 57, 62, 63, 66, 67].map(donenessName)).toEqual([
      'Rare',
      'Rare',
      'Medium-rare',
      'Medium-rare',
      'Medium',
      'Medium',
      'Medium-well',
      'Medium-well',
      'Well done',
    ]);
  });
});

describe('shadeOpacity', () => {
  it('blends the two shades either side of the temperature', () => {
    // Halfway from medium-rare (54) to medium (60).
    expect(shadeOpacity(57, 'medium-rare')).toBe(1);
    expect(shadeOpacity(57, 'medium')).toBe(0.5);
    expect(shadeOpacity(57, 'medium-well')).toBe(0);
  });
});
