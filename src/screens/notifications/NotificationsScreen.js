import React from 'react';
import { View, FlatList, Text } from 'react-native';
import { Card, Badge, Button } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { AppHeader } from '../../components/common/AppHeader';
import { useApp } from '../../context/AppContext';
import { styles } from '../../styles/styles';

export const NotificationsScreen = ({ navigation }) => {
  const { notifications, markNotificationAsRead, markAllNotificationsAsRead, clearNotifications } = useApp();
  
  const getIcon = (type) => {
    switch (type) {
      case 'warning': return 'alert-circle';
      case 'error': return 'close-circle';
      case 'success': return 'check-circle';
      case 'info': return 'information';
      default: return 'bell';
    }
  };
  
  const getColor = (type) => {
    switch (type) {
      case 'warning': return '#FFAA00';
      case 'error': return '#CF6679';
      case 'success': return '#2DC653';
      case 'info': return '#0077B6';
      default: return '#666';
    }
  };
  
  const renderNotification = ({ item }) => (
    <Card 
      style={[
        styles.notificationCard,
        !item.read && styles.notificationCardUnread
      ]}
      onPress={() => markNotificationAsRead(item.id)}
    >
      <Card.Content style={styles.notificationContent}>
        <View style={styles.notificationHeader}>
          <MaterialCommunityIcons 
            name={getIcon(item.type)} 
            size={24} 
            color={getColor(item.type)}
            style={styles.notificationIcon}
          />
          <View style={styles.notificationTextContainer}>
            <Text style={styles.notificationTitle}>{item.title}</Text>
            <Text style={styles.notificationMessage}>{item.message}</Text>
            <Text style={styles.notificationDate}>
              {new Date(item.date).toLocaleString('pt-BR')}
            </Text>
          </View>
          {!item.read && (
            <Badge style={styles.unreadBadge} />
          )}
        </View>
      </Card.Content>
    </Card>
  );
  
  return (
    <View style={styles.screenContainer}>
      <AppHeader navigation={navigation} title="Notificações" showBack />
      
      <View style={styles.notificationsContent}>
        {notifications.length > 0 && (
          <View style={styles.notificationActions}>
            <Button 
              mode="outlined" 
              onPress={markAllNotificationsAsRead}
              style={styles.notificationActionButton}
            >
              Marcar todas como lidas
            </Button>
            <Button 
              mode="outlined" 
              onPress={clearNotifications}
              style={styles.notificationActionButton}
            >
              Limpar todas
            </Button>
          </View>
        )}
        
        {notifications.length === 0 ? (
          <View style={styles.emptyNotifications}>
            <MaterialCommunityIcons name="bell-outline" size={64} color="#CCC" />
            <Text style={styles.emptyNotificationsText}>
              Nenhuma notificação
            </Text>
          </View>
        ) : (
          <FlatList
            data={notifications.sort((a, b) => new Date(b.date) - new Date(a.date))}
            keyExtractor={item => item.id}
            renderItem={renderNotification}
            contentContainerStyle={styles.notificationsList}
          />
        )}
      </View>
    </View>
  );
};