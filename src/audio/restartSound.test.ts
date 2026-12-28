import { restartSound } from './restartSound';

// Behaves like the iPhone player: rewinding takes a moment, and
// play() makes no sound while the position is still at the end.
function createFakePlayer() {
  let atEnd = false;
  let timesHeard = 0;
  return {
    seekTo: jest.fn(async () => {
      await new Promise((resolve) => setTimeout(resolve, 5));
      atEnd = false;
    }),
    play() {
      if (atEnd) return;
      timesHeard++;
      atEnd = true; // Pretend the sound finishes right away.
    },
    timesHeard: () => timesHeard,
  };
}

it('is heard every time, not every other time', async () => {
  const player = createFakePlayer();
  for (let i = 0; i < 4; i++) {
    await restartSound(player);
  }
  expect(player.timesHeard()).toBe(4);
});

it('rewinds to exactly the start', async () => {
  const player = createFakePlayer();
  await restartSound(player);
  expect(player.seekTo).toHaveBeenCalledWith(0, 0, 0);
});
