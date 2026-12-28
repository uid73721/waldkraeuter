import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { useGameSounds } from './src/audio/useGameSounds';
import { Board } from './src/components/Board';
import { Button } from './src/components/Button';
import { ChainStep, createBoard, playSwap, Position } from './src/game/board';
import { cascadeRate, matchSound } from './src/game/matchSound';

const CHAIN_PAUSE_MS = 700;

export default function App() {
  const [board, setBoard] = useState(() => createBoard());
  const [score, setScore] = useState(0);
  const [moves, setMoves] = useState(0);
  const [chainLevel, setChainLevel] = useState(1);
  const [stepsLeft, setStepsLeft] = useState<ChainStep[]>([]);
  const [gameNumber, setGameNumber] = useState(1);
  const { muted, toggleMuted, play } = useGameSounds();

  // Show the rest of a chain one level at a time. React runs the cleanup (clearTimeout)
  // when stepsLeft changes, so starting a new game also stops the chain.
  useEffect(() => {
    if (stepsLeft.length === 0) return;
    const timer = setTimeout(() => showNextStep(stepsLeft), CHAIN_PAUSE_MS);
    return () => clearTimeout(timer);
  }, [stepsLeft]);

  function showNextStep([step, ...rest]: ChainStep[]) {
    setBoard(step.board);
    setScore((current) => current + step.points);
    setChainLevel(step.level);
    setStepsLeft(rest);
    const sound = matchSound(step.level, step.tilesCleared, step.colorBomb);
    play(sound, sound === 'cascade' ? cascadeRate(step.level) : 1);
  }

  function handleSwap(a: Position, b: Position) {
    const steps = playSwap(board, a, b);
    if (!steps) return; // No match: the board stays as it was and no move is used.
    setMoves(moves + 1);
    showNextStep(steps);
  }

  function startNewGame() {
    setBoard(createBoard());
    setScore(0);
    setMoves(0);
    setChainLevel(1);
    setStepsLeft([]);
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
        {/* Always shown, even when empty, so the board does not jump. */}
        <Text style={styles.chain}>{chainLevel > 1 ? `Chain x${chainLevel}` : ' '}</Text>
        {/* A new key makes React start a fresh Board, which clears the selected tile. */}
        <Board
          key={gameNumber}
          board={board}
          disabled={stepsLeft.length > 0}
          onSelect={() => play('tap')}
          onSwap={handleSwap}
        />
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
  chain: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#b3541e',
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
