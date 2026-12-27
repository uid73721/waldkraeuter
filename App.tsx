import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { Board } from './src/components/Board';
import { createBoard, playSwap, Position } from './src/game/board';

export default function App() {
  const [board, setBoard] = useState(() => createBoard());
  const [score, setScore] = useState(0);
  const [moves, setMoves] = useState(0);

  function handleSwap(a: Position, b: Position) {
    const result = playSwap(board, a, b);
    if (!result) return; // No match: the board stays as it was and no move is used.
    setBoard(result.board);
    setScore(score + result.points);
    setMoves(moves + 1);
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.screen}>
        <Text style={styles.title}>Waldkräuter</Text>
        <View style={styles.stats}>
          <Text style={styles.stat}>Score: {score}</Text>
          <Text style={styles.stat}>Moves: {moves}</Text>
        </View>
        <Board board={board} onSwap={handleSwap} />
        <StatusBar style="dark" />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    backgroundColor: '#f4f1e6',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#2f4a2b',
  },
  stats: {
    flexDirection: 'row',
    gap: 32,
  },
  stat: {
    fontSize: 20,
    color: '#2f4a2b',
  },
});
