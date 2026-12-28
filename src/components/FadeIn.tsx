import { useEffect } from 'react';
import { Animated, StyleSheet, useAnimatedValue } from 'react-native';

const FADE_MS = 200;

/** Fades its content in once. Give it a new key to fade again. */
export function FadeIn({ children }: { children: React.ReactNode }) {
  const opacity = useAnimatedValue(0);

  useEffect(() => {
    Animated.timing(opacity, { toValue: 1, duration: FADE_MS, useNativeDriver: true }).start();
  }, [opacity]);

  return <Animated.View style={[styles.content, { opacity }]}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  content: {
    alignSelf: 'stretch',
    alignItems: 'center',
    gap: 16,
  },
});
