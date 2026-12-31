import {
  areAdjacent,
  Board,
  BOARD_SIZE,
  clearTiles,
  createBoard,
  dropAndRefill,
  findMatches,
  hasValidMove,
  isValidSwap,
  playSwap,
  Random,
  swapTiles,
  Tile,
  TILE_TYPES,
} from './board';

// Lets us draw small boards as text, one letter per tile.
const LETTERS: Record<string, Tile> = {
  H: { type: 'herb' },
  M: { type: 'mushroom' },
  B: { type: 'berry' },
  P: { type: 'pinecone' },
  L: { type: 'leaf' },
  F: { type: 'flower' },
  // Boosters
  h: { type: 'herb', line: 'row' },
  v: { type: 'herb', line: 'column' }, // v for vertical
  b: { type: 'berry', line: 'row' },
  c: { type: 'berry', line: 'column' },
  '*': { type: 'bomb' },
  W: { type: 'wild' },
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
    if (letter === 'W') return 0; // Below WILD_CHANCE
    return (TILE_TYPES.findIndex((type) => type === LETTERS[letter].type) + 0.5) / TILE_TYPES.length;
  };
}

function step(level: number, board: Board, tilesCleared: number, points: number, colorBomb = false) {
  // Strikes and matches have their own tests below.
  return expect.objectContaining({ level, board, tilesCleared, points, colorBomb });
}

describe('createBoard', () => {
  it('makes full 8x8 boards without matches, but with a valid move', () => {
    for (let i = 0; i < 200; i++) {
      const board = createBoard();
      expect(board).toHaveLength(BOARD_SIZE);
      for (const row of board) {
        expect(row).toHaveLength(BOARD_SIZE);
        expect(row.every((tile) => TILE_TYPES.some((type) => type === tile.type) && !tile.line)).toBe(true);
      }
      expect(findMatches(board)).toEqual([]);
      expect(hasValidMove(board)).toBe(true);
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
      step(1, boardFrom('FLP', 'BPM', 'LFB'), 3, 30),
    ]);
  });

  it('counts two matches at the same moment as one level', () => {
    const board = boardFrom('HHM', 'MMH');
    const steps = playSwap(board, { row: 0, col: 2 }, { row: 1, col: 2 }, randomTiles('HMBPLF'));
    expect(steps).toEqual([
      step(1, boardFrom('HBL', 'MPF'), 6, 60),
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
      step(1, boardFrom('LMP', 'FMF', 'PPM', 'BBB'), 3, 30),
      step(2, boardFrom('HLB', 'LMP', 'FMF', 'PPM'), 3, 60),
    ]);
  });

  it('returns three steps when the new tiles match too', () => {
    // The second refill brings 3 herbs, which makes level 3.
    const steps = playSwap(board, ...swap, randomTiles('LFP' + 'HHH' + 'HLB'))!;
    expect(steps).toEqual([
      step(1, boardFrom('LMP', 'FMF', 'PPM', 'BBB'), 3, 30),
      step(2, boardFrom('HHH', 'LMP', 'FMF', 'PPM'), 3, 60),
      step(3, boardFrom('HLB', 'LMP', 'FMF', 'PPM'), 3, 90),
    ]);
    expect(steps.reduce((total, step) => total + step.points, 0)).toBe(180);
  });

  it('leaves a match on every board except the last', () => {
    const steps = playSwap(board, ...swap, randomTiles('LFP' + 'HHH' + 'HLB'))!;
    expect(steps.map((step) => findMatches(step.board).length > 0)).toEqual([true, true, false]);
  });
});

describe('making boosters', () => {
  it('leaves a row booster on the swapped tile for a horizontal line of 4', () => {
    const board = boardFrom('HHMH', 'BPHL');
    const steps = playSwap(board, { row: 0, col: 2 }, { row: 1, col: 2 }, randomTiles('FLB'));
    expect(steps).toEqual([step(1, boardFrom('FLhB', 'BPML'), 4, 40)]);
  });

  it('leaves a column booster for a vertical line of 4, which then falls', () => {
    const board = boardFrom('HB', 'HP', 'MH', 'HL');
    const steps = playSwap(board, { row: 2, col: 0 }, { row: 2, col: 1 }, randomTiles('FLB'));
    expect(steps).toEqual([step(1, boardFrom('FB', 'LP', 'BM', 'vL'), 4, 40)]);
  });

  it('leaves a color bomb for a line of 5', () => {
    const board = boardFrom('HHMHH', 'BPHLF');
    const steps = playSwap(board, { row: 0, col: 2 }, { row: 1, col: 2 }, randomTiles('FLBP'));
    expect(steps).toEqual([step(1, boardFrom('FL*BP', 'BPMLF'), 5, 50, true)]);
  });

  it('leaves no booster for an L shape', () => {
    const board = boardFrom('HBP', 'MHH', 'HLF', 'HPB');
    const steps = playSwap(board, { row: 0, col: 0 }, { row: 1, col: 0 }, randomTiles('FLBHH'));
    expect(steps).toEqual([step(1, boardFrom('FHH', 'LBP', 'BLF', 'MPB'), 5, 50)]);
  });

  it('puts the booster on the second tile when a chain makes a line of 4', () => {
    const board = boardFrom('MBPL', 'HMFP', 'FHML', 'BHBB');
    const steps = playSwap(board, { row: 1, col: 0 }, { row: 1, col: 1 }, randomTiles('LFP' + 'HHB'));
    expect(steps).toEqual([
      step(1, boardFrom('MLPL', 'MFFP', 'FPML', 'BBBB'), 3, 30),
      step(2, boardFrom('HLHB', 'MFPL', 'MPFP', 'FbML'), 4, 80),
    ]);
  });
});

