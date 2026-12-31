import { useEffect, useState } from 'react';
import { Animated, StyleSheet, useAnimatedValue, View } from 'react-native';

import { BOARD_SIZE } from '../game/board';
import type { Strike } from '../game/boosters';
import { COLORS } from '../theme';

const LIGHT_UP_MS = 50;
const FADE_OUT_MS = 150;
const THICKNESS = 6;

// How far the bolt is from the middle of its line at each tile edge, as a share of a tile.
const ZIGZAG = [0, -0.24, 0.2, -0.16, 0.26, -0.22, 0.18, -0.12, 0];

type Props = {
  strikes: Strike[];
  tileSize: number;
  /** Space between the edge of the board and its tiles. */
  padding: number;
};

/** Lightning over the struck rows and columns. It lights up once and never flickers. */
export function Lightning({ strikes, tileSize, padding }: Props) {
  // Remembers the last strikes, so they can still fade out after the tiles are gone.
  const [shown, setShown] = useState<Strike[]>([]);
  const opacity = useAnimatedValue(0);

  useEffect(() => {
    const striking = strikes.length > 0;
    if (striking) setShown(strikes);
    Animated.timing(opacity, {
      toValue: striking ? 1 : 0,
      duration: striking ? LIGHT_UP_MS : FADE_OUT_MS,
      useNativeDriver: true,
    }).start();
  }, [strikes, opacity]);

  return (
    <Animated.View
      pointerEvents="none"
      aria-hidden
      style={[styles.overlay, { top: padding, left: padding, opacity }]}
    >
      {/* All bands first, so a bolt stays bright where two strikes cross. */}
      {shown.map((strike) => (
        <View key={strikeKey(strike)} style={[styles.band, bandStyle(strike, tileSize)]} />
      ))}
      {shown.map((strike) =>
        ZIGZAG.slice(1).map((_, part) => (
          <View
            key={`${strikeKey(strike)}-${part}`}
            style={[styles.part, partStyle(strike, part, tileSize)]}
          />
        )),
      )}
    </Animated.View>
  );
}

function strikeKey({ direction, index }: Strike) {
  return `${direction}${index}`;
}

/** Covers the whole row or column. */
function bandStyle({ direction, index }: Strike, tileSize: number) {
  const length = BOARD_SIZE * tileSize;
  return direction === 'row'
    ? { top: index * tileSize, left: 0, width: length, height: tileSize }
    : { top: 0, left: index * tileSize, width: tileSize, height: length };
}

/** Places one straight part of the bolt between two tile edges. */
function partStyle({ direction, index }: Strike, part: number, tileSize: number) {
  const point = (edge: number) => {
    const along = edge * tileSize;
    const across = (index + 0.5 + ZIGZAG[edge]) * tileSize;
    return direction === 'row' ? { x: along, y: across } : { x: across, y: along };
  };
  const from = point(part);
  const to = point(part + 1);
  // A little longer than needed, so the parts overlap at the corners.
  const length = Math.hypot(to.x - from.x, to.y - from.y) + THICKNESS;
  const angle = Math.atan2(to.y - from.y, to.x - from.x);
  return {
    width: length,
    left: (from.x + to.x - length) / 2,
    top: (from.y + to.y - THICKNESS) / 2,
    transform: [{ rotate: `${angle}rad` }],
  };
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
  },
  band: {
    position: 'absolute',
    borderRadius: 8,
    backgroundColor: COLORS.green,
    opacity: 0.7,
  },
  part: {
    position: 'absolute',
    height: THICKNESS,
    borderRadius: THICKNESS / 2,
    backgroundColor: COLORS.lightning,
  },
});
