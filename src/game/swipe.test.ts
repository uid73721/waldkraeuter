import { isFarEnough, slideDistance, swipeAxis, swipeTarget } from './swipe';

describe('swipeAxis', () => {
  it('is null below 8 points', () => {
    expect(swipeAxis(7, -7)).toBeNull();
    expect(swipeAxis(8, 0)).toBe('horizontal');
    expect(swipeAxis(0, -8)).toBe('vertical');
  });

  it('uses the stronger direction of a diagonal drag', () => {
    expect(swipeAxis(-20, 12)).toBe('horizontal');
    expect(swipeAxis(12, 20)).toBe('vertical');
  });
});

describe('swipeTarget', () => {
  it('finds the neighbour in all 4 directions', () => {
    const start = { row: 3, col: 3 };
    expect(swipeTarget(start, 'horizontal', -10)).toEqual({ row: 3, col: 2 });
    expect(swipeTarget(start, 'horizontal', 10)).toEqual({ row: 3, col: 4 });
    expect(swipeTarget(start, 'vertical', -10)).toEqual({ row: 2, col: 3 });
    expect(swipeTarget(start, 'vertical', 10)).toEqual({ row: 4, col: 3 });
  });

  it('is null at each edge of the board', () => {
    expect(swipeTarget({ row: 0, col: 0 }, 'horizontal', -10)).toBeNull();
    expect(swipeTarget({ row: 0, col: 0 }, 'vertical', -10)).toBeNull();
    expect(swipeTarget({ row: 7, col: 7 }, 'horizontal', 10)).toBeNull();
    expect(swipeTarget({ row: 7, col: 7 }, 'vertical', 10)).toBeNull();
  });

  it('is null when the finger is back at the start', () => {
    expect(swipeTarget({ row: 3, col: 3 }, 'horizontal', 0)).toBeNull();
  });
});

it('moves a tile one place at most', () => {
  expect(slideDistance(25, 40)).toBe(25);
  expect(slideDistance(90, 40)).toBe(40);
  expect(slideDistance(-90, 40)).toBe(-40);
});

it('needs 40% of a tile for a swap', () => {
  expect(isFarEnough(15.9, 40)).toBe(false);
  expect(isFarEnough(16, 40)).toBe(true);
  expect(isFarEnough(-16, 40)).toBe(true);
});
