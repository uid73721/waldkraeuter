import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  GestureResponderEvent,
  StyleSheet,
  useAnimatedValue,
  useWindowDimensions,
  View,
} from 'react-native';

import { areAdjacent, Board as BoardData, BOARD_SIZE, isValidSwap, Position } from '../game/board';
import type { Strike } from '../game/boosters';
import { Axis, isFarEnough, slideDistance, swipeAxis, swipeTarget } from '../game/swipe';
import { COLORS } from '../theme';
import { Lightning } from './Lightning';
import { Tile } from './Tile';
import { useReduceMotion } from './useReduceMotion';

const SCREEN_MARGIN = 12;
const BOARD_PADDING = 4;
const MAX_TILE_SIZE = 64;
const FINISH_MS = 100;
const SLIDE_BACK_MS = 150;
const SHAKE_MS = 300;
const SHAKE_DISTANCE = 4;

type Props = {
  board: BoardData;
  /** Rows and columns that lightning strikes right now. */
  strikes: Strike[];
  /** While true, taps and swipes are ignored. */
  disabled: boolean;
  onSelect: () => void;
  onSwap: (a: Position, b: Position) => void;
};

/** The tile under the finger, and the neighbour it trades places with (none at the edge). */
type Drag = { start: Position; axis: Axis; target: Position | null };

const isSame = (a: Position | null, b: Position | null) => a?.row === b?.row && a?.col === b?.col;

