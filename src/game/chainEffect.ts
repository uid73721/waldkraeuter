/** From this chain level on, the screen shakes and shows a big number. */
export const EFFECT_LEVEL = 3;

/** How far the screen shakes, in points: 6 at x3, 2 more for each level, at most 12. */
export function shakeDistance(level: number): number {
  if (level < EFFECT_LEVEL) return 0;
  return Math.min(6 + 2 * (level - EFFECT_LEVEL), 12);
}
