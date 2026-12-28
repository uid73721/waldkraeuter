import { Pressable, StyleSheet, Text } from 'react-native';

import type { Tile as TileData } from '../game/board';

const EMOJI: Record<TileData['type'], string> = {
  herb: '🌿',
  mushroom: '🍄',
  berry: '🫐',
  pinecone: '🌰', // There is no pinecone emoji, so a chestnut stands in for now.
  leaf: '🍁',
  flower: '🌼',
  bomb: '🌟',
};

type Props = {
  tile: TileData;
  size: number;
  selected: boolean;
  onPress: () => void;
};

// What VoiceOver reads aloud.
function describeTile({ type, line }: TileData): string {
  if (type === 'bomb') return 'color bomb';
  return line ? `${type}, clears ${line}` : type;
}

export function Tile({ tile, size, selected, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={describeTile(tile)}
      accessibilityState={{ selected }}
      style={[styles.tile, { width: size, height: size }, selected && styles.selected]}
    >
      <Text allowFontScaling={false} style={{ fontSize: size * 0.6 }}>
        {EMOJI[tile.type]}
      </Text>
      {tile.line && (
        <Text allowFontScaling={false} style={[styles.arrow, { fontSize: size * 0.35 }]}>
          {tile.line === 'row' ? '↔️' : '↕️'}
        </Text>
      )}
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
  arrow: {
    position: 'absolute',
    right: 0,
    bottom: 0,
  },
  selected: {
    borderColor: '#f2c14e',
    backgroundColor: '#fff3cd',
  },
});
