// Bonus round rules: the meter, the prize wheel and what happens with the prizes.

import { TILE_TYPES } from './board';
import type { Board, Position, Random } from './board';

/** How many cleared tiles start a bonus round. */
export const METER_GOAL = 100;
export const FREE_SPINS = 5;

export type Prize = { kind: 'points'; points: number } | { kind: 'line' } | { kind: 'bomb' };

/** The 8 fields of the wheel, clockwise from the top. Each has the same chance. */
export const WHEEL: Prize[] = [
  { kind: 'points', points: 50 },
  { kind: 'line' },
  { kind: 'points', points: 100 },
  { kind: 'bomb' },
  { kind: 'points', points: 50 },
  { kind: 'line' },
  { kind: 'points', points: 100 },
  { kind: 'points', points: 150 },
];

export function isMeterFull(meter: number): boolean {
  return meter >= METER_GOAL;
}

/** Pays for one bonus round. Tiles above the goal stay for the next one. */
export function emptyMeter(meter: number): number {
  return meter - METER_GOAL;
}

/** Picks a field of the wheel and returns its index in WHEEL. */
export function spinWheel(random: Random = Math.random): number {
  return Math.floor(random() * WHEEL.length);
}

export function totalPoints(prizes: Prize[]): number {
  return prizes.reduce((total, prize) => total + (prize.kind === 'points' ? prize.points : 0), 0);
}

/**
 * Puts the boosters that were won on random normal tiles. Boosters and wild cards that are
 * already on the board stay. This cannot create a match: a line booster keeps the tile's
 * type, and a color bomb never matches.
 */
export function placeBoosters(board: Board, prizes: Prize[], random: Random = Math.random): Board {
  const next = board.map((row) => [...row]);
  const normalTiles: Position[] = board.flatMap((tiles, row) =>
    tiles
      .map((_, col) => ({ row, col }))
      .filter(({ col }) => !tiles[col].line && TILE_TYPES.some((type) => type === tiles[col].type)),
  );

  for (const prize of prizes) {
    if (prize.kind === 'points' || normalTiles.length === 0) continue;
    // Take the position out of the list, so the next booster gets a different one.
    const [{ row, col }] = normalTiles.splice(Math.floor(random() * normalTiles.length), 1);
    next[row][col] =
      prize.kind === 'bomb'
        ? { type: 'bomb' }
        : { type: next[row][col].type, line: random() < 0.5 ? 'row' : 'column' };
  }
  return next;
}
