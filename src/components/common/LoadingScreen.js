import React from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { theme } from '../../constants/theme';
import { styles } from '../../styles/styles';

export const LoadingScreen = () => (
  <View style={styles.loadingContainer}>
    <ActivityIndicator size="large" color={theme.colors.primary} />
    <Text style={styles.loadingText}>Carregando...</Text>
  </View>
);
