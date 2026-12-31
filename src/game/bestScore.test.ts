import { parseBestScore } from './bestScore';

describe('parseBestScore', () => {
  it('reads a saved score', () => {
    expect(parseBestScore('1240')).toBe(1240);
  });

  it('starts at 0 when nothing useful was saved', () => {
    const broken = [null, '', 'abc', '-50', '12.5', 'Infinity', '{}'];
    expect(broken.map(parseBestScore)).toEqual(broken.map(() => 0));
  });
});
