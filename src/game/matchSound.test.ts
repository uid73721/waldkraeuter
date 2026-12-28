import { cascadeRate, matchSound } from './matchSound';

describe('matchSound', () => {
  it('rustles for 3 tiles and chimes for more at level 1', () => {
    expect(matchSound(1, 3)).toBe('rustle');
    expect(matchSound(1, 4)).toBe('chime');
  });

  it('always uses the cascade sound from level 2', () => {
    expect(matchSound(2, 3)).toBe('cascade');
    expect(matchSound(3, 5)).toBe('cascade');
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
