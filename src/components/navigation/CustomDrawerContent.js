import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Divider } from 'react-native-paper';
import { useApp } from '../../context/AppContext';
import { theme } from '../../constants/theme';
import { styles } from '../../styles/styles';

export const CustomDrawerContent = ({ navigation }) => {
  const { user, logout } = useApp();
  
  const handleLogout = async () => {
    const success = await logout();
    if (success) {
      navigation.reset({
        index: 0,
        routes: [{ name: 'Login' }],
      });
    }
  };
  
  return (
    <View style={styles.drawerContainer}>
      <LinearGradient
        colors={['#0077B6', '#00B4D8']}
        style={styles.drawerHeader}
      >
        <View style={styles.drawerUserInfo}>
          <View style={[
            styles.drawerAvatar,
            {
              backgroundColor: '#FFFFFF',
              borderRadius: 30,
              padding: 4,
              borderWidth: 3,
              borderColor: 'rgba(255, 255, 255, 0.5)',
              elevation: 4,
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.3,
              shadowRadius: 6
            }
          ]}>
            <Image
              source={require('../../../assets/logo.jpeg')}
              style={{
                width: 52,
                height: 52,
                borderRadius: 26,
                resizeMode: 'cover'
              }}
              onError={(error) => {
                console.warn('Erro ao carregar logo no drawer:', error);
              }}
              defaultSource={require('../../../assets/icon.png')}
            />
          </View>
          <View style={styles.drawerUserTexts}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text style={styles.drawerUserName}>{user?.name || 'Usuário'}</Text>
              {user?.role === 'admin' && (
                <View style={{
                  backgroundColor: '#FFD700',
                  borderRadius: 8,
                  paddingHorizontal: 6,
                  paddingVertical: 2,
                  marginLeft: 8
                }}>
                  <Text style={{
                    fontSize: 10,
                    fontWeight: '700',
                    color: '#B45309'
                  }}>
                    ADMIN
                  </Text>
                </View>
              )}
            </View>
            <Text style={styles.drawerUserRole}>
              {user?.role === 'admin' ? 'Administrador' : 
               user?.role === 'manager' ? 'Gerente' : 'Controle de Estoque'}
            </Text>
          </View>
        </View>
      </LinearGradient>
      
      <ScrollView style={styles.drawerMenu}>
        <TouchableOpacity 
          style={styles.drawerMenuItem}
          onPress={() => navigation.navigate('Dashboard')}
        >
          <Ionicons name="grid" size={24} color={theme.colors.primary} />
          <Text style={styles.drawerMenuItemText}>Dashboard</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.drawerMenuItem}
          onPress={() => navigation.navigate('Inventory')}
        >
          <Ionicons name="list" size={24} color={theme.colors.primary} />
          <Text style={styles.drawerMenuItemText}>Estoque</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.drawerMenuItem}
          onPress={() => navigation.navigate('InventoryMovement')}
        >
          <Ionicons name="swap-horizontal" size={24} color={theme.colors.primary} />
          <Text style={styles.drawerMenuItemText}>Movimentações</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.drawerMenuItem}
          onPress={() => navigation.navigate('Reports')}
        >
          <Ionicons name="bar-chart" size={24} color={theme.colors.primary} />
          <Text style={styles.drawerMenuItemText}>Relatórios</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.drawerMenuItem}
          onPress={() => navigation.navigate('AIAnalysis')}
        >
          <Ionicons name="hardware-chip" size={24} color={theme.colors.primary} />
          <Text style={styles.drawerMenuItemText}>Análise Inteligente</Text>
        </TouchableOpacity>
        
        {/* <TouchableOpacity 
          style={styles.drawerMenuItem}
          onPress={() => navigation.navigate('Test')}
        >
          <Ionicons name="flask" size={24} color={theme.colors.primary} />
          <Text style={styles.drawerMenuItemText}>🧪 TESTE</Text>
        </TouchableOpacity> */}
        
        <Divider style={styles.drawerDivider} />
        
        {/* <TouchableOpacity 
          style={styles.drawerMenuItem}
          onPress={() => navigation.navigate('Sales')}
        >
          <Ionicons name="cash" size={24} color={theme.colors.primary} />
          <Text style={styles.drawerMenuItemText}>Vendas</Text>
        </TouchableOpacity> */}
        
        <TouchableOpacity 
          style={styles.drawerMenuItem}
          onPress={() => navigation.navigate('Suppliers')}
        >
          <Ionicons name="business" size={24} color={theme.colors.primary} />
          <Text style={styles.drawerMenuItemText}>Fornecedores</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.drawerMenuItem}
          onPress={() => navigation.navigate('MenuPlanning')}
        >
          <Ionicons name="restaurant" size={24} color={theme.colors.primary} />
          <Text style={styles.drawerMenuItemText}>Cardápio</Text>
        </TouchableOpacity>
        
         
        {/* <TouchableOpacity 
          style={styles.drawerMenuItem}
          onPress={() => navigation.navigate('CostAnalysis')}
        >
          <Ionicons name="analytics" size={24} color={theme.colors.primary} />
          <Text style={styles.drawerMenuItemText}>Análise de Custos</Text>
        </TouchableOpacity>
        
        <Divider style={styles.drawerDivider} /> */}
        
        <TouchableOpacity 
          style={styles.drawerMenuItem}
          onPress={() => navigation.navigate('BackupExport')}
        >
          <Ionicons name="cloud-download" size={24} color={theme.colors.primary} />
          <Text style={styles.drawerMenuItemText}>Backup & Exportação</Text>
        </TouchableOpacity>
        
        {/* {user?.role === 'admin' && (
          <TouchableOpacity 
            style={styles.drawerMenuItem}
            onPress={() => navigation.navigate('UserManagement')}
          >
            <Ionicons name="people" size={24} color={theme.colors.primary} />
            <Text style={styles.drawerMenuItemText}>Usuários</Text>
          </TouchableOpacity>
        )} */}
        
        <Divider style={styles.drawerDivider} />
        
        <TouchableOpacity 
          style={styles.drawerMenuItem}
          onPress={() => navigation.navigate('Notifications')}
        >
          <Ionicons name="notifications" size={24} color={theme.colors.primary} />
          <Text style={styles.drawerMenuItemText}>Notificações</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.drawerMenuItem}
          onPress={() => navigation.navigate('Settings')}
        >
          <Ionicons name="settings" size={24} color={theme.colors.primary} />
          <Text style={styles.drawerMenuItemText}>Configurações</Text>
        </TouchableOpacity>
      </ScrollView>
      
      <View style={styles.drawerFooter}>
        <TouchableOpacity 
          style={styles.drawerLogoutButton}
          onPress={handleLogout}
        >
          <Ionicons name="log-out" size={24} color={theme.colors.error} />
          <Text style={styles.drawerLogoutText}>Sair</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};