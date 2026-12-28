import { useEffect } from 'react';
import { Animated, StyleSheet, Text, useAnimatedValue, View } from 'react-native';

import { isMeterFull, METER_GOAL } from '../game/bonus';
import { COLORS, FONT } from '../theme';

const FILL_MS = 300;

export function BonusMeter({ meter }: { meter: number }) {
  const shown = Math.min(meter, METER_GOAL);
  const fill = useAnimatedValue(shown);

  useEffect(() => {
    // The native driver cannot animate a width.
    Animated.timing(fill, { toValue: shown, duration: FILL_MS, useNativeDriver: false }).start();
  }, [fill, shown]);

  const width = fill.interpolate({ inputRange: [0, METER_GOAL], outputRange: ['0%', '100%'] });

  return (
    <View style={styles.bar}>
      <Animated.View style={[styles.fill, { width }]} />
      <Text allowFontScaling={false} style={styles.label}>
        {isMeterFull(meter) ? 'Bonus ready!' : `Bonus ${shown} / ${METER_GOAL}`}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    width: '92%',
    maxWidth: 520,
    height: 28,
    justifyContent: 'center',
    borderRadius: 14,
    borderWidth: 2,
    borderColor: COLORS.green,
    overflow: 'hidden',
    backgroundColor: COLORS.box,
  },
  fill: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: COLORS.meter,
  },
  label: {
    textAlign: 'center',
    fontFamily: FONT,
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.green,
  },
});
