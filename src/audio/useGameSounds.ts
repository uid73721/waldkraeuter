import { preload, setAudioModeAsync, useAudioPlayer } from 'expo-audio';
import { useEffect, useState } from 'react';

import { MatchSound } from '../game/matchSound';
import { restartSound } from './restartSound';

const tapFile = require('../../assets/sounds/tap.mp3');
const rustleFile = require('../../assets/sounds/rustle.mp3');
const chimeFile = require('../../assets/sounds/chime.mp3');
const cascadeFile = require('../../assets/sounds/cascade.mp3');
// TODO(#5): stand-in until the real fanfare is chosen.
const fanfareFile = require('../../assets/sounds/chime.mp3');

// Load the files before the first screen appears, so the first sound is not late.
preload(tapFile);
preload(rustleFile);
preload(chimeFile);
preload(cascadeFile);
preload(fanfareFile);

// Keep the phone's audio on between sounds, so the next one starts without a delay.
const playerOptions = { keepAudioSessionActive: true };

export type SoundName = 'tap' | MatchSound;

export function useGameSounds() {
  const [muted, setMuted] = useState(false);
  const players = {
    tap: useAudioPlayer(tapFile, playerOptions),
    rustle: useAudioPlayer(rustleFile, playerOptions),
    chime: useAudioPlayer(chimeFile, playerOptions),
    cascade: useAudioPlayer(cascadeFile, playerOptions),
    fanfare: useAudioPlayer(fanfareFile, playerOptions),
  };

  useEffect(() => {
    // Respect the iPhone's silent switch, and let music from other apps keep playing.
    setAudioModeAsync({ playsInSilentMode: false, interruptionMode: 'mixWithOthers' });
  }, []);

  /** A higher rate plays the sound faster and higher. 1 is normal. */
  function play(name: SoundName, rate = 1) {
    const player = players[name];
    // Ask the player itself, so a mute in the middle of a chain counts right away.
    if (player.muted) return;
    player.shouldCorrectPitch = false; // Let the pitch change together with the speed.
    player.setPlaybackRate(rate);
    restartSound(player);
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
