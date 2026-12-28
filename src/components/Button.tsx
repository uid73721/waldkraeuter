import { Pressable, StyleSheet, Text } from 'react-native';

import { COLORS, FONT } from '../theme';

type Props = {
  label: string;
  /** What VoiceOver reads aloud. Only needed when the label is an emoji. */
  accessibilityLabel?: string;
  /** Primary is the main action on a screen. Secondary is quieter. */
  variant?: 'primary' | 'secondary';
  disabled?: boolean;
  onPress: () => void;
};

export function Button({
  label,
  accessibilityLabel = label,
  variant = 'primary',
  disabled = false,
  onPress,
}: Props) {
  const isPrimary = variant === 'primary';

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [
        styles.button,
        isPrimary ? styles.primary : styles.secondary,
        pressed && styles.pressed,
        pressed && (isPrimary ? styles.primaryPressed : styles.secondaryPressed),
        disabled && styles.disabled,
      ]}
    >
      <Text
        maxFontSizeMultiplier={1.2}
        style={[
          styles.label,
          isPrimary ? styles.primaryLabel : styles.secondaryLabel,
          disabled && styles.disabledLabel,
        ]}
      >
        {label}
      </Text>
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
    borderWidth: 2,
  },
  primary: {
    borderColor: COLORS.green,
    backgroundColor: COLORS.green,
  },
  secondary: {
    borderColor: COLORS.green,
    backgroundColor: COLORS.plate,
  },
  pressed: {
    transform: [{ scale: 0.97 }],
  },
  primaryPressed: {
    borderColor: COLORS.greenPressed,
    backgroundColor: COLORS.greenPressed,
  },
  secondaryPressed: {
    backgroundColor: COLORS.box,
  },
  disabled: {
    borderColor: COLORS.box,
    backgroundColor: COLORS.box,
  },
  label: {
    fontFamily: FONT,
    fontSize: 18,
    fontWeight: '600',
  },
  primaryLabel: {
    color: COLORS.white,
  },
  secondaryLabel: {
    color: COLORS.green,
  },
  disabledLabel: {
    color: COLORS.greenFaded,
  },
});
