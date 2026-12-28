export type MatchSound = 'rustle' | 'chime';

/**
 * Picks the sound for a successful swap. A single match of 3 rustles.
 * Anything bigger (a match of 4+, a chain reaction, two matches at once) chimes.
 */
export function matchSound(tilesCleared: number): MatchSound {
  return tilesCleared > 3 ? 'chime' : 'rustle';
}
