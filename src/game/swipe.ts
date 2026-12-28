// Turns finger movement into a swap: pure functions, distances in points.

import { BOARD_SIZE } from './board';
import type { Position } from './board';

export type Axis = 'horizontal' | 'vertical';

/** Below this a finger is just tapping, not swiping. */
const SWIPE_START = 8;
/** How much of a tile the finger must cover for a swap. */
const SWAP_SHARE = 0.4;

/** The stronger direction of a finger movement, or null while it is still a tap. */
export function swipeAxis(dx: number, dy: number): Axis | null {
  if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE_START) return null;
  return Math.abs(dx) >= Math.abs(dy) ? 'horizontal' : 'vertical';
}

/** The neighbour a tile is dragged towards, or null at the edge of the board. */
export function swipeTarget(start: Position, axis: Axis, distance: number): Position | null {
  const step = Math.sign(distance);
  const target =
    axis === 'horizontal'
      ? { row: start.row, col: start.col + step }
      : { row: start.row + step, col: start.col };
  const onBoard = [target.row, target.col].every((index) => index >= 0 && index < BOARD_SIZE);
  return step !== 0 && onBoard ? target : null;
}

/** How far the tile is drawn from its place: one tile at most. */
export function slideDistance(distance: number, tileSize: number): number {
  return Math.max(-tileSize, Math.min(tileSize, distance));
}

export function isFarEnough(distance: number, tileSize: number): boolean {
  return Math.abs(distance) >= tileSize * SWAP_SHARE;
}
