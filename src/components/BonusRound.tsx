import { useState } from 'react';
import { Animated, Easing, StyleSheet, Text, useAnimatedValue, View } from 'react-native';

import type { SoundName } from '../audio/useGameSounds';
import { FREE_SPINS, Prize, spinWheel, WHEEL } from '../game/bonus';
import { Button } from './Button';

const WHEEL_SIZE = 280;
const SPIN_MS = 2500;
const FIELD_DEGREES = 360 / WHEEL.length;

type Props = {
  play: (name: SoundName) => void;
  muteButton: React.ReactNode;
  onFinish: (prizes: Prize[]) => void;
};

function wheelLabel(prize: Prize): string {
  if (prize.kind === 'points') return `${prize.points}`;
  return prize.kind === 'line' ? '↔️' : '🌟';
}

function prizeName(prize: Prize): string {
  if (prize.kind === 'points') return `${prize.points} points`;
  return prize.kind === 'line' ? '↔️ line booster' : '🌟 color bomb';
}

export function BonusRound({ play, muteButton, onFinish }: Props) {
  const [prizes, setPrizes] = useState<Prize[]>([]);
  const [turning, setTurning] = useState(false);
  const [turns, setTurns] = useState(0);
  const rotation = useAnimatedValue(0); // 1 is one full turn.
  const spinsLeft = FREE_SPINS - prizes.length;

  function spin() {
    // Pick the prize first, then turn the wheel until that field is at the top.
    const field = spinWheel();
    const target = Math.floor(turns) + 5 - field / WHEEL.length;
    setTurning(true);
    setTurns(target);
    play('tap');

    Animated.timing(rotation, {
      toValue: target,
      duration: SPIN_MS,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start(() => {
      const prize = WHEEL[field];
      setPrizes([...prizes, prize]);
      setTurning(false);
      play(prize.kind === 'points' ? 'chime' : 'fanfare');
    });
  }

  const rotate = rotation.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  return (
    <>
      <Text style={styles.title}>Bonus round</Text>
      <Text style={styles.spins}>
        {spinsLeft} free {spinsLeft === 1 ? 'spin' : 'spins'} left
      </Text>
      <View>
        <Animated.View style={[styles.wheel, { transform: [{ rotate }] }]}>
          {WHEEL.map((prize, field) => (
            // Each layer covers the whole wheel and is turned, so its label lands on its field.
            <View key={field} style={[styles.layer, turnedBy(field * FIELD_DEGREES)]}>
              <Text allowFontScaling={false} style={styles.prize}>
                {wheelLabel(prize)}
              </Text>
            </View>
          ))}
          {WHEEL.map((_, field) => (
            <View key={field} style={[styles.layer, turnedBy((field + 0.5) * FIELD_DEGREES)]}>
              <View style={styles.divider} />
            </View>
          ))}
        </Animated.View>
        <View style={styles.pointer} />
      </View>
      <Text style={styles.winnings}>
        {prizes.length > 0 ? `You won: ${prizes.map(prizeName).join(', ')}` : 'Every spin wins!'}
      </Text>
      <View style={styles.buttons}>
        {spinsLeft > 0 ? (
          <Button label="Spin" disabled={turning} onPress={spin} />
        ) : (
          <Button label="Back to the forest" onPress={() => onFinish(prizes)} />
        )}
        {muteButton}
      </View>
    </>
  );
}

function turnedBy(degrees: number) {
  return { transform: [{ rotate: `${degrees}deg` }] };
}

const styles = StyleSheet.create({
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#2f4a2b',
  },
  spins: {
    fontSize: 20,
    color: '#2f4a2b',
  },
  wheel: {
    width: WHEEL_SIZE,
    height: WHEEL_SIZE,
    borderRadius: WHEEL_SIZE / 2,
    overflow: 'hidden',
    borderWidth: 6,
    borderColor: '#2f4a2b',
    backgroundColor: '#dfe8d5',
  },
  layer: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
  },
  prize: {
    marginTop: 24,
    fontSize: 26,
    fontWeight: 'bold',
    color: '#2f4a2b',
  },
  divider: {
    width: 2,
    height: '50%',
    backgroundColor: '#2f4a2b',
  },
  // A triangle that points down at the winning field, made from borders.
  pointer: {
    position: 'absolute',
    top: -8,
    alignSelf: 'center',
    borderLeftWidth: 14,
    borderRightWidth: 14,
    borderTopWidth: 24,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: '#b3541e',
  },
  winnings: {
    // Room for three lines, so the buttons do not jump.
    minHeight: 66,
    paddingHorizontal: 24,
    textAlign: 'center',
    fontSize: 16,
    lineHeight: 22,
    color: '#2f4a2b',
  },
  buttons: {
    flexDirection: 'row',
    gap: 16,
  },
});
