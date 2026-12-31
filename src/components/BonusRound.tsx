import { useState } from 'react';
import { Animated, Easing, StyleSheet, Text, useAnimatedValue, View } from 'react-native';

import type { SoundName } from '../audio/useGameSounds';
import { FREE_SPINS, Prize, spinWheel, WHEEL } from '../game/bonus';
import { COLORS, FONT, TITLE, WHEEL_COLORS } from '../theme';
import { Button } from './Button';
import { LineBadge } from './LineBadge';

const WHEEL_SIZE = 280;
const WHEEL_BORDER = 6;
const SPIN_MS = 2500;
const FIELD_DEGREES = 360 / WHEEL.length;
const FIELD_HEIGHT = WHEEL_SIZE / 2 - WHEEL_BORDER; // From the middle to the edge.
const FIELD_HALF_WIDTH = 56; // Just enough to meet the next field at the edge.

type Props = {
  play: (name: SoundName) => void;
  muteButton: React.ReactNode;
  onFinish: (prizes: Prize[]) => void;
};

function prizeName(prize: Prize): string {
  if (prize.kind === 'points') return `${prize.points} points`;
  return prize.kind === 'line' ? 'line booster' : '🌟 color bomb';
}

function prizeColor(prize: Prize): string {
  if (prize.kind !== 'points') return WHEEL_COLORS[prize.kind];
  if (prize.points >= 150) return WHEEL_COLORS.points150;
  return prize.points >= 100 ? WHEEL_COLORS.points100 : WHEEL_COLORS.points50;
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
      <Text style={TITLE}>Bonus round</Text>
      <Text style={styles.spins}>
        {spinsLeft} free {spinsLeft === 1 ? 'spin' : 'spins'} left
      </Text>
      <View>
        <Animated.View style={[styles.wheel, { transform: [{ rotate }] }]}>
          {WHEEL.map((prize, field) => (
            // Each layer covers the whole wheel and is turned, so its label lands on its field.
            <View key={field} style={[styles.layer, turnedBy(field * FIELD_DEGREES)]}>
              <View style={[styles.field, { borderTopColor: prizeColor(prize) }]} />
              <WheelLabel prize={prize} />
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

function WheelLabel({ prize }: { prize: Prize }) {
  if (prize.kind === 'line') {
    return (
      <View style={styles.prize}>
        <LineBadge line="row" size={32} />
      </View>
    );
  }
  return (
    <Text allowFontScaling={false} style={[styles.prize, styles.prizeText]}>
      {prize.kind === 'points' ? prize.points : '🌟'}
    </Text>
  );
}

function turnedBy(degrees: number) {
  return { transform: [{ rotate: `${degrees}deg` }] };
}

const styles = StyleSheet.create({
  spins: {
    fontFamily: FONT,
    fontSize: 20,
    color: COLORS.green,
  },
  wheel: {
    width: WHEEL_SIZE,
    height: WHEEL_SIZE,
    borderRadius: WHEEL_SIZE / 2,
    overflow: 'hidden',
    borderWidth: WHEEL_BORDER,
    borderColor: COLORS.green,
    backgroundColor: COLORS.box,
  },
  layer: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
  },
  // A triangle from the edge of the wheel to its middle, made from borders.
  field: {
    position: 'absolute',
    top: 0,
    borderLeftWidth: FIELD_HALF_WIDTH,
    borderRightWidth: FIELD_HALF_WIDTH,
    borderTopWidth: FIELD_HEIGHT,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
  },
  prize: {
    marginTop: 24,
  },
  prizeText: {
    fontFamily: FONT,
    fontSize: 26,
    fontWeight: 'bold',
    color: COLORS.green,
  },
  divider: {
    width: 2,
    height: '50%',
    backgroundColor: COLORS.green,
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
    borderTopColor: COLORS.rust,
  },
  winnings: {
    // Room for three lines, so the buttons do not jump.
    minHeight: 66,
    paddingHorizontal: 24,
    textAlign: 'center',
    fontFamily: FONT,
    fontSize: 16,
    lineHeight: 22,
    color: COLORS.green,
  },
  buttons: {
    flexDirection: 'row',
    gap: 16,
  },
});
