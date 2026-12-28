import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { useGameSounds } from './src/audio/useGameSounds';
import { Board } from './src/components/Board';
import { BonusMeter } from './src/components/BonusMeter';
import { BonusRound } from './src/components/BonusRound';
import { Button } from './src/components/Button';
import { GameOver } from './src/components/GameOver';
import { ChainStep, createBoard, hasValidMove, playSwap, Position } from './src/game/board';
import { emptyMeter, isMeterFull, placeBoosters, Prize, totalPoints } from './src/game/bonus';
import { cascadeRate, matchSound } from './src/game/matchSound';

const CHAIN_PAUSE_MS = 700;
const SCREEN_PAUSE_MS = 1000;

export default function App() {
  const [board, setBoard] = useState(() => createBoard());
  const [score, setScore] = useState(0);
  const [moves, setMoves] = useState(0);
  const [chainLevel, setChainLevel] = useState(1);
  const [stepsLeft, setStepsLeft] = useState<ChainStep[]>([]);
  const [meter, setMeter] = useState(0);
  const [screen, setScreen] = useState<'game' | 'bonus' | 'gameOver'>('game');
  const [nextScreen, setNextScreen] = useState<'bonus' | 'gameOver' | null>(null); // Opens soon.
  const [gameNumber, setGameNumber] = useState(1);
  const { muted, toggleMuted, play } = useGameSounds();

  // Show the rest of a chain one level at a time. React runs the cleanup (clearTimeout)
  // when stepsLeft changes, so starting a new game also stops the chain.
  useEffect(() => {
    if (stepsLeft.length === 0) return;
    const timer = setTimeout(() => showNextStep(stepsLeft), CHAIN_PAUSE_MS);
    return () => clearTimeout(timer);
  }, [stepsLeft]);

  // Leave a moment to see the board before another screen opens.
  useEffect(() => {
    if (!nextScreen) return;
    const timer = setTimeout(() => {
      setNextScreen(null);
      setScreen(nextScreen);
      if (nextScreen === 'bonus') {
        setMeter(emptyMeter);
        play('fanfare');
      } else {
        play('rustle', 0.5); // Half speed sounds lower and slower, like wind dying down.
      }
    }, SCREEN_PAUSE_MS);
    return () => clearTimeout(timer);
  }, [nextScreen]);

  function showNextStep([step, ...rest]: ChainStep[]) {
    setBoard(step.board);
    setScore((current) => current + step.points);
    setChainLevel(step.level);
    setStepsLeft(rest);
    const newMeter = meter + step.tilesCleared;
    setMeter(newMeter);
    // Only check after the last level, when the board has come to rest.
    // The bonus round goes first: a booster won there may save the game.
    if (rest.length === 0) {
      if (isMeterFull(newMeter)) setNextScreen('bonus');
      else if (!hasValidMove(step.board)) setNextScreen('gameOver');
    }
    const sound = matchSound(step.level, step.tilesCleared, step.colorBomb);
    play(sound, sound === 'cascade' ? cascadeRate(step.level) : 1);
  }

  function handleSwap(a: Position, b: Position) {
    const steps = playSwap(board, a, b);
    if (!steps) return; // No match: the board stays as it was and no move is used.
    setMoves(moves + 1);
    showNextStep(steps);
  }

  function finishBonus(prizes: Prize[]) {
    setScore(score + totalPoints(prizes));
    const newBoard = placeBoosters(board, prizes);
    setBoard(newBoard);
    setScreen('game');
    if (!hasValidMove(newBoard)) setNextScreen('gameOver');
  }

  function startNewGame() {
    setBoard(createBoard());
    setScore(0);
    setMoves(0);
    setChainLevel(1);
    setStepsLeft([]);
    setMeter(0);
    setScreen('game');
    setNextScreen(null);
    setGameNumber(gameNumber + 1);
  }

  const muteButton = (
    <Button
      label={muted ? '🔇' : '🔊'}
      accessibilityLabel={muted ? 'Turn sound on' : 'Turn sound off'}
      onPress={toggleMuted}
    />
  );

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.screen}>
        {screen === 'bonus' && (
          <BonusRound play={play} muteButton={muteButton} onFinish={finishBonus} />
        )}
        {screen === 'gameOver' && (
          <GameOver score={score} moves={moves} muteButton={muteButton} onNewGame={startNewGame} />
        )}
        {screen === 'game' && (
          <>
            <Text style={styles.title}>Waldkräuter</Text>
            <View style={styles.stats}>
              <Text style={styles.stat}>Score: {score}</Text>
              <Text style={styles.stat}>Moves: {moves}</Text>
            </View>
            <BonusMeter meter={meter} />
            {/* Always shown, even when empty, so the board does not jump. */}
            <Text style={styles.chain}>{chainLevel > 1 ? `Chain x${chainLevel}` : ' '}</Text>
            {/* A new key makes React start a fresh Board, which clears the selected tile. */}
            <Board
              key={gameNumber}
              board={board}
              disabled={stepsLeft.length > 0 || nextScreen !== null}
              onSelect={() => play('tap')}
              onSwap={handleSwap}
            />
            <View style={styles.buttons}>
              <Button label="New game" onPress={startNewGame} />
              {muteButton}
            </View>
          </>
        )}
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
