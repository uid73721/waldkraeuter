import type { AudioPlayer } from 'expo-audio';

/**
 * Plays a sound from the beginning, even if it is still playing or already finished.
 *
 * Rewinding takes a moment, so we must wait for it. Calling play() too early, while the
 * sound is still at its end, plays nothing. The two extra zeros ask iOS to rewind to
 * exactly 0 instead of "somewhere near 0".
 */
export async function restartSound(player: Pick<AudioPlayer, 'seekTo' | 'play'>) {
  await player.seekTo(0, 0, 0);
  player.play();
}
