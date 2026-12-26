import React from 'react';
import { Appbar, Badge } from 'react-native-paper';
import { useApp } from '../../context/AppContext';
import { styles } from '../../styles/styles';

export const AppHeader = ({ navigation, title, subtitle, showBack = false, showMenu = true }) => {
  const { notifications } = useApp();
  const unreadCount = notifications.filter(n => !n.read).length;
  
  return (
    <Appbar.Header style={styles.appHeader}>
      {showBack ? (
        <Appbar.BackAction onPress={() => navigation.goBack()} />
      ) : showMenu ? (
        <Appbar.Action icon="menu" onPress={() => navigation.openDrawer()} />
      ) : null}
      
      <Appbar.Content 
        title={title} 
        subtitle={subtitle}
        titleStyle={styles.appHeaderTitle} 
      />
      
      <Appbar.Action 
        icon="bell" 
        onPress={() => navigation.navigate('Notifications')} 
        style={styles.notificationIcon}
      />
      {unreadCount > 0 && (
        <Badge style={styles.notificationBadge}>{unreadCount}</Badge>
      )}
    </Appbar.Header>
  );
};