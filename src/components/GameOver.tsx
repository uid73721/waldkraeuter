import { StyleSheet, Text, View } from 'react-native';

import { Button } from './Button';

type Props = {
  score: number;
  moves: number;
  muteButton: React.ReactNode;
  onNewGame: () => void;
};

export function GameOver({ score, moves, muteButton, onNewGame }: Props) {
  return (
    <>
      <Text style={styles.title}>Game over</Text>
      <Text style={styles.text}>No more moves in the forest.</Text>
      <View style={styles.result}>
        <Text style={styles.text}>Final score</Text>
        <Text style={styles.score}>{score}</Text>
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
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#2f4a2b',
  },
  text: {
    fontSize: 20,
    color: '#2f4a2b',
  },
  result: {
    alignItems: 'center',
    gap: 4,
    paddingVertical: 24,
    paddingHorizontal: 48,
    borderRadius: 12,
    backgroundColor: '#dfe8d5',
  },
  score: {
    fontSize: 56,
    fontWeight: 'bold',
    color: '#b3541e',
  },
  buttons: {
    flexDirection: 'row',
    gap: 16,
  },
});
