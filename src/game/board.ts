// Match-3 rules as pure functions: no React in here, and no input is ever modified.

export const BOARD_SIZE = 8;
export const POINTS_PER_TILE = 10;

export const TILE_TYPES = ['herb', 'mushroom', 'berry', 'pinecone', 'leaf', 'flower'] as const;
export type TileType = (typeof TILE_TYPES)[number];

export type Position = { row: number; col: number };

/** board[row][col], where row 0 is the top row. */
export type Board = TileType[][];

/** A board with holes, right after matched tiles were cleared. */
export type BoardWithGaps = (TileType | null)[][];

/** Returns a number from 0 up to (not including) 1. Tests pass their own to get fixed results. */
export type Random = () => number;

function randomTile(random: Random, choices: readonly TileType[] = TILE_TYPES): TileType {
  return choices[Math.floor(random() * choices.length)];
}

/** Creates a full board that has no matches yet. */
export function createBoard(random: Random = Math.random): Board {
  const board: Board = [];
  for (let row = 0; row < BOARD_SIZE; row++) {
    board.push([]);
    for (let col = 0; col < BOARD_SIZE; col++) {
      // Skip any tile that would complete three in a row with the tiles already placed.
      const choices = TILE_TYPES.filter((tile) => {
        const matchesLeft = col >= 2 && board[row][col - 1] === tile && board[row][col - 2] === tile;
        const matchesUp = row >= 2 && board[row - 1][col] === tile && board[row - 2][col] === tile;
        return !matchesLeft && !matchesUp;
      });
      board[row].push(randomTile(random, choices));
    }
  }
  return board;
}

/** True if the tiles touch side by side or one above the other (not diagonally). */
export function areAdjacent(a: Position, b: Position): boolean {
  return Math.abs(a.row - b.row) + Math.abs(a.col - b.col) === 1;
}

/** Returns a new board with the two tiles swapped. */
export function swapTiles(board: Board, a: Position, b: Position): Board {
  const next = board.map((row) => [...row]);
  next[a.row][a.col] = board[b.row][b.col];
  next[b.row][b.col] = board[a.row][a.col];
  return next;
}

/** Finds every tile that is part of a line of 3 or more. Each tile is listed once. */
export function findMatches(board: Board): Position[] {
  // Does a line of three start here and run in the given direction?
  const startsLine = (row: number, col: number, rowStep: number, colStep: number) =>
    board[row][col] === board[row + rowStep]?.[col + colStep] &&
    board[row][col] === board[row + 2 * rowStep]?.[col + 2 * colStep];

  const matched = board.map((row) => row.map(() => false));
  board.forEach((tiles, row) => {
    tiles.forEach((_, col) => {
      // Longer lines work too: a line of 4 is two overlapping lines of 3.
      for (let i = 0; i < 3; i++) {
        if (startsLine(row, col, 0, 1)) matched[row][col + i] = true;
        if (startsLine(row, col, 1, 0)) matched[row + i][col] = true;
      }
    });
  });

  const positions: Position[] = [];
  matched.forEach((cells, row) => {
    cells.forEach((isMatched, col) => {
      if (isMatched) positions.push({ row, col });
    });
  });
  return positions;
}

/** Replaces the given tiles with holes (null). */
export function clearTiles(board: Board, positions: Position[]): BoardWithGaps {
  const next: BoardWithGaps = board.map((row) => [...row]);
  for (const { row, col } of positions) {
    next[row][col] = null;
  }
  return next;
}

/** Drops tiles down into the holes, then fills the top with new random tiles. */
export function dropAndRefill(board: BoardWithGaps, random: Random = Math.random): Board {
  const next: Board = board.map(() => []);
  for (let col = 0; col < board[0].length; col++) {
    const remaining = board.map((row) => row[col]).filter((tile) => tile !== null);
    const missing = board.length - remaining.length;
    const newTiles = Array.from({ length: missing }, () => randomTile(random));
    [...newTiles, ...remaining].forEach((tile, row) => {
      next[row][col] = tile;
    });
  }
  return next;
}

/** One level of a chain reaction. Level 1 is the match the player made. */
export type ChainStep = {
  level: number;
  /** The board after this level's tiles were cleared, dropped and refilled. */
  board: Board;
  tilesCleared: number;
  points: number;
};

/**
 * Plays one swap: clears matches, drops and refills until no matches are left.
 * Returns one step per chain level, so the screen can show them one by one.
 * The last step has the final board. Returns null if the swap is not allowed
 * (the tiles are not neighbours, or the swap makes no match).
 */
export function playSwap(
  board: Board,
  a: Position,
  b: Position,
  random: Random = Math.random,
): ChainStep[] | null {
  if (!areAdjacent(a, b)) return null;

  let next = swapTiles(board, a, b);
  let matches = findMatches(next);
  if (matches.length === 0) return null;

  const steps: ChainStep[] = [];
  while (matches.length > 0) {
    const level = steps.length + 1;
    const tilesCleared = matches.length;
    next = dropAndRefill(clearTiles(next, matches), random);
    steps.push({ level, board: next, tilesCleared, points: tilesCleared * POINTS_PER_TILE * level });
    matches = findMatches(next);
  }
  return steps;
}
