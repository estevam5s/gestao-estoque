import React from 'react';
import { View, Text } from 'react-native';
import { AppHeader } from '../../components/common/AppHeader';
import { styles } from '../../styles/styles';

export const TestScreen = ({ navigation }) => {
  return (
    <View style={styles.container}>
      <AppHeader title="Teste" showBackButton navigation={navigation} />
      <View style={styles.content}>
        <Text style={{ fontSize: 18, textAlign: 'center', marginTop: 50 }}>
          🎉 Nova tela funcionando!
        </Text>
        <Text style={{ fontSize: 14, textAlign: 'center', marginTop: 20 }}>
          Se você consegue ver esta tela, significa que os novos botões do hamburger menu estão funcionando corretamente.
        </Text>
      </View>
    </View>
  );
};