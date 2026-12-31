import { shakeDistance } from './chainEffect';

describe('shakeDistance', () => {
  it('does not shake below x3', () => {
    expect([1, 2].map(shakeDistance)).toEqual([0, 0]);
  });

  it('grows with each level and stops at 12', () => {
    expect([3, 4, 5, 6, 7, 20].map(shakeDistance)).toEqual([6, 8, 10, 12, 12, 12]);
  });
});
