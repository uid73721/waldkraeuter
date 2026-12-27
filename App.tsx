import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { useGameSounds } from './src/audio/useGameSounds';
import { Board } from './src/components/Board';
import { Button } from './src/components/Button';
import { createBoard, playSwap, Position } from './src/game/board';
import { matchSound } from './src/game/matchSound';

export default function App() {
  const [board, setBoard] = useState(() => createBoard());
  const [score, setScore] = useState(0);
  const [moves, setMoves] = useState(0);
  const [gameNumber, setGameNumber] = useState(1);
  const { muted, toggleMuted, play } = useGameSounds();

  function handleSwap(a: Position, b: Position) {
    const result = playSwap(board, a, b);
    if (!result) return; // No match: the board stays as it was and no move is used.
    setBoard(result.board);
    setScore(score + result.points);
    setMoves(moves + 1);
    play(matchSound(result.tilesCleared));
  }

  function startNewGame() {
    setBoard(createBoard());
    setScore(0);
    setMoves(0);
    setGameNumber(gameNumber + 1);
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.screen}>
        <Text style={styles.title}>Waldkräuter</Text>
        <View style={styles.stats}>
          <Text style={styles.stat}>Score: {score}</Text>
          <Text style={styles.stat}>Moves: {moves}</Text>
        </View>
        {/* A new key makes React start a fresh Board, which clears the selected tile. */}
        <Board key={gameNumber} board={board} onSelect={() => play('tap')} onSwap={handleSwap} />
        <View style={styles.buttons}>
          <Button label="New game" onPress={startNewGame} />
          <Button
            label={muted ? '🔇' : '🔊'}
            accessibilityLabel={muted ? 'Turn sound on' : 'Turn sound off'}
            onPress={toggleMuted}
          />
        </View>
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
  buttons: {
    flexDirection: 'row',
    gap: 16,
  },
  stat: {
    fontSize: 20,
    color: '#2f4a2b',
  },
});
