import React from 'react';
import { TouchableOpacity, Text, View, Image } from 'react-native';
import { Card, Badge } from 'react-native-paper';
import { MaterialCommunityIcons, MaterialIcons } from '@expo/vector-icons';
import { styles } from '../../styles/styles';

export const InventoryItem = ({ item, onPress }) => {
  const isLow = item.quantity <= item.minQuantity;
  
  return (
    <TouchableOpacity onPress={() => onPress(item)}>
      <Card style={styles.inventoryCard}>
        <Card.Content style={styles.inventoryCardContent}>
          <View style={styles.inventoryImageContainer}>
            {item.image ? (
              <Image source={{ uri: item.image }} style={styles.inventoryImage} />
            ) : (
              <View style={styles.inventoryImagePlaceholder}>
                <MaterialCommunityIcons name="food-variant" size={24} color="#999" />
              </View>
            )}
          </View>
          <View style={styles.inventoryInfo}>
            <Text style={styles.inventoryName}>{item.name}</Text>
            <Text style={styles.inventoryCategory}>{item.category}</Text>
            <View style={styles.inventoryStockRow}>
              <Text style={[
                styles.inventoryQuantity, 
                isLow ? styles.inventoryQuantityLow : null
              ]}>
                {item.quantity} {item.unit}
              </Text>
              {isLow && (
                <Badge size={16} style={styles.inventoryBadge}>!</Badge>
              )}
            </View>
          </View>
          <View style={styles.inventoryPrice}>
            <Text style={styles.inventoryPriceValue}>R$ {item.price.toFixed(2)}</Text>
            <MaterialIcons name="chevron-right" size={24} color="#999" />
          </View>
        </Card.Content>
      </Card>
    </TouchableOpacity>
  );
};
