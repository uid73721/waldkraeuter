import { dropRate, matchSound } from './matchSound';

describe('matchSound', () => {
  it('rustles for 3 tiles and plays a bird for more at level 1', () => {
    expect(matchSound(1, 3, false)).toBe('rustle');
    expect(matchSound(1, 4, false)).toBe('bird');
  });

  it('plays the owl when a color bomb is made or used', () => {
    expect(matchSound(1, 5, true)).toBe('owl');
  });

  it('always uses the water drop from level 2', () => {
    expect(matchSound(2, 3, false)).toBe('drop');
    expect(matchSound(3, 5, true)).toBe('drop');
  });
});

describe('dropRate', () => {
  it.each([
    [2, 1.0],
    [3, 1.2],
    [7, 2.0],
    [8, 2.0],
  ])('at level %i is %f', (level, rate) => {
    expect(dropRate(level)).toBeCloseTo(rate);
  });
});