describe('using boosters', () => {
  const swapDown = [{ row: 0, col: 2 }, { row: 1, col: 2 }] as const;

  it('clears the whole row of a row booster, and scores every tile', () => {
    const steps = playSwap(boardFrom('HhMB', 'PLHF'), ...swapDown, randomTiles('FLPM'));
    expect(steps).toEqual([step(1, boardFrom('FLPM', 'PLMF'), 4, 40)]);
  });

  it('clears the whole column of a column booster', () => {
    const board = boardFrom('HvMB', 'PLHF', 'BFPM');
    const steps = playSwap(board, ...swapDown, randomTiles('F' + 'MBP' + 'L'));
    expect(steps).toEqual([step(1, boardFrom('FMLB', 'PBMF', 'BPPM'), 5, 50)]);
  });

  it('sets off another line booster in the same level', () => {
    const steps = playSwap(boardFrom('HhMc', 'PLHF'), ...swapDown, randomTiles('FLPMB'));
    expect(steps).toEqual([step(1, boardFrom('FLPM', 'PLMB'), 5, 50)]);
  });

  it('clears all tiles of one type with a color bomb', () => {
    const board = boardFrom('*HM', 'HPB', 'LFH');
    const steps = playSwap(board, { row: 0, col: 0 }, { row: 0, col: 1 }, randomTiles('BMLP'));
    expect(steps).toEqual([step(1, boardFrom('BLP', 'MPM', 'LFB'), 4, 40, true)]);
  });

  it('clears the whole board with two color bombs', () => {
    const board = boardFrom('**', 'HM');
    const steps = playSwap(board, { row: 0, col: 0 }, { row: 0, col: 1 }, randomTiles('HMBP'));
    expect(steps).toEqual([step(1, boardFrom('HB', 'MP'), 4, 40, true)]);
  });

  it('leaves a color bomb in place when a line booster hits it', () => {
    const steps = playSwap(boardFrom('HhM*', 'PLHF'), ...swapDown, randomTiles('FLP'));
    expect(steps).toEqual([step(1, boardFrom('FLP*', 'PLMF'), 3, 30)]);
  });

  it('tells the screen which row a booster strikes, and how the board looked before', () => {
    const steps = playSwap(boardFrom('HhMB', 'PLHF'), ...swapDown, randomTiles('FLPM'));
    expect(steps?.[0].strikes).toEqual([{ direction: 'row', index: 0 }]);
    expect(steps?.[0].before).toEqual(boardFrom('HhHB', 'PLMF'));
  });

  it('strikes every line once when boosters set each other off', () => {
    const steps = playSwap(boardFrom('hhMc', 'PLHF'), ...swapDown, randomTiles('FLPMB'));
    expect(steps?.[0].strikes).toEqual([
      { direction: 'row', index: 0 },
      { direction: 'column', index: 3 },
    ]);
  });

  it('strikes when a color bomb clears a booster', () => {
    const board = boardFrom('*HM', 'vPB', 'LFB');
    const steps = playSwap(board, { row: 0, col: 0 }, { row: 0, col: 1 }, randomTiles('BMLP'));
    expect(steps?.[0].strikes).toEqual([{ direction: 'column', index: 0 }]);
  });

  it('does not strike for a new booster or a match without one', () => {
    const steps = playSwap(boardFrom('HHMH', 'PLHF'), ...swapDown, randomTiles('FLP'));
    expect(steps?.map(({ strikes }) => strikes)).toEqual([[]]);
  });

  it('counts the lines that clear at the same time', () => {
    const board = boardFrom('HHMHH', 'MMHPL');
    const steps = playSwap(board, ...swapDown, randomTiles('FLPBFLPB'));
    expect(steps?.[0].matches).toBe(2);
  });

  it('does not match color bombs with each other', () => {
    expect(findMatches(boardFrom('***'))).toEqual([]);
  });
});

