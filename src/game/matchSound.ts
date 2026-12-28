export type MatchSound = 'rustle' | 'chime' | 'fanfare' | 'cascade';

/**
 * Picks the sound for one level of a chain. Level 1 is the player's own match:
 * exactly 3 tiles rustle, more than 3 chime, and making or using a color bomb plays
 * the fanfare. Every level after that is a cascade.
 */
export function matchSound(level: number, tilesCleared: number, colorBomb: boolean): MatchSound {
  if (level > 1) return 'cascade';
  if (colorBomb) return 'fanfare';
  return tilesCleared > 3 ? 'chime' : 'rustle';
}

/**
 * How fast to play the cascade sound. Faster also means higher, so the pitch rises
 * with each level: 1.0 at level 2, 1.2 at level 3, up to 2.0 (the fastest possible).
 */
export function cascadeRate(level: number): number {
  return Math.min(1 + 0.2 * (level - 2), 2);
}
