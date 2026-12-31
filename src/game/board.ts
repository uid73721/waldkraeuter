// Match-3 rules as pure functions: no React in here, and no input is ever modified.

import { bombTargets, findStrikes, newBoosters, withLineBlasts } from './boosters';
import type { Strike } from './boosters';

export const BOARD_SIZE = 8;
export const POINTS_PER_TILE = 10;
/** How likely a new tile from the top is a wild card: 2%, or 1 in 50. */
export const WILD_CHANCE = 0.02;

export const TILE_TYPES = ['herb', 'mushroom', 'berry', 'pinecone', 'leaf', 'flower'] as const;
export type TileType = (typeof TILE_TYPES)[number];

export type Direction = 'row' | 'column';

/**
 * A line booster has a line: the row or column it clears.
 * Color bombs and wild cards have no normal type.
 */
export type Tile = { type: TileType | 'bomb' | 'wild'; line?: Direction };

export type Position = { row: number; col: number };

/** 3 or more tiles of the same type (or wild cards) next to each other. */
export type Line = { type: TileType; direction: Direction; positions: Position[] };

/** board[row][col], where row 0 is the top row. */
export type Board = Tile[][];

/** A board with holes, right after matched tiles were cleared. */
export type BoardWithGaps = (Tile | null)[][];

/** Returns a number from 0 up to (not including) 1. Tests pass their own to get fixed results. */
export type Random = () => number;

function randomTile(random: Random, choices: readonly TileType[] = TILE_TYPES): Tile {
  return { type: choices[Math.floor(random() * choices.length)] };
}

/** A new tile for the top of the board: usually a normal one, sometimes a wild card. */
function randomRefillTile(random: Random): Tile {
  const roll = random();
  if (roll < WILD_CHANCE) return { type: 'wild' };
  // Stretch the rest of the range back to 0-1, so all normal types stay equally likely.
  return randomTile(() => (roll - WILD_CHANCE) / (1 - WILD_CHANCE));
}

/** Creates a full board without matches or wild cards, and with at least one valid move. */
export function createBoard(random: Random = Math.random): Board {
  let board = boardWithoutMatches(random);
  while (!hasValidMove(board)) {
    board = boardWithoutMatches(random);
  }
  return board;
}

