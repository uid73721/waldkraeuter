// Booster rules: which matches leave a booster, and what boosters clear.

import type { Board, Line, Position, Tile } from './board';

export type NewBooster = { position: Position; tile: Tile };

const isSame = (a: Position, b: Position) => a.row === b.row && a.col === b.col;

/**
 * A line of 4 leaves a line booster, a line of 5 or more leaves a color bomb.
 * It appears on the tile the player swapped, or near the middle of the line in a chain.
 */
export function newBoosters(board: Board, lines: Line[], swapped: Position[]): NewBooster[] {
  const boosters: NewBooster[] = [];
  for (const { direction, positions } of lines) {
    if (positions.length < 4) continue;
    const middle = positions[Math.floor((positions.length - 1) / 2)];
    const position = positions.find((p) => swapped.some((s) => isSame(p, s))) ?? middle;
    if (positions.length === 4) {
      const { type } = board[position.row][position.col];
      boosters.push({ position, tile: { type, line: direction } });
    } else {
      boosters.push({ position, tile: { type: 'bomb' } });
    }
  }
  // Bombs go last, so a bomb wins if two boosters land on the same spot.
  return boosters.sort((a, b) => Number(a.tile.type === 'bomb') - Number(b.tile.type === 'bomb'));
}

/** What a swapped color bomb clears: itself and all tiles of the other tile's type. */
export function bombTargets(board: Board, a: Position, b: Position): Position[] {
  const typeA = board[a.row][a.col].type;
  const typeB = board[b.row][b.col].type;
  const twoBombs = typeA === 'bomb' && typeB === 'bomb';
  const otherType = typeA === 'bomb' ? typeB : typeA;

  return allPositions(board).filter(
    (p) => twoBombs || isSame(p, a) || isSame(p, b) || board[p.row][p.col].type === otherType,
  );
}

/**
 * Adds everything the line boosters among the cleared tiles clear as well.
 * A line booster can set off others. Color bombs are not cleared by them.
 */
export function withLineBlasts(board: Board, cleared: Position[]): Position[] {
  const result = [...cleared];
  // This loop also visits the positions that are added along the way.
  for (const { row, col } of result) {
    const { line } = board[row][col];
    if (!line) continue;
    const hit = allPositions(board).filter(
      (p) =>
        (line === 'row' ? p.row === row : p.col === col) &&
        board[p.row][p.col].type !== 'bomb' &&
        !result.some((r) => isSame(r, p)),
    );
    result.push(...hit);
  }
  return result;
}

function allPositions(board: Board): Position[] {
  return board.flatMap((tiles, row) => tiles.map((_, col) => ({ row, col })));
}
