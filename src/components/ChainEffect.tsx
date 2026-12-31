import { useEffect } from 'react';
import { Animated, Easing, StyleSheet, Text, useAnimatedValue, View } from 'react-native';

import { EFFECT_LEVEL, shakeDistance } from '../game/chainEffect';
import { COLORS, FONT } from '../theme';
import { useReduceMotion } from './useReduceMotion';

const SHAKE_MS = 300;
const NUMBER_MS = 600; // Shorter than the pause between two chain levels.

/**
 * Plays once each time the chain level changes to x3 or more. Use it in App, which stays on
 * screen: inside the game screen it would play again after every bonus round.
 */
export function useChainEffect(level: number) {
  const reduceMotion = useReduceMotion();
  const shake = useAnimatedValue(0); // Both go from 0 (start) to 1 (done).
  const number = useAnimatedValue(0);

  useEffect(() => {
    if (level < EFFECT_LEVEL) return;
    const run = (value: Animated.Value, duration: number) =>
      Animated.timing(value, {
        toValue: 1,
        duration,
        easing: Easing.linear,
        useNativeDriver: true,
      }).start();
    run(number, NUMBER_MS);
    if (!reduceMotion) run(shake, SHAKE_MS);

    // Runs when the level changes, so a new game or a new swap also ends the effect.
    return () => {
      number.setValue(0);
      shake.setValue(0);
    };
  }, [level]);

  const distance = shakeDistance(level);
  const translateX = shake.interpolate({
    inputRange: [0, 0.15, 0.35, 0.55, 0.75, 1],
    outputRange: [0, -distance, distance, -distance * 0.6, distance * 0.4, 0],
  });
  const opacity = number.interpolate({
    inputRange: [0, 0.1, 0.6, 1],
    outputRange: [0, 1, 1, 0],
  });
  const scale = number.interpolate({
    inputRange: [0, 0.2, 0.35, 1],
    outputRange: reduceMotion ? [1, 1, 1, 1] : [0.4, 1.15, 1, 1],
  });

  return {
    shakeStyle: { transform: [{ translateX }] },
    numberStyle: { opacity, transform: [{ scale }] },
  };
}

type Props = {
  level: number;
  style: ReturnType<typeof useChainEffect>['numberStyle'];
};

/** The big "x3" over the middle of the board. It never blocks a tap or swipe. */
export function ChainNumber({ level, style }: Props) {
  return (
    // Hidden from VoiceOver, because the Chain box already says the level.
    <View pointerEvents="none" aria-hidden style={styles.overlay}>
      <Animated.View style={[styles.circle, style]}>
        <Text allowFontScaling={false} style={[styles.number, level >= 10 && styles.longNumber]}>
          x{level}
        </Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circle: {
    width: 168,
    height: 168,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 84,
    backgroundColor: COLORS.rust,
  },
  number: {
    fontFamily: FONT,
    fontSize: 88,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  // Two digits need more room.
  longNumber: {
    fontSize: 64,
  },
});