function boardWithoutMatches(random: Random): Board {
  const board: Board = [];
  for (let row = 0; row < BOARD_SIZE; row++) {
    board.push([]);
    for (let col = 0; col < BOARD_SIZE; col++) {
      // Skip any tile that would complete three in a row with the tiles already placed.
      const choices = TILE_TYPES.filter((type) => {
        const matchesLeft =
          col >= 2 && board[row][col - 1].type === type && board[row][col - 2].type === type;
        const matchesUp =
          row >= 2 && board[row - 1][col].type === type && board[row - 2][col].type === type;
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

/** Finds every straight line of 3 or more tiles of the same type. Wild cards fit any type. */
export function findLines(board: Board): Line[] {
  const rows = board.map((tiles, row) => tiles.map((_, col) => ({ row, col })));
  const columns = board[0].map((_, col) => board.map((_, row) => ({ row, col })));
  // Look for each type separately, so one wild card can be part of two different lines.
  return TILE_TYPES.flatMap((type) => [
    ...rows.flatMap((positions) => linesAlong(board, positions, 'row', type)),
    ...columns.flatMap((positions) => linesAlong(board, positions, 'column', type)),
  ]);
}

/** Walks along one row or column and collects the lines of one type in it. */
function linesAlong(
  board: Board,
  positions: Position[],
  direction: Direction,
  type: TileType,
): Line[] {
  const typeAt = ({ row, col }: Position) => board[row][col].type;
  const lines: Line[] = [];
  let run: Position[] = [];

  function endRun() {
    // Wild cards alone are not a line: at least one normal tile is needed.
    if (run.length >= 3 && run.some((position) => typeAt(position) === type)) {
      lines.push({ type, direction, positions: run });
    }
    run = [];
  }

  for (const position of positions) {
    if (typeAt(position) === type || typeAt(position) === 'wild') {
      run.push(position);
    } else {
      endRun();
    }
  }
  endRun();
  return lines;
}

/** Finds every tile that is part of a line of 3 or more. Each tile is listed once. */
export function findMatches(board: Board): Position[] {
  const inLine = findLines(board).flatMap((line) => line.positions);
  return board.flatMap((tiles, row) =>
    tiles
      .map((_, col) => ({ row, col }))
      .filter(({ col }) => inLine.some((p) => p.row === row && p.col === col)),
  );
}

/** Two neighbours can be swapped if that makes a match, or if one of them is a color bomb. */
export function isValidSwap(board: Board, a: Position, b: Position): boolean {
  if (!areAdjacent(a, b)) return false;
  const usesBomb = [a, b].some(({ row, col }) => board[row][col].type === 'bomb');
  return usesBomb || findLines(swapTiles(board, a, b)).length > 0;
}

/** False means the game is over: no swap makes a match, and there is no color bomb to use. */
export function hasValidMove(board: Board): boolean {
  return board.some((tiles, row) =>
    tiles.some((_, col) => {
      // Right and below are enough: the other two directions are the same swaps again.
      const neighbours = [
        { row, col: col + 1 },
        { row: row + 1, col },
      ].filter((p) => p.row < board.length && p.col < tiles.length);
      return neighbours.some((p) => isValidSwap(board, { row, col }, p));
    }),
  );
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
    const newTiles = Array.from({ length: missing }, () => randomRefillTile(random));
    [...newTiles, ...remaining].forEach((tile, row) => {
      next[row][col] = tile;
    });
  }
  return next;
}

/** One level of a chain reaction. Level 1 is the match the player made. */
export type ChainStep = {
  level: number;
  /** The board right before this level's tiles were cleared. */
  before: Board;
  /** The board after this level's tiles were cleared, dropped and refilled. */
  board: Board;
  /** The rows and columns that line boosters clear at this level. */
  strikes: Strike[];
  /** How many lines of 3 or more clear at the same time. */
  matches: number;
  tilesCleared: number;
  points: number;
  /** True if this level made or used a color bomb. */
  colorBomb: boolean;
};

/**
 * Plays one swap: clears matches, drops and refills until no matches are left.
 * Returns one step per chain level, so the screen can show them one by one.
 * The last step has the final board. Returns null if the swap is not allowed
 * (the tiles are not neighbours, or the swap makes no match and uses no color bomb).
 */
export function playSwap(
  board: Board,
  a: Position,
  b: Position,
  random: Random = Math.random,
): ChainStep[] | null {
  if (!isValidSwap(board, a, b)) return null;

  const steps: ChainStep[] = [];
  let next = swapTiles(board, a, b);
  const bombSwapped = [a, b].some(({ row, col }) => next[row][col].type === 'bomb');

  while (true) {
    const level = steps.length + 1;
    const usesBomb = level === 1 && bombSwapped;
    const matched = usesBomb ? bombTargets(next, a, b) : findMatches(next);
    if (matched.length === 0) break;

    const cleared = withLineBlasts(next, matched);
    const lines = usesBomb ? [] : findLines(next);
    const boosters = newBoosters(lines, level === 1 ? [a, b] : []);
    const before = next;

    const withGaps = clearTiles(next, cleared);
    for (const { position, tile } of boosters) {
      withGaps[position.row][position.col] = tile;
    }
    next = dropAndRefill(withGaps, random);

    steps.push({
      level,
      before,
      board: next,
      strikes: findStrikes(before, cleared),
      matches: lines.length,
      tilesCleared: cleared.length,
      points: cleared.length * POINTS_PER_TILE * level,
      colorBomb: usesBomb || boosters.some(({ tile }) => tile.type === 'bomb'),
    });
  }
  return steps;
}
