import { preload, setAudioModeAsync, useAudioPlayer } from 'expo-audio';
import { useEffect, useState } from 'react';

import { MatchSound } from '../game/matchSound';

const tapFile = require('../../assets/sounds/tap.mp3');
const rustleFile = require('../../assets/sounds/rustle.mp3');
const chimeFile = require('../../assets/sounds/chime.mp3');

// Load the files before the first screen appears, so the first sound is not late.
preload(tapFile);
preload(rustleFile);
preload(chimeFile);

export type SoundName = 'tap' | MatchSound;

export function useGameSounds() {
  const [muted, setMuted] = useState(false);
  const players = {
    tap: useAudioPlayer(tapFile),
    rustle: useAudioPlayer(rustleFile),
    chime: useAudioPlayer(chimeFile),
  };

  useEffect(() => {
    // Respect the iPhone's silent switch, and let music from other apps keep playing.
    setAudioModeAsync({ playsInSilentMode: false, interruptionMode: 'mixWithOthers' });
  }, []);

  function play(name: SoundName) {
    if (muted) return;
    players[name].seekTo(0); // Rewind, because a finished sound stays at its end.
    players[name].play();
  }

  function toggleMuted() {
    // Also stop any sound that is still playing.
    if (!muted) Object.values(players).forEach((player) => player.pause());
    setMuted(!muted);
  }

  return { muted, toggleMuted, play };
}
