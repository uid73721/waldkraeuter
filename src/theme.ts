import { Platform, TextStyle } from 'react-native';

export const COLORS = {
  page: '#f4f1e6',
  green: '#2f4a2b', // Text, borders and main buttons.
  greenPressed: '#1f331c',
  greenFaded: '#4f6349', // Text on a disabled button.
  box: '#dfe8d5',
  board: '#a9bf98',
  plate: '#fffdf5',
  plateSelected: '#ffe9a8',
  rust: '#8a3d12', // Chains, the wheel pointer and the final score.
  meter: '#f2c14e',
  gold: '#e3a812',
  lightning: '#ffdb5c',
  white: '#fff',
};

// One color for each prize on the bonus wheel.
export const WHEEL_COLORS = {
  points50: '#b5dc7e', // Leaf green
  points100: '#c3b3f2', // Berry purple
  points150: '#ffab6b', // Maple orange
  line: '#ffb8c4', // Mushroom pink
  bomb: '#ffdb5c', // Sun yellow
};

// The iPhone's built-in rounded font. Other devices use their normal font.
export const FONT = Platform.select({ ios: 'ui-rounded' });

export const TITLE: TextStyle = {
  fontFamily: FONT,
  fontSize: 32,
  fontWeight: 'bold',
  color: COLORS.green,
};
