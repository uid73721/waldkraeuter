import { cascadeRate, matchSound } from './matchSound';

describe('matchSound', () => {
  it('rustles for 3 tiles and chimes for more at level 1', () => {
    expect(matchSound(1, 3, false)).toBe('rustle');
    expect(matchSound(1, 4, false)).toBe('chime');
  });

  it('plays the fanfare when a color bomb is made or used', () => {
    expect(matchSound(1, 5, true)).toBe('fanfare');
  });

  it('always uses the cascade sound from level 2', () => {
    expect(matchSound(2, 3, false)).toBe('cascade');
    expect(matchSound(3, 5, true)).toBe('cascade');
  });
});

describe('cascadeRate', () => {
  it.each([
    [2, 1.0],
    [3, 1.2],
    [7, 2.0],
    [8, 2.0],
  ])('at level %i is %f', (level, rate) => {
    expect(cascadeRate(level)).toBeCloseTo(rate);
  });
});
