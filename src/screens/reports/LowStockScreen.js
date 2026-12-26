import React from 'react';
import { View, FlatList, Text } from 'react-native';
import { AppHeader } from '../../components/common/AppHeader';
import { InventoryItem } from '../../components/inventory/InventoryItem';
import { useApp } from '../../context/AppContext';
import { styles } from '../../styles/styles';

export const LowStockScreen = ({ navigation }) => {
  const { inventory } = useApp();
  
  const lowStockItems = inventory.filter(item => item.quantity <= item.minQuantity);
  
  const handleItemPress = (item) => {
    navigation.navigate('ProductDetails', { productId: item.id });
  };
  
  return (
    <View style={styles.screenContainer}>
      <AppHeader navigation={navigation} title="Estoque Baixo" showBack />
      
      <View style={styles.lowStockContent}>
        {lowStockItems.length === 0 ? (
          <View style={styles.emptyLowStock}>
            <Text style={styles.emptyLowStockText}>
              Todos os produtos estão com estoque adequado! 🎉
            </Text>
          </View>
        ) : (
          <FlatList
            data={lowStockItems}
            keyExtractor={item => item.id}
            renderItem={({ item }) => (
              <InventoryItem item={item} onPress={handleItemPress} />
            )}
            contentContainerStyle={styles.lowStockList}
          />
        )}
      </View>
    </View>
  );
};