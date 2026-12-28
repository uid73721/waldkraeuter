import { preload, setAudioModeAsync, useAudioPlayer } from 'expo-audio';
import { useEffect, useState } from 'react';

import { MatchSound } from '../game/matchSound';
import { restartSound } from './restartSound';

const tapFile = require('../../assets/sounds/tap.mp3');
const rustleFile = require('../../assets/sounds/rustle.mp3');
const chimeFile = require('../../assets/sounds/chime.mp3');

// Load the files before the first screen appears, so the first sound is not late.
preload(tapFile);
preload(rustleFile);
preload(chimeFile);

// Keep the phone's audio on between sounds, so the next one starts without a delay.
const playerOptions = { keepAudioSessionActive: true };

export type SoundName = 'tap' | MatchSound;

export function useGameSounds() {
  const [muted, setMuted] = useState(false);
  const players = {
    tap: useAudioPlayer(tapFile, playerOptions),
    rustle: useAudioPlayer(rustleFile, playerOptions),
    chime: useAudioPlayer(chimeFile, playerOptions),
  };

  useEffect(() => {
    // Respect the iPhone's silent switch, and let music from other apps keep playing.
    setAudioModeAsync({ playsInSilentMode: false, interruptionMode: 'mixWithOthers' });
  }, []);

  function play(name: SoundName) {
    if (muted) return;
    restartSound(players[name]);
  }

  function toggleMuted() {
    // Muting the players also silences a sound that is still playing.
    Object.values(players).forEach((player) => {
      player.muted = !muted;
    });
    setMuted(!muted);
  }

  return { muted, toggleMuted, play };
}
