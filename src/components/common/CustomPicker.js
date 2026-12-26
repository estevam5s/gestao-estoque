import React, { useState } from 'react';
import { View, Text } from 'react-native';
import { Button, Menu } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { styles } from '../../styles/styles';

export const CustomPicker = ({ 
  label, 
  selectedValue, 
  onValueChange, 
  items = [], 
  placeholder = "Selecione uma opção",
  style,
  disabled = false 
}) => {
  const [visible, setVisible] = useState(false);

  const selectedItem = items.find(item => item.value === selectedValue);
  const displayText = selectedItem ? selectedItem.label : placeholder;

  const openMenu = () => setVisible(true);
  const closeMenu = () => setVisible(false);

  const handleSelect = (value) => {
    onValueChange(value);
    closeMenu();
  };

  return (
    <View style={[styles.customPickerContainer, style]}>
      {label && <Text style={styles.inputLabel}>{label}</Text>}
      <Menu
        visible={visible}
        onDismiss={closeMenu}
        anchor={
          <Button
            mode="outlined"
            onPress={openMenu}
            disabled={disabled}
            style={styles.pickerButton}
            contentStyle={styles.pickerButtonContent}
            labelStyle={[styles.pickerButtonLabel, !selectedValue && styles.pickerPlaceholder]}
          >
            <View style={styles.pickerButtonContainer}>
              <Text style={[styles.pickerButtonText, !selectedValue && styles.pickerPlaceholder]}>
                {displayText}
              </Text>
              <Ionicons 
                name="chevron-down" 
                size={20} 
                color="#666" 
              />
            </View>
          </Button>
        }
      >
        {items.map((item) => (
          <Menu.Item
            key={item.value}
            onPress={() => handleSelect(item.value)}
            title={item.label}
            titleStyle={selectedValue === item.value ? { color: '#2196F3', fontWeight: 'bold' } : {}}
          />
        ))}
      </Menu>
    </View>
  );
};