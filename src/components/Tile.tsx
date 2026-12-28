import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Tile as TileData } from '../game/board';
import { COLORS } from '../theme';
import { LineBadge } from './LineBadge';

const PLATE_GAP = 1.5; // Free space on every side of the plate.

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

// What VoiceOver reads aloud.
function describeTile({ type, line }: TileData): string {
  if (type === 'bomb') return 'color bomb';
  if (type === 'wild') return 'golden mushroom, wild card';
  return line ? `${type}, clears ${line}` : type;
}

export function Tile({ tile, size, selected, onPress }: Props) {
  const isWild = tile.type === 'wild';
  const plateSize = size - 2 * PLATE_GAP;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={describeTile(tile)}
      accessibilityState={{ selected }}
      style={[styles.tile, { width: size, height: size }]}
    >
      {/* The plate is a little smaller than the tile, but the whole tile can be touched. */}
      <View
        style={[
          styles.plate,
          { width: plateSize, height: plateSize },
          tile.type === 'bomb' && styles.bombPlate,
          selected && styles.selectedPlate,
        ]}
      />
      {isWild && <View style={[styles.gold, { width: size * 0.86, height: size * 0.86 }]} />}
      <Text allowFontScaling={false} style={{ fontSize: size * (isWild ? 0.5 : 0.6) }}>
        {EMOJI[tile.type]}
      </Text>
      {isWild && (
        <Text allowFontScaling={false} style={[styles.badge, { fontSize: size * 0.35 }]}>
          ✨
        </Text>
      )}
      {tile.line && (
        <View style={styles.badge}>
          <LineBadge line={tile.line} size={size * 0.4} />
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  plate: {
    position: 'absolute',
    top: PLATE_GAP,
    left: PLATE_GAP,
    borderRadius: 8,
    backgroundColor: COLORS.plate,
  },
  bombPlate: {
    backgroundColor: COLORS.green,
  },
  selectedPlate: {
    borderWidth: 3,
    borderColor: COLORS.green,
    backgroundColor: COLORS.plateSelected,
  },
  gold: {
    position: 'absolute',
    borderRadius: 100,
    backgroundColor: COLORS.gold,
  },
  badge: {
    position: 'absolute',
    right: PLATE_GAP,
    bottom: PLATE_GAP,
  },
});
