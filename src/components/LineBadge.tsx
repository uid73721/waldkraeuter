import { StyleSheet, Text, View } from 'react-native';

import { COLORS } from '../theme';

// \uFE0E asks the phone for a plain text arrow instead of the blue emoji.
const ARROW = { row: '↔\uFE0E', column: '↕\uFE0E' };

type Props = {
  line: 'row' | 'column';
  size: number;
};

/** A green circle with an arrow that shows which way a line booster clears. */
export function LineBadge({ line, size }: Props) {
  return (
    <View style={[styles.circle, { width: size, height: size }]}>
      <Text
        allowFontScaling={false}
        style={[styles.arrow, { fontSize: size * 0.75, lineHeight: size }]}
      >
        {ARROW[line]}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 100,
    backgroundColor: COLORS.green,
  },
  arrow: {
    fontWeight: 'bold',
    color: COLORS.white,
  },
});
