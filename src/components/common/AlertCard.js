import React from 'react';
import { TouchableOpacity, Text, View } from 'react-native';
import { Card } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { styles } from '../../styles/styles';

export const AlertCard = ({ title, message, type = 'warning', onPress }) => {
  const colors = {
    warning: '#FFCC80',
    error: '#EF9A9A',
    success: '#A5D6A7',
    info: '#81D4FA',
  };
  
  const icons = {
    warning: 'warning',
    error: 'close-circle',
    success: 'checkmark-circle',
    info: 'information-circle',
  };
  
  return (
    <TouchableOpacity onPress={onPress}>
      <Card style={[styles.alertCard, { backgroundColor: colors[type] }]}>
        <Card.Content style={styles.alertCardContent}>
          <Ionicons name={icons[type]} size={24} color="#333" style={styles.alertIcon} />
          <View style={styles.alertTextContainer}>
            <Text style={styles.alertTitle}>{title}</Text>
            <Text style={styles.alertMessage}>{message}</Text>
          </View>
        </Card.Content>
      </Card>
    </TouchableOpacity>
  );
};