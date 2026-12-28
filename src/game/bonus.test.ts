import { Board, createBoard, findMatches } from './board';
import {
  emptyMeter,
  isMeterFull,
  placeBoosters,
  Prize,
  spinWheel,
  totalPoints,
  WHEEL,
} from './bonus';

const line: Prize = { kind: 'line' };
const bomb: Prize = { kind: 'bomb' };
const points = (amount: number): Prize => ({ kind: 'points', points: amount });

// A fake Random that returns these numbers, in order.
function fixedRandom(...numbers: number[]) {
  return () => {
    const next = numbers.shift();
    if (next === undefined) throw new Error('The test ran out of numbers');
    return next;
  };
}

describe('bonus meter', () => {
  it('is full at exactly 100', () => {
    expect(isMeterFull(99)).toBe(false);
    expect(isMeterFull(100)).toBe(true);
  });

  it('keeps the tiles above 100, and pays for only one round', () => {
    expect(emptyMeter(100)).toBe(0);
    expect(emptyMeter(107)).toBe(7);
    expect(emptyMeter(230)).toBe(130);
  });
});

describe('wheel', () => {
  it.each([
    [0, points(50)],
    [1, line],
    [2, points(100)],
    [3, bomb],
    [4, points(50)],
    [5, line],
    [6, points(100)],
    [7, points(150)],
  ])('field %i gives its prize', (field, prize) => {
    // The lowest and highest random number that belong to this field.
    expect(spinWheel(() => field / 8)).toBe(field);
    expect(spinWheel(() => (field + 0.999) / 8)).toBe(field);
    expect(WHEEL[field]).toEqual(prize);
  });

  it('adds up the points of 5 spins', () => {
    expect(totalPoints([points(50), line, points(150), bomb, points(100)])).toBe(300);
  });
});

describe('placeBoosters', () => {
  it('replaces only normal tiles, each on a different one', () => {
    const board: Board = [
      [{ type: 'wild' }, { type: 'herb' }, { type: 'bomb' }],
      [{ type: 'berry', line: 'row' }, { type: 'leaf' }, { type: 'flower' }],
    ];
    // Each line booster uses two numbers (tile, direction), the bomb one.
    const next = placeBoosters(board, [line, points(50), bomb, line], fixedRandom(0, 0.9, 0, 0, 0));
    expect(next).toEqual([
      [{ type: 'wild' }, { type: 'herb', line: 'column' }, { type: 'bomb' }],
      [{ type: 'berry', line: 'row' }, { type: 'bomb' }, { type: 'flower', line: 'row' }],
    ]);
  });

  it('leaves the board alone when no normal tile is left', () => {
    const board: Board = [[{ type: 'wild' }, { type: 'bomb' }]];
    expect(placeBoosters(board, [line, bomb])).toEqual(board);
  });

  it('never creates a match', () => {
    for (let i = 0; i < 200; i++) {
      const next = placeBoosters(createBoard(), [line, bomb, line, bomb, line]);
      expect(findMatches(next)).toEqual([]);
      expect(next.flat().filter((tile) => tile.type === 'bomb')).toHaveLength(2);
      expect(next.flat().filter((tile) => tile.line)).toHaveLength(3);
    }
  });
});
