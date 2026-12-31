import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

import { parseBestScore } from '../game/bestScore';

const STORAGE_KEY = 'bestScore';

/** Keeps the best score on the phone, so it is still there after closing the app. */
export function useBestScore(score: number) {
  const [best, setBest] = useState(0);
  const [scoreToBeat, setScoreToBeat] = useState(0); // The best score when this game started.
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((saved) => {
        const savedBest = parseBestScore(saved);
        setBest((current) => Math.max(current, savedBest));
        setScoreToBeat(savedBest);
        setLoaded(true);
      })
      // The game still works. "loaded" stays false, so we never overwrite a score we could not read.
      .catch((error) => console.warn('Could not load the best score', error));
  }, []);

  useEffect(() => {
    if (score > best) setBest(score);
  }, [score, best]);

  useEffect(() => {
    if (!loaded || best === 0) return;
    AsyncStorage.setItem(STORAGE_KEY, `${best}`).catch((error) =>
      console.warn('Could not save the best score', error),
    );
  }, [best, loaded]);

  return {
    best: Math.max(best, score),
    // The very first game has nothing to beat, so it does not celebrate.
    isNewBest: scoreToBeat > 0 && score > scoreToBeat,
    /** Call this when a new game starts. */
    startBestScore: () => setScoreToBeat(best),
  };
}