export function Board({ board, strikes, disabled, onSelect, onSwap }: Props) {
  const [selected, setSelected] = useState<Position | null>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const { width } = useWindowDimensions();
  const boardWidth = width - 2 * (SCREEN_MARGIN + BOARD_PADDING);
  const tileSize = Math.min(Math.floor(boardWidth / BOARD_SIZE), MAX_TILE_SIZE);

  const offset = useAnimatedValue(0); // How far the dragged tile is from its place.
  const touch = useRef({ position: { row: 0, col: 0 }, x: 0, y: 0 }); // Where the finger went down.
  const sliding = useRef(false); // True while tiles slide after letting go.

  // If the board disappears (New game), stop sliding, so an old swipe cannot swap new tiles.
  useEffect(() => () => offset.stopAnimation(), [offset]);

  const reduceMotion = useReduceMotion();
  const shake = useAnimatedValue(0); // Goes from 0 (start) to 1 (done).

  useEffect(() => {
    if (strikes.length === 0 || reduceMotion) return;
    // The same tiles also slide without the native driver, and the two cannot be mixed.
    Animated.timing(shake, { toValue: 1, duration: SHAKE_MS, useNativeDriver: false }).start();
    return () => shake.setValue(0);
  }, [strikes]);

  function handlePress(pressed: Position) {
    if (disabled || sliding.current) return;
    if (selected && areAdjacent(selected, pressed)) {
      onSwap(selected, pressed);
      setSelected(null);
    } else if (selected && isSame(selected, pressed)) {
      setSelected(null); // Tapping the selected tile again deselects it.
    } else {
      setSelected(pressed);
      onSelect();
    }
  }

  function rememberTouch(position: Position, event: GestureResponderEvent) {
    if (event.nativeEvent.touches.length > 1) return; // Only the first finger counts.
    const { pageX, pageY } = event.nativeEvent;
    touch.current = { position, x: pageX, y: pageY };
  }

  function movement(event: GestureResponderEvent) {
    const finger = event.nativeEvent.touches[0] ?? event.nativeEvent;
    return { dx: finger.pageX - touch.current.x, dy: finger.pageY - touch.current.y };
  }

  /** React Native asks this on every move: should the board take over from the tapped tile? */
  function isSwipe(event: GestureResponderEvent) {
    const { dx, dy } = movement(event);
    const oneFinger = event.nativeEvent.touches.length === 1;
    return !disabled && !sliding.current && oneFinger && swipeAxis(dx, dy) !== null;
  }

  function startSwipe(event: GestureResponderEvent) {
    const { dx, dy } = movement(event);
    setSelected(null);
    onSelect();
    followFinger(event, swipeAxis(dx, dy) ?? 'horizontal');
  }

  function followFinger(event: GestureResponderEvent, axis: Axis) {
    const { dx, dy } = movement(event);
    const distance = axis === 'horizontal' ? dx : dy;
    const start = touch.current.position;
    const target = swipeTarget(start, axis, distance);
    offset.setValue(target ? slideDistance(distance, tileSize) : 0);
    // Only render again when the neighbour changes. The offset moves the tiles by itself.
    if (!drag || !isSame(drag.target, target)) setDrag({ start, axis, target });
  }

  function endSwipe(event: GestureResponderEvent) {
    if (!drag) {
      slideBack(); // The finger was lifted before the slide was even drawn.
      return;
    }
    const { start, axis, target } = drag;
    const { dx, dy } = movement(event);
    const distance = axis === 'horizontal' ? dx : dy;
    if (target && isFarEnough(distance, tileSize) && isValidSwap(board, start, target)) {
      slideTo(Math.sign(distance) * tileSize, FINISH_MS, () => onSwap(start, target));
    } else {
      slideBack();
    }
  }

  function slideBack() {
    slideTo(0, SLIDE_BACK_MS);
  }

  function slideTo(toValue: number, duration: number, onDone?: () => void) {
    sliding.current = true;
    Animated.timing(offset, { toValue, duration, useNativeDriver: false }).start(({ finished }) => {
      sliding.current = false;
      if (!finished) return;
      setDrag(null);
      onDone?.();
    });
  }

  function slideStyle(position: Position) {
    if (!drag) return null;
    const isStart = isSame(position, drag.start);
    if (!isStart && !(drag.target && isSame(position, drag.target))) return null;
    // The neighbour moves the opposite way.
    const distance = isStart ? offset : Animated.multiply(offset, -1);
    return {
      zIndex: isStart ? 1 : 0,
      transform: [
        drag.axis === 'horizontal' ? { translateX: distance } : { translateY: distance },
      ],
    };
  }

  function shakeStyle({ row, col }: Position) {
    const isStruck = strikes.some((s) => s.index === (s.direction === 'row' ? row : col));
    if (!isStruck) return null;
    const translateX = shake.interpolate({
      inputRange: [0, 0.2, 0.4, 0.6, 0.8, 1],
      outputRange: [0, -SHAKE_DISTANCE, SHAKE_DISTANCE, -SHAKE_DISTANCE, SHAKE_DISTANCE, 0],
    });
    return { transform: [{ translateX }] };
  }

  return (
    <View
      style={styles.board}
      onMoveShouldSetResponder={isSwipe}
      onResponderGrant={startSwipe}
      onResponderMove={(event) => drag && followFinger(event, drag.axis)}
      onResponderRelease={endSwipe}
      onResponderTerminationRequest={() => false}
      onResponderTerminate={slideBack}
    >
      {board.map((tiles, row) => (
        // The row with the dragged tile goes on top, so the tile is drawn above its neighbour.
        <View key={row} style={[styles.row, drag?.start.row === row && styles.topRow]}>
          {tiles.map((tile, col) => (
            <Animated.View
              key={col}
              style={slideStyle({ row, col }) ?? shakeStyle({ row, col })}
              onStartShouldSetResponderCapture={(event) => {
                rememberTouch({ row, col }, event);
                return false; // Only take a note. The tile still gets the tap.
              }}
            >
              <Tile
                tile={tile}
                size={tileSize}
                selected={selected?.row === row && selected.col === col}
                onPress={() => handlePress({ row, col })}
              />
            </Animated.View>
          ))}
        </View>
      ))}
      <Lightning strikes={strikes} tileSize={tileSize} padding={BOARD_PADDING} />
    </View>
  );
}

const styles = StyleSheet.create({
  board: {
    padding: BOARD_PADDING,
    borderRadius: 16,
    backgroundColor: COLORS.board,
  },
  row: {
    flexDirection: 'row',
  },
  topRow: {
    zIndex: 1,
  },
});
