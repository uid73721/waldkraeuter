import {
  areAdjacent,
  Board,
  BOARD_SIZE,
  clearTiles,
  createBoard,
  dropAndRefill,
  findMatches,
  playSwap,
  Random,
  swapTiles,
  TILE_TYPES,
  TileType,
} from './board';

// Lets us draw small boards as text, one letter per tile.
const LETTERS: Record<string, TileType> = {
  H: 'herb',
  M: 'mushroom',
  B: 'berry',
  P: 'pinecone',
  L: 'leaf',
  F: 'flower',
};

function boardFrom(...rows: string[]): Board {
  return rows.map((row) => [...row].map((letter) => LETTERS[letter]));
}

// A fake Random that produces exactly these tiles, in order.
function randomTiles(letters: string): Random {
  const queue = [...letters];
  return () => {
    const letter = queue.shift();
    if (!letter) throw new Error('The test ran out of tiles');
    return (TILE_TYPES.indexOf(LETTERS[letter]) + 0.5) / TILE_TYPES.length;
  };
}

describe('createBoard', () => {
  it('makes full 8x8 boards without matches', () => {
    for (let i = 0; i < 200; i++) {
      const board = createBoard();
      expect(board).toHaveLength(BOARD_SIZE);
      for (const row of board) {
        expect(row).toHaveLength(BOARD_SIZE);
        expect(row.every((tile) => TILE_TYPES.includes(tile))).toBe(true);
      }
      expect(findMatches(board)).toEqual([]);
    }
  });
});

describe('findMatches', () => {
  it('finds nothing when there are only pairs', () => {
    expect(findMatches(boardFrom('HHM', 'HMM', 'BPL'))).toEqual([]);
  });

  it('ignores diagonal lines', () => {
    expect(findMatches(boardFrom('HMB', 'MHB', 'BMH'))).toEqual([]);
  });

  it('finds a horizontal line of 3 at the right edge', () => {
    expect(findMatches(boardFrom('MHHH', 'BPLF'))).toEqual([
      { row: 0, col: 1 },
      { row: 0, col: 2 },
      { row: 0, col: 3 },
    ]);
  });

  it('finds a vertical line of 3 at the bottom edge', () => {
    expect(findMatches(boardFrom('MB', 'HP', 'HL', 'HF'))).toEqual([
      { row: 1, col: 0 },
      { row: 2, col: 0 },
      { row: 3, col: 0 },
    ]);
  });

  it('finds lines of 4 and 5', () => {
    expect(findMatches(boardFrom('HHHHM'))).toHaveLength(4);
    expect(findMatches(boardFrom('HHHHH'))).toHaveLength(5);
  });

  it('counts the shared corner of an L shape once', () => {
    expect(findMatches(boardFrom('HHH', 'HMB', 'HPL'))).toHaveLength(5);
  });

  it('finds two separate lines', () => {
    expect(findMatches(boardFrom('HHH', 'MBP', 'LLL'))).toHaveLength(6);
  });
});

describe('swapping', () => {
  it('only treats side-by-side tiles as adjacent', () => {
    const middle = { row: 1, col: 1 };
    expect(areAdjacent(middle, { row: 1, col: 2 })).toBe(true);
    expect(areAdjacent(middle, { row: 0, col: 1 })).toBe(true);
    expect(areAdjacent(middle, { row: 0, col: 0 })).toBe(false);
    expect(areAdjacent(middle, { row: 1, col: 3 })).toBe(false);
    expect(areAdjacent(middle, middle)).toBe(false);
  });

  it('swaps two tiles without changing the original board', () => {
    const board = boardFrom('HM', 'BP');
    expect(swapTiles(board, { row: 0, col: 0 }, { row: 0, col: 1 })).toEqual(boardFrom('MH', 'BP'));
    expect(board).toEqual(boardFrom('HM', 'BP'));
  });
});

describe('dropAndRefill', () => {
  it('drops tiles in order and puts new ones on top', () => {
    const withGaps = clearTiles(boardFrom('HM', 'BP', 'LF', 'MB'), [
      { row: 1, col: 0 },
      { row: 3, col: 0 },
    ]);
    expect(dropAndRefill(withGaps, randomTiles('FP'))).toEqual(boardFrom('FM', 'PP', 'HF', 'LB'));
  });
});

describe('playSwap', () => {
  it('rejects a swap that makes no match', () => {
    const board = boardFrom('HMB', 'PLF', 'MBH');
    expect(playSwap(board, { row: 0, col: 0 }, { row: 0, col: 1 })).toBeNull();
  });

  it('rejects tiles that are not neighbours, even if they would match', () => {
    const board = boardFrom('HHM', 'BPL', 'LFH');
    expect(playSwap(board, { row: 0, col: 2 }, { row: 2, col: 2 })).toBeNull();
  });

  it('returns one step with 10 points per tile for a single match', () => {
    const board = boardFrom('HHM', 'BPH', 'LFB');
    const steps = playSwap(board, { row: 0, col: 2 }, { row: 1, col: 2 }, randomTiles('FLP'));
    expect(steps).toEqual([
      { level: 1, board: boardFrom('FLP', 'BPM', 'LFB'), tilesCleared: 3, points: 30 },
    ]);
  });

  it('counts two matches at the same moment as one level', () => {
    const board = boardFrom('HHM', 'MMH');
    const steps = playSwap(board, { row: 0, col: 2 }, { row: 1, col: 2 }, randomTiles('HMBPLF'));
    expect(steps).toEqual([
      { level: 1, board: boardFrom('HBL', 'MPF'), tilesCleared: 6, points: 60 },
    ]);
  });
});

describe('chain reactions', () => {
  // The swap lines up 3 herbs on the left. Clearing them drops the top berry
  // next to the 2 berries in the bottom row, which makes level 2.
  const board = boardFrom('BMP', 'MHF', 'HPM', 'HBB');
  const swap = [{ row: 1, col: 0 }, { row: 1, col: 1 }] as const;

  it('returns two steps for a two-level chain', () => {
    expect(playSwap(board, ...swap, randomTiles('LFP' + 'HLB'))).toEqual([
      { level: 1, board: boardFrom('LMP', 'FMF', 'PPM', 'BBB'), tilesCleared: 3, points: 30 },
      { level: 2, board: boardFrom('HLB', 'LMP', 'FMF', 'PPM'), tilesCleared: 3, points: 60 },
    ]);
  });

  it('returns three steps when the new tiles match too', () => {
    // The second refill brings 3 herbs, which makes level 3.
    const steps = playSwap(board, ...swap, randomTiles('LFP' + 'HHH' + 'HLB'))!;
    expect(steps).toEqual([
      { level: 1, board: boardFrom('LMP', 'FMF', 'PPM', 'BBB'), tilesCleared: 3, points: 30 },
      { level: 2, board: boardFrom('HHH', 'LMP', 'FMF', 'PPM'), tilesCleared: 3, points: 60 },
      { level: 3, board: boardFrom('HLB', 'LMP', 'FMF', 'PPM'), tilesCleared: 3, points: 90 },
    ]);
    expect(steps.reduce((total, step) => total + step.points, 0)).toBe(180);
  });

  it('leaves a match on every board except the last', () => {
    const steps = playSwap(board, ...swap, randomTiles('LFP' + 'HHH' + 'HLB'))!;
    expect(steps.map((step) => findMatches(step.board).length > 0)).toEqual([true, true, false]);
  });
});
