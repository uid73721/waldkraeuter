import { StyleSheet, Text, View } from 'react-native';

import { METER_GOAL } from '../game/bonus';

export function BonusMeter({ meter }: { meter: number }) {
  const shown = Math.min(meter, METER_GOAL);

  return (
    <View style={styles.bar}>
      <View style={[styles.fill, { width: `${(shown / METER_GOAL) * 100}%` }]} />
      <Text allowFontScaling={false} style={styles.label}>
        Bonus {shown} / {METER_GOAL}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    width: 260,
    height: 26,
    justifyContent: 'center',
    borderRadius: 13,
    overflow: 'hidden',
    backgroundColor: '#dfe8d5',
  },
  fill: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: '#f2c14e',
  },
  label: {
    textAlign: 'center',
    fontSize: 15,
    fontWeight: '600',
    color: '#2f4a2b',
  },
});
