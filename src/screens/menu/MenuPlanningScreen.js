import React, { useState, useEffect } from 'react';
import { View, ScrollView, RefreshControl, Alert } from 'react-native';
import { Card, Text, Button, ActivityIndicator, FAB } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { AppHeader } from '../../components/common/AppHeader';
import { useApp } from '../../context/AppContext';
import { theme } from '../../constants/theme';
import { styles } from '../../styles/styles';
import { menuPlanningService } from '../../services/menuPlanningService';
import MenuItemForm from '../../components/menu/MenuItemForm';

export const MenuPlanningScreen = ({ navigation }) => {
  const { user } = useApp();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [menuItems, setMenuItems] = useState([]);
  const [formVisible, setFormVisible] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState(null);

  const loadData = async (showRefresh = false) => {
    try {
      console.log('🔄 Carregando dados do cardápio...');
      
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

  setError(null);

  // Buscar do Supabase via serviço
  const items = await menuPlanningService.getMenuItems();
  const cats = await menuPlanningService.getCategories();
  setMenuItems(Array.isArray(items) ? items : []);
  setCategories(Array.isArray(cats) ? cats : []);
  console.log('✅ Dados do cardápio carregados com sucesso (DB)');

    } catch (error) {
      console.error('❌ Erro ao carregar dados:', error);
      setError(error.message);
      Alert.alert('Erro', 'Não foi possível carregar os dados do cardápio: ' + error.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const onRefresh = () => loadData(true);

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'easy': return '#4CAF50';
      case 'medium': return '#FF9800';
      case 'hard': return '#F44336';
      default: return '#9E9E9E';
    }
  };

  const getDifficultyText = (difficulty) => {
    switch (difficulty) {
      case 'easy': return 'Fácil';
      case 'medium': return 'Médio';
      case 'hard': return 'Difícil';
      default: return 'N/A';
    }
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const renderMenuItemCard = (item) => (
    <Card key={item.id} style={{ marginBottom: 16, elevation: 3 }}>
      <Card.Content style={{ padding: 16 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <View style={{ flex: 1 }}>
            <Text variant="titleMedium" style={{ fontSize: 18, fontWeight: '600', marginBottom: 8 }}>
              {item.categoryIcon} {item.name}
            </Text>
            <Text variant="bodyMedium" style={{ fontSize: 14, color: '#666', marginBottom: 12 }}>
              {item.description}
            </Text>
            
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
              <View style={{
                backgroundColor: getDifficultyColor(item.difficulty),
                paddingHorizontal: 8,
                paddingVertical: 4,
                borderRadius: 12
              }}>
                <Text style={{ color: '#fff', fontSize: 12 }}>
                  {getDifficultyText(item.difficulty)}
                </Text>
              </View>
              
              {item.featured && (
                <View style={{ backgroundColor: '#FFD700', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 }}>
                  <Text style={{ color: '#000', fontSize: 12 }}>⭐ Destaque</Text>
                </View>
              )}
              
              <View style={{ backgroundColor: '#E3F2FD', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 }}>
                <Text style={{ color: '#1976D2', fontSize: 12 }}>{item.preparationTime}min</Text>
              </View>
              
              <View style={{ backgroundColor: '#E8F5E8', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 }}>
                <Text style={{ color: '#2E7D32', fontSize: 12 }}>
                  {item.servings} porç{item.servings > 1 ? 'ões' : 'ão'}
                </Text>
              </View>
            </View>

            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <Text variant="bodyMedium" style={{ fontSize: 14, color: '#666' }}>
                Custo: {formatCurrency(item.estimatedCost)}
              </Text>
              <Text variant="bodyMedium" style={{ fontSize: 16, fontWeight: '600', color: theme.colors.primary }}>
                {formatCurrency(item.sellingPrice)}
              </Text>
            </View>

            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
              <Text variant="bodySmall" style={{ fontSize: 12, marginRight: 8 }}>
                Margem de Lucro:
              </Text>
              <Text variant="bodySmall" style={{ fontSize: 12, fontWeight: '600', color: '#4CAF50' }}>
                {item.profitMargin}%
              </Text>
            </View>

            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="star" size={16} color="#FFD700" />
              <Text variant="bodySmall" style={{ fontSize: 12, marginLeft: 4 }}>
                Popularidade: {item.popularity}%
              </Text>
            </View>

            {item.tags && item.tags.length > 0 && (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginTop: 8 }}>
                {item.tags.slice(0, 3).map((tag, index) => (
                  <View key={index} style={{ backgroundColor: '#F5F5F5', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 8 }}>
                    <Text style={{ fontSize: 10, color: '#666' }}>#{tag}</Text>
                  </View>
                ))}
              </View>
            )}
            <View style={{ flexDirection: 'row', justifyContent: 'flex-end', marginTop: 12, gap: 8 }}>
              <Button mode="outlined" compact onPress={() => { setEditingItem(item); setFormVisible(true); }}>Editar</Button>
              <Button mode="contained" compact onPress={() => {
                Alert.alert('Confirmar', 'Deseja remover este item?', [
                  { text: 'Cancelar', style: 'cancel' },
                  { text: 'Remover', style: 'destructive', onPress: async () => {
                    try {
                      await menuPlanningService.deleteMenuItem(item.id);
                      await loadData();
                    } catch (err) {
                      console.error(err);
                      Alert.alert('Erro', 'Não foi possível remover o item.');
                    }
                  } }
                ]);
              }}>Remover</Button>
            </View>
          </View>
        </View>
      </Card.Content>
    </Card>
  );

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
        <AppHeader title="Planejamento do Cardápio" navigation={navigation} />
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={{ marginTop: 16, fontSize: 16 }}>Carregando cardápio...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <AppHeader 
        title="Planejamento do Cardápio" 
        subtitle={`${menuItems.length} itens cadastrados`}
        navigation={navigation}
      />

  <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 16 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[theme.colors.primary]}
            tintColor={theme.colors.primary}
          />
        }
      >
        {error && (
          <Card style={{ marginBottom: 16, backgroundColor: '#FFEBEE' }}>
            <Card.Content>
              <Text style={{ color: '#D32F2F', fontWeight: '600' }}>Erro:</Text>
              <Text style={{ color: '#D32F2F' }}>{error}</Text>
            </Card.Content>
          </Card>
        )}

        {/* Resumo */}
        <Card style={{ marginBottom: 16, elevation: 3 }}>
          <Card.Title 
            title="📊 Resumo do Cardápio" 
            titleStyle={{ fontSize: 18, fontWeight: '600' }}
          />
          <Card.Content>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
              <Text>Total de Itens:</Text>
              <Text style={{ fontWeight: '600' }}>{menuItems.length}</Text>
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
              <Text>Itens em Destaque:</Text>
              <Text style={{ fontWeight: '600' }}>{menuItems.filter(item => item.featured).length}</Text>
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text>Preço Médio:</Text>
              <Text style={{ fontWeight: '600', color: theme.colors.primary }}>
                {formatCurrency(menuItems.reduce((sum, item) => sum + item.sellingPrice, 0) / menuItems.length || 0)}
              </Text>
            </View>
          </Card.Content>
        </Card>

        {/* Lista de Itens */}
        <Text variant="headlineSmall" style={{ marginBottom: 16, fontWeight: '600' }}>
          Itens do Cardápio ({menuItems.length})
        </Text>

        {menuItems.map(renderMenuItemCard)}

        {menuItems.length === 0 && (
          <Card style={{ padding: 32, alignItems: 'center' }}>
            <Ionicons name="restaurant-outline" size={48} color="#666" />
            <Text variant="titleMedium" style={{ marginTop: 16, textAlign: 'center' }}>
              Nenhum item cadastrado
            </Text>
            <Text variant="bodyMedium" style={{ textAlign: 'center', color: '#666', marginTop: 8 }}>
              Clique no botão + para adicionar itens ao cardápio
            </Text>
          </Card>
        )}

        <View style={{ height: 80 }} />
      </ScrollView>

      <MenuItemForm
        visible={formVisible}
        onDismiss={() => { setFormVisible(false); setEditingItem(null); }}
        initialValues={editingItem}
        categories={categories}
        onSubmit={async (payload) => {
          try {
            if (editingItem) {
              await menuPlanningService.updateMenuItem(editingItem.id, payload);
            } else {
              await menuPlanningService.createMenuItem(payload);
            }
            await loadData();
            setFormVisible(false);
            setEditingItem(null);
          } catch (err) {
            console.error(err);
            Alert.alert('Erro', 'Não foi possível salvar o item.');
          }
        }}
      />

      <FAB
        icon="plus"
        style={{
          position: 'absolute',
          margin: 16,
          right: 0,
          bottom: 0,
        }}
  onPress={() => { setEditingItem(null); setFormVisible(true); }}
      />
    </View>
  );
};