describe('wild cards', () => {
  const swapDown = [{ row: 0, col: 2 }, { row: 1, col: 2 }] as const;

  it.each([
    ['at the end of a row', ['HHW']],
    ['in the middle of a row', ['HWH']],
    ['at the end of a column', ['H', 'H', 'W']],
    ['in the middle of a column', ['H', 'W', 'H']],
  ])('completes a line %s', (_, rows) => {
    expect(findMatches(boardFrom(...rows))).toHaveLength(3);
  });

  it('completes two lines at once and is counted once', () => {
    expect(findMatches(boardFrom('HHWBB'))).toHaveLength(5);
  });

  it('makes no match between two different types, or only with other wild cards', () => {
    expect(findMatches(boardFrom('HWB'))).toEqual([]);
    expect(findMatches(boardFrom('WWW'))).toEqual([]);
  });

  it('counts towards a line of 4, and the booster gets the normal type', () => {
    const steps = playSwap(boardFrom('HHMH', 'BPWL'), ...swapDown, randomTiles('FLB'));
    expect(steps).toEqual([step(1, boardFrom('FLhB', 'BPML'), 4, 40)]);
  });

  it('counts towards a line of 5', () => {
    const steps = playSwap(boardFrom('HHMHH', 'BPWLF'), ...swapDown, randomTiles('FLBP'));
    expect(steps).toEqual([step(1, boardFrom('FL*BP', 'BPMLF'), 5, 50, true)]);
  });

  it('can continue a chain when it falls in', () => {
    const board = boardFrom('HHM', 'BPH', 'LFB');
    const steps = playSwap(board, ...swapDown, randomTiles('FWF' + 'FLP'));
    expect(steps).toEqual([
      step(1, boardFrom('FWF', 'BPM', 'LFB'), 3, 30),
      step(2, boardFrom('FLP', 'BPM', 'LFB'), 3, 60),
    ]);
  });

  it('is cleared by a line booster', () => {
    const steps = playSwap(boardFrom('HhMBW', 'PLHFM'), ...swapDown, randomTiles('FLPMB'));
    expect(steps).toEqual([step(1, boardFrom('FLPMB', 'PLMFM'), 5, 50)]);
  });

  it('stays when a color bomb clears a normal type', () => {
    const board = boardFrom('*HW', 'HPB', 'LFM');
    const steps = playSwap(board, { row: 0, col: 0 }, { row: 0, col: 1 }, randomTiles('BML'));
    expect(steps).toEqual([step(1, boardFrom('BLW', 'MPB', 'LFM'), 3, 30, true)]);
  });

  it('swapped with a color bomb clears all wild cards', () => {
    const board = boardFrom('*WH', 'HPB', 'LFW');
    const steps = playSwap(board, { row: 0, col: 0 }, { row: 0, col: 1 }, randomTiles('FLP'));
    expect(steps).toEqual([step(1, boardFrom('FLP', 'HPH', 'LFB'), 3, 30, true)]);
  });

  it('falls in for 2% of new tiles', () => {
    const newTile = (roll: number) => dropAndRefill([[null]], () => roll)[0][0].type;
    expect(newTile(0.019)).toBe('wild');
    expect(newTile(0.02)).toBe('herb');
    expect(newTile(0.999)).toBe('flower');
  });
});

describe('hasValidMove', () => {
  it('is false when no swap makes a match', () => {
    expect(hasValidMove(boardFrom('HMB', 'BHM', 'MBH'))).toBe(false);
  });

  it('finds the only match in a row', () => {
    expect(hasValidMove(boardFrom('HHM', 'BPH'))).toBe(true);
    expect(hasValidMove(boardFrom('HHM', 'BPL'))).toBe(false);
  });

  it('finds the only match in a column', () => {
    expect(hasValidMove(boardFrom('HB', 'HP', 'MH'))).toBe(true);
    expect(hasValidMove(boardFrom('HB', 'HP', 'ML'))).toBe(false);
  });

  it('is always true with a color bomb', () => {
    expect(hasValidMove(boardFrom('HMB', 'BHM', 'MB*'))).toBe(true);
  });

  it('counts a move that only works with a golden mushroom', () => {
    // The same board as in the first test, with a wild card in the middle.
    expect(hasValidMove(boardFrom('HMB', 'BWM', 'MBH'))).toBe(true);
  });
});

describe('isValidSwap', () => {
  const board = boardFrom('HHM', 'BPH', '*LF');

  it('needs a match', () => {
    expect(isValidSwap(board, { row: 0, col: 2 }, { row: 1, col: 2 })).toBe(true);
    expect(isValidSwap(board, { row: 0, col: 0 }, { row: 1, col: 0 })).toBe(false);
  });

  it('always allows a color bomb', () => {
    expect(isValidSwap(board, { row: 2, col: 1 }, { row: 2, col: 0 })).toBe(true);
  });

  it('does not allow tiles that are not neighbours', () => {
    expect(isValidSwap(board, { row: 2, col: 0 }, { row: 0, col: 0 })).toBe(false);
  });
});
