import { useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { areAdjacent, Board as BoardData, BOARD_SIZE, Position } from '../game/board';
import { Tile } from './Tile';

const SCREEN_MARGIN = 12;
const BOARD_PADDING = 4;
const MAX_TILE_SIZE = 64;

type Props = {
  board: BoardData;
  /** While true, taps are ignored. */
  disabled: boolean;
  onSelect: () => void;
  onSwap: (a: Position, b: Position) => void;
};

export function Board({ board, disabled, onSelect, onSwap }: Props) {
  const [selected, setSelected] = useState<Position | null>(null);
  const { width } = useWindowDimensions();
  const boardWidth = width - 2 * (SCREEN_MARGIN + BOARD_PADDING);
  const tileSize = Math.min(Math.floor(boardWidth / BOARD_SIZE), MAX_TILE_SIZE);

  function handlePress(pressed: Position) {
    if (disabled) return;
    if (selected && areAdjacent(selected, pressed)) {
      onSwap(selected, pressed);
      setSelected(null);
    } else if (selected?.row === pressed.row && selected.col === pressed.col) {
      setSelected(null); // Tapping the selected tile again deselects it.
    } else {
      setSelected(pressed);
      onSelect();
    }
  }

  return (
    <View style={styles.board}>
      {board.map((tiles, row) => (
        <View key={row} style={styles.row}>
          {tiles.map((type, col) => (
            <Tile
              key={col}
              type={type}
              size={tileSize}
              selected={selected?.row === row && selected.col === col}
              onPress={() => handlePress({ row, col })}
            />
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  board: {
    padding: BOARD_PADDING,
    borderRadius: 12,
    backgroundColor: '#dfe8d5',
  },
  row: {
    flexDirection: 'row',
  },
});
