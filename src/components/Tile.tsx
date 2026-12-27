import { Pressable, StyleSheet, Text } from 'react-native';

import { TileType } from '../game/board';

const EMOJI: Record<TileType, string> = {
  herb: '🌿',
  mushroom: '🍄',
  berry: '🫐',
  pinecone: '🌰', // There is no pinecone emoji, so a chestnut stands in for now.
  leaf: '🍁',
  flower: '🌼',
};

type Props = {
  type: TileType;
  size: number;
  selected: boolean;
  onPress: () => void;
};

export function Tile({ type, size, selected, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={type}
      accessibilityState={{ selected }}
      style={[styles.tile, { width: size, height: size }, selected && styles.selected]}
    >
      <Text allowFontScaling={false} style={{ fontSize: size * 0.6 }}>
        {EMOJI[type]}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
    borderRadius: 8,
  },
  selected: {
    borderColor: '#f2c14e',
    backgroundColor: '#fff3cd',
  },
});
