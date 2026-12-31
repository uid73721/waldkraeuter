import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { useGameSounds } from './src/audio/useGameSounds';
import { Board } from './src/components/Board';
import { BonusMeter } from './src/components/BonusMeter';
import { BonusRound } from './src/components/BonusRound';
import { Button } from './src/components/Button';
import { ChainNumber, useChainEffect } from './src/components/ChainEffect';
import { FadeIn } from './src/components/FadeIn';
import { GameOver } from './src/components/GameOver';
import { StatBox } from './src/components/StatBox';
import { ChainStep, createBoard, hasValidMove, playSwap, Position } from './src/game/board';
import { emptyMeter, isMeterFull, placeBoosters, Prize, totalPoints } from './src/game/bonus';
import type { Strike } from './src/game/boosters';
import { dropRate, matchSound } from './src/game/matchSound';
import { useBestScore } from './src/storage/useBestScore';
import { COLORS, TITLE } from './src/theme';

const CHAIN_PAUSE_MS = 700;
const STRIKE_MS = 350;
const FLOCK_RATE = 1.3;
const SCREEN_PAUSE_MS = 1000;

export default function App() {
  const [board, setBoard] = useState(() => createBoard());
  const [score, setScore] = useState(0);
  const [moves, setMoves] = useState(0);
  const [chainLevel, setChainLevel] = useState(1);
  const [stepsLeft, setStepsLeft] = useState<ChainStep[]>([]);
  const [strikes, setStrikes] = useState<Strike[]>([]); // Lines with lightning right now.
  const [meter, setMeter] = useState(0);
  const [screen, setScreen] = useState<'game' | 'bonus' | 'gameOver'>('game');
  const [nextScreen, setNextScreen] = useState<'bonus' | 'gameOver' | null>(null); // Opens soon.
  const [gameNumber, setGameNumber] = useState(1);
  const { muted, toggleMuted, play } = useGameSounds();
  const { best, isNewBest, startBestScore } = useBestScore(score);
  const { shakeStyle, numberStyle } = useChainEffect(chainLevel);

  // Show the rest of a chain one level at a time. React runs the cleanup (clearTimeout)
  // when stepsLeft changes, so starting a new game also stops the chain and the lightning.
  useEffect(() => {
    if (stepsLeft.length === 0) return;
    const pause = strikes.length > 0 ? STRIKE_MS : CHAIN_PAUSE_MS;
    const timer = setTimeout(() => showNextStep(stepsLeft), pause);
    return () => clearTimeout(timer);
  }, [stepsLeft, strikes]);

  // Leave a moment to see the board before another screen opens.
  useEffect(() => {
    if (!nextScreen) return;
    const timer = setTimeout(() => {
      setNextScreen(null);
      setScreen(nextScreen);
      if (nextScreen === 'bonus') {
        setMeter(emptyMeter);
        play('owl');
      } else {
        play('rustle', 0.5); // Half speed sounds lower and slower, like wind dying down.
      }
    }, SCREEN_PAUSE_MS);
    return () => clearTimeout(timer);
  }, [nextScreen]);

  function showNextStep(steps: ChainStep[]) {
    const [step, ...rest] = steps;
    // Lightning first: show the tiles once more, and clear them after STRIKE_MS.
    if (step.strikes.length > 0 && strikes.length === 0) {
      setBoard(step.before);
      setStepsLeft(steps);
      setStrikes(step.strikes);
      return;
    }
    setStrikes([]);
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
    const sound = matchSound(step.level, step.tilesCleared, step.colorBomb, step.matches);
    if (sound === 'drop') play(sound, dropRate(step.level));
    else play(sound, sound === 'flock' ? FLOCK_RATE : 1);
  }

  function handleSwap(a: Position, b: Position) {
    const steps = playSwap(board, a, b);
    if (!steps) return; // No match: the board stays as it was and no move is used.
    setMoves(moves + 1);
    setChainLevel(1);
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
    startBestScore();
    setBoard(createBoard());
    setScore(0);
    setMoves(0);
    setChainLevel(1);
    setStepsLeft([]);
    setStrikes([]);
    setMeter(0);
    setScreen('game');
    setNextScreen(null);
    setGameNumber(gameNumber + 1);
  }

  const hasChain = chainLevel > 1;

  const muteButton = (
    <Button
      label={muted ? '🔇' : '🔊'}
      accessibilityLabel={muted ? 'Turn sound on' : 'Turn sound off'}
      variant="secondary"
      onPress={toggleMuted}
    />
  );

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.screen}>
        {/* A new key makes each screen fade in. */}
        <FadeIn key={screen}>
          {screen === 'bonus' && (
            <BonusRound play={play} muteButton={muteButton} onFinish={finishBonus} />
          )}
          {screen === 'gameOver' && (
            <GameOver
              score={score}
              best={best}
              isNewBest={isNewBest}
              moves={moves}
              muteButton={muteButton}
              onNewGame={startNewGame}
            />
          )}
          {screen === 'game' && (
            <Animated.View style={[styles.game, shakeStyle]}>
              {/* Buttons are up here, away from the thumb that swipes the tiles. */}
              <View style={styles.header}>
                <Button label="New game" variant="secondary" onPress={startNewGame} />
                <Text
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  maxFontSizeMultiplier={1.2}
                  style={styles.title}
                >
                  Waldkräuter
                </Text>
                {muteButton}
              </View>
              <View style={styles.stats}>
                <StatBox label="Score" value={`${score}`} />
                <StatBox label="Best" value={`${best}`} />
                <StatBox label="Moves" value={`${moves}`} />
                {/* Always shown, even without a chain, so the board does not jump. */}
                <StatBox
                  label="Chain"
                  value={hasChain ? `x${chainLevel}` : '–'}
                  spokenValue={hasChain ? `x${chainLevel}` : 'none'}
                  highlighted={hasChain}
                />
              </View>
              <BonusMeter meter={meter} />
              {/* A new key makes React start a fresh Board, which clears the selected tile. */}
              <View>
                <Board
                  key={gameNumber}
                  board={board}
                  strikes={strikes}
                  disabled={stepsLeft.length > 0 || nextScreen !== null}
                  onSelect={() => play('tap')}
                  onSwap={handleSwap}
                />
                <ChainNumber level={chainLevel} style={numberStyle} />
              </View>
            </Animated.View>
          )}
        </FadeIn>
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
    backgroundColor: COLORS.page,
  },
  game: {
    alignSelf: 'stretch',
    alignItems: 'center',
    gap: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '92%',
    maxWidth: 520,
    gap: 8,
  },
  title: {
    ...TITLE,
    flex: 1,
    textAlign: 'center',
    fontSize: 20,
  },
  stats: {
    flexDirection: 'row',
    width: '92%',
    maxWidth: 520,
    gap: 8,
  },
});
