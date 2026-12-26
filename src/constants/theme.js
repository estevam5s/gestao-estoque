import { DefaultTheme } from 'react-native-paper';

export const theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: '#0077B6',
    accent: '#00B4D8',
    background: '#F0F7F9',
    surface: '#FFFFFF',
    text: '#333333',
    error: '#CF6679',
    notification: '#F72585',
    placeholder: '#888888',
    backdrop: 'rgba(0, 0, 0, 0.5)',
    onSurface: '#333333',
    disabled: '#CCCCCC',
    success: '#2dc653',
    warning: '#ffaa00',
  },
  roundness: 8,
  animation: {
    scale: 1.0,
  },
};
