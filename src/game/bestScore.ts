/** Reads a saved best score. Anything that is not a whole, positive number counts as 0. */
export function parseBestScore(saved: string | null): number {
  const score = Number(saved);
  return Number.isSafeInteger(score) && score > 0 ? score : 0;
}
