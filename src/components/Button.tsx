import { Pressable, StyleSheet, Text } from 'react-native';

type Props = {
  label: string;
  /** What VoiceOver reads aloud. Only needed when the label is an emoji. */
  accessibilityLabel?: string;
  disabled?: boolean;
  onPress: () => void;
};

export function Button({ label, accessibilityLabel = label, disabled = false, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [styles.button, (pressed || disabled) && styles.faded]}
    >
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 48,
    minWidth: 48,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 24,
    backgroundColor: '#2f4a2b',
  },
  faded: {
    opacity: 0.7,
  },
  label: {
    fontSize: 18,
    color: '#fff',
  },
});
