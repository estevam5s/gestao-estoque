import React, { useState, useEffect, useCallback } from 'react';
import { View, ScrollView, RefreshControl, Alert, TouchableOpacity } from 'react-native';
import { Card, Text, Button, ActivityIndicator, FAB, Chip, Searchbar, Avatar } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { AppHeader } from '../../components/common/AppHeader';
import { StatCard } from '../../components/common/StatCard';
import { useApp } from '../../context/AppContext';
import { theme } from '../../constants/theme';
import { styles } from '../../styles/styles';

export const UserManagementScreen = ({ navigation }) => {
  const { user } = useApp();
  
  // Função temporária para hasPermission até ser implementada
  const hasPermission = (permission) => true;
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    adminUsers: 0,
    onlineUsers: 0
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      // Dados mockados de usuários
      const mockUsers = [
        {
          id: '1',
          name: 'Administrador',
          email: 'admin@pedacinhodoceu.com',
          username: 'admin',
          role: 'admin',
          isActive: true,
          isOnline: true,
          lastLogin: '2024-09-05T10:30:00Z',
          createdAt: '2024-01-15T08:00:00Z',
          avatar: null
        },
        {
          id: '2',
          name: 'Maria Silva',
          email: 'maria@pedacinhodoceu.com',
          username: 'maria.silva',
          role: 'manager',
          isActive: true,
          isOnline: false,
          lastLogin: '2024-09-04T16:45:00Z',
          createdAt: '2024-02-01T09:15:00Z',
          avatar: null
        },
        {
          id: '3',
          name: 'João Santos',
          email: 'joao@pedacinhodoceu.com',
          username: 'joao.santos',
          role: 'stock_controller',
          isActive: true,
          isOnline: true,
          lastLogin: '2024-09-05T09:00:00Z',
          createdAt: '2024-03-10T14:20:00Z',
          avatar: null
        },
        {
          id: '4',
          name: 'Ana Costa',
          email: 'ana@pedacinhodoceu.com',
          username: 'ana.costa',
          role: 'stock_controller',
          isActive: false,
          isOnline: false,
          lastLogin: '2024-08-20T11:30:00Z',
          createdAt: '2024-04-05T10:10:00Z',
          avatar: null
        }
      ];

      setUsers(mockUsers);
      setFilteredUsers(mockUsers);

      // Calcular estatísticas
      const totalUsers = mockUsers.length;
      const activeUsers = mockUsers.filter(u => u.isActive).length;
      const adminUsers = mockUsers.filter(u => u.role === 'admin').length;
      const onlineUsers = mockUsers.filter(u => u.isOnline).length;

      setStats({
        totalUsers,
        activeUsers,
        adminUsers,
        onlineUsers
      });

    } catch (error) {
      console.error('Erro ao carregar usuários:', error);
      Alert.alert('Erro', 'Não foi possível carregar os usuários');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      if (user?.role !== 'admin') {
        Alert.alert(
          'Acesso Negado',
          'Apenas administradores podem acessar o gerenciamento de usuários.',
          [
            {
              text: 'OK',
              onPress: () => navigation.goBack()
            }
          ]
        );
        return;
      }
      loadData();
    }, [user])
  );

  const onRefresh = () => loadData(true);

  const handleSearch = (query) => {
    setSearchQuery(query);
    if (query === '') {
      setFilteredUsers(users);
    } else {
      const q = query.toLowerCase();
      const filtered = users.filter(user =>
        (user.name || '').toLowerCase().includes(q) ||
        (user.email || '').toLowerCase().includes(q) ||
        (user.username || '').toLowerCase().includes(q)
      );
      setFilteredUsers(filtered);
    }
  };

  const getRoleColor = (role) => {
    switch (role) {
      case 'admin':
        return '#F44336';
      case 'manager':
        return '#FF9800';
      case 'stock_controller':
        return '#4CAF50';
      default:
        return '#9E9E9E';
    }
  };

  const getRoleText = (role) => {
    switch (role) {
      case 'admin':
        return 'Administrador';
      case 'manager':
        return 'Gerente';
      case 'stock_controller':
        return 'Controlador';
      default:
        return 'Usuário';
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('pt-BR');
  };

  const handleToggleUserStatus = (userId, currentStatus) => {
    Alert.alert(
      'Alterar Status',
      `Deseja ${currentStatus ? 'desativar' : 'ativar'} este usuário?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Confirmar',
          onPress: () => {
            setUsers(prev => prev.map(u => 
              u.id === userId ? { ...u, isActive: !currentStatus } : u
            ));
            setFilteredUsers(prev => prev.map(u => 
              u.id === userId ? { ...u, isActive: !currentStatus } : u
            ));
            Alert.alert('Sucesso', `Usuário ${currentStatus ? 'desativado' : 'ativado'} com sucesso!`);
          }
        }
      ]
    );
  };

  const handleDeleteUser = (userId, userName) => {
    Alert.alert(
      'Excluir Usuário',
      `Tem certeza que deseja excluir o usuário "${userName}"? Esta ação não pode ser desfeita.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: () => {
            setUsers(prev => prev.filter(u => u.id !== userId));
            setFilteredUsers(prev => prev.filter(u => u.id !== userId));
            Alert.alert('Sucesso', 'Usuário excluído com sucesso!');
          }
        }
      ]
    );
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <AppHeader title="Gerenciamento de Usuários" showBackButton navigation={navigation} />
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <AppHeader title="Gerenciamento de Usuários" showBackButton navigation={navigation} />
      
      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Estatísticas */}
        <View style={styles.statsContainer}>
          <StatCard
            title="Total de Usuários"
            value={stats.totalUsers.toString()}
            icon="people"
            color="#2196F3"
          />
          <StatCard
            title="Usuários Ativos"
            value={stats.activeUsers.toString()}
            icon="checkmark-circle"
            color="#4CAF50"
          />
        </View>

        <View style={styles.statsContainer}>
          <StatCard
            title="Administradores"
            value={stats.adminUsers.toString()}
            icon="shield"
            color="#F44336"
          />
          <StatCard
            title="Online Agora"
            value={stats.onlineUsers.toString()}
            icon="radio-button-on"
            color="#FF9800"
          />
        </View>

        {/* Busca */}
        <Searchbar
          placeholder="Buscar usuários..."
          onChangeText={handleSearch}
          value={searchQuery}
          style={styles.searchBar}
        />

        {/* Lista de Usuários */}
        {filteredUsers.length === 0 ? (
          <Card style={styles.card}>
            <Card.Content style={styles.centered}>
              <Ionicons name="people-outline" size={48} color={theme.colors.disabled} />
              <Text style={styles.emptyText}>
                {searchQuery ? 'Nenhum usuário encontrado' : 'Nenhum usuário cadastrado'}
              </Text>
            </Card.Content>
          </Card>
        ) : (
          filteredUsers.map((userItem) => (
            <Card key={userItem.id} style={styles.card}>
              <TouchableOpacity
                onPress={() => navigation.navigate('UserDetails', { userId: userItem.id })}
              >
                <Card.Content>
                  <View style={styles.userHeader}>
                    <View style={styles.userAvatarContainer}>
                      <Avatar.Text
                        size={50}
                        label={userItem.name.charAt(0).toUpperCase()}
                        style={{ backgroundColor: theme.colors.primary }}
                      />
                      {userItem.isOnline && (
                        <View style={styles.onlineIndicator}>
                          <Ionicons name="radio-button-on" size={16} color="#4CAF50" />
                        </View>
                      )}
                    </View>
                    
                    <View style={styles.userInfo}>
                      <View style={styles.userNameRow}>
                        <Text style={styles.userName}>{userItem.name}</Text>
                        <Chip 
                          mode="outlined"
                          textStyle={{ color: getRoleColor(userItem.role) }}
                          style={{ marginLeft: 8 }}
                        >
                          {getRoleText(userItem.role)}
                        </Chip>
                      </View>
                      <Text style={styles.userEmail}>{userItem.email}</Text>
                      <Text style={styles.userUsername}>@{userItem.username}</Text>
                    </View>

                    <View style={styles.userStatus}>
                      <Chip 
                        mode="outlined"
                        textStyle={{ 
                          color: userItem.isActive ? '#4CAF50' : '#F44336' 
                        }}
                      >
                        {userItem.isActive ? 'Ativo' : 'Inativo'}
                      </Chip>
                    </View>
                  </View>

                  <View style={styles.userDetails}>
                    <View style={styles.userRow}>
                      <Ionicons name="time" size={16} color={theme.colors.disabled} />
                      <Text style={styles.userText}>
                        Último acesso: {formatDate(userItem.lastLogin)}
                      </Text>
                    </View>
                    
                    <View style={styles.userRow}>
                      <Ionicons name="calendar" size={16} color={theme.colors.disabled} />
                      <Text style={styles.userText}>
                        Criado em: {formatDate(userItem.createdAt)}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.userActions}>
                    <Button
                      mode="outlined"
                      icon="pencil"
                      compact
                      onPress={() => navigation.navigate('EditUser', { userId: userItem.id })}
                      style={{ marginRight: 8 }}
                    >
                      Editar
                    </Button>
                    
                    <Button
                      mode="outlined"
                      icon={userItem.isActive ? "pause" : "play"}
                      compact
                      onPress={() => handleToggleUserStatus(userItem.id, userItem.isActive)}
                      style={{ marginRight: 8 }}
                    >
                      {userItem.isActive ? 'Desativar' : 'Ativar'}
                    </Button>

                    {userItem.id !== user?.id && (
                      <Button
                        mode="outlined"
                        icon="delete"
                        compact
                        textColor="#F44336"
                        onPress={() => handleDeleteUser(userItem.id, userItem.name)}
                      >
                        Excluir
                      </Button>
                    )}
                  </View>
                </Card.Content>
              </TouchableOpacity>
            </Card>
          ))
        )}
      </ScrollView>

      {hasPermission('create_users') && (
        <FAB
          icon="plus"
          style={styles.fab}
          onPress={() => navigation.navigate('AddUser')}
        />
      )}
    </View>
  );
};