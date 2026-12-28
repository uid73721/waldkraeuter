import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Tile as TileData } from '../game/board';

const EMOJI: Record<TileData['type'], string> = {
  herb: '🌿',
  mushroom: '🍄',
  berry: '🫐',
  pinecone: '🌰', // There is no pinecone emoji, so a chestnut stands in for now.
  leaf: '🍁',
  flower: '🌼',
  bomb: '🌟',
  wild: '🍄', // Shown on a gold circle, so it looks like a golden mushroom.
};

type Props = {
  tile: TileData;
  size: number;
  selected: boolean;
  onPress: () => void;
};

// The small symbol in the corner of a special tile.
function getBadge({ type, line }: TileData): string | null {
  if (type === 'wild') return '✨';
  if (line) return line === 'row' ? '↔️' : '↕️';
  return null;
}

// What VoiceOver reads aloud.
function describeTile({ type, line }: TileData): string {
  if (type === 'bomb') return 'color bomb';
  if (type === 'wild') return 'golden mushroom, wild card';
  return line ? `${type}, clears ${line}` : type;
}

export function Tile({ tile, size, selected, onPress }: Props) {
  const isWild = tile.type === 'wild';
  const badge = getBadge(tile);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={describeTile(tile)}
      accessibilityState={{ selected }}
      style={[styles.tile, { width: size, height: size }, selected && styles.selected]}
    >
      {isWild && <View style={[styles.gold, { width: size * 0.86, height: size * 0.86 }]} />}
      <Text allowFontScaling={false} style={{ fontSize: size * (isWild ? 0.5 : 0.6) }}>
        {EMOJI[tile.type]}
      </Text>
      {badge && (
        <Text allowFontScaling={false} style={[styles.badge, { fontSize: size * 0.35 }]}>
          {badge}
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
  gold: {
    position: 'absolute',
    borderRadius: 100,
    backgroundColor: '#e3a812',
  },
  badge: {
    position: 'absolute',
    right: 0,
    bottom: 0,
  },
  selected: {
    borderColor: '#f2c14e',
    backgroundColor: '#fff3cd',
  },
});
