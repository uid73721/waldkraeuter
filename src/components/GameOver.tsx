import { StyleSheet, Text, View } from 'react-native';

import { COLORS, FONT, TITLE } from '../theme';
import { Button } from './Button';

type Props = {
  score: number;
  best: number;
  isNewBest: boolean;
  moves: number;
  muteButton: React.ReactNode;
  onNewGame: () => void;
};

export function GameOver({ score, best, isNewBest, moves, muteButton, onNewGame }: Props) {
  return (
    <>
      <Text style={TITLE}>Game over</Text>
      <Text style={styles.text}>No more moves in the forest.</Text>
      <View style={styles.result}>
        <Text style={styles.text}>Final score</Text>
        <Text style={styles.score}>{score}</Text>
        <Text style={styles.text}>{isNewBest ? 'New best score!' : `Best: ${best}`}</Text>
        <Text style={styles.text}>Moves: {moves}</Text>
      </View>
      <View style={styles.buttons}>
        <Button label="New game" onPress={onNewGame} />
        {muteButton}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  text: {
    fontFamily: FONT,
    fontSize: 20,
    color: COLORS.green,
  },
  result: {
    alignItems: 'center',
    gap: 4,
    paddingVertical: 24,
    paddingHorizontal: 48,
    borderRadius: 12,
    backgroundColor: COLORS.box,
  },
  score: {
    fontFamily: FONT,
    fontSize: 56,
    fontWeight: 'bold',
    color: COLORS.rust,
  },
  buttons: {
    flexDirection: 'row',
    gap: 16,
  },
});
