export type MatchSound = 'rustle' | 'bird' | 'owl' | 'drop' | 'flock';

const BIG_MATCHES = 3;

/**
 * Picks the sound for one level of a chain. Level 1 is the player's own match:
 * leaves rustle for exactly 3 tiles, a bird sings for more, and an owl hoots when a color
 * bomb is made or used. Every level after that is a water drop.
 * 3 or more matches at the same time are rare, so their sound wins over all others.
 */
export function matchSound(
  level: number,
  tilesCleared: number,
  colorBomb: boolean,
  matches: number,
): MatchSound {
  if (matches >= BIG_MATCHES) return 'flock';
  if (level > 1) return 'drop';
  if (colorBomb) return 'owl';
  return tilesCleared > 3 ? 'bird' : 'rustle';
}

/**
 * How fast to play the water drop. Faster also means higher, so the pitch rises
 * with each level: 1.0 at level 2, 1.2 at level 3, up to 2.0 (the fastest possible).
 */
export function dropRate(level: number): number {
  return Math.min(1 + 0.2 * (level - 2), 2);
}
