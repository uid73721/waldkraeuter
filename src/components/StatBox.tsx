import { StyleSheet, Text, View } from 'react-native';

import { COLORS, FONT } from '../theme';

type Props = {
  label: string;
  value: string;
  /** What VoiceOver reads instead of the value. Only needed when the value is a symbol. */
  spokenValue?: string;
  highlighted?: boolean;
};

export function StatBox({ label, value, spokenValue = value, highlighted = false }: Props) {
  const textColor = highlighted && styles.highlightedText;

  return (
    // "accessible" makes VoiceOver read the box as one item, for example "Score 120".
    <View
      accessible
      accessibilityLabel={`${label} ${spokenValue}`}
      style={[styles.box, highlighted && styles.highlightedBox]}
    >
      <Text maxFontSizeMultiplier={1.2} style={[styles.label, textColor]}>
        {label}
      </Text>
      <Text
        maxFontSizeMultiplier={1.2}
        numberOfLines={1}
        adjustsFontSizeToFit
        style={[styles.value, textColor]}
      >
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flex: 1,
    height: 56,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: COLORS.box,
  },
  highlightedBox: {
    backgroundColor: COLORS.rust,
  },
  label: {
    fontFamily: FONT,
    fontSize: 13,
    color: COLORS.green,
  },
  value: {
    fontFamily: FONT,
    fontSize: 22,
    fontWeight: 'bold',
    color: COLORS.green,
  },
  highlightedText: {
    color: COLORS.white,
  },
});
