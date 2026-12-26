import React, { useState, useEffect, useCallback } from 'react';
import { View, ScrollView, RefreshControl, Alert, TouchableOpacity, Animated, Dimensions, useWindowDimensions } from 'react-native';
import { Card, Text, Button, ActivityIndicator, FAB, Chip, ProgressBar, Surface } from 'react-native-paper';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { AppHeader } from '../../components/common/AppHeader';
import { useApp } from '../../context/AppContext';
import { theme } from '../../constants/theme';
import { styles } from '../../styles/styles';
import { menuPlanningService } from '../../services/menuPlanningService';
import MenuItemForm from '../../components/menu/MenuItemForm';

const { width: screenWidth } = Dimensions.get('window');

// Helper functions para responsividade
const getResponsiveValue = (values) => {
  if (screenWidth < 576) return values.small || values.default || 16;
  if (screenWidth < 768) return values.medium || values.default || 18;
  if (screenWidth < 992) return values.large || values.default || 20;
  return values.extraLarge || values.default || 24;
};

const isSmallScreen = () => screenWidth < 576;

const FONT_SIZES = {
  caption: getResponsiveValue({ small: 10, medium: 11, large: 12, extraLarge: 12 }),
  body: getResponsiveValue({ small: 12, medium: 14, large: 16, extraLarge: 16 }),
  subtitle: getResponsiveValue({ small: 14, medium: 16, large: 18, extraLarge: 20 }),
  title: getResponsiveValue({ small: 16, medium: 18, large: 20, extraLarge: 24 }),
  headline: getResponsiveValue({ small: 18, medium: 20, large: 24, extraLarge: 28 })
};

const SPACING = {
  xs: getResponsiveValue({ small: 4, medium: 6, large: 8, extraLarge: 10 }),
  sm: getResponsiveValue({ small: 8, medium: 12, large: 16, extraLarge: 20 }),
  md: getResponsiveValue({ small: 12, medium: 16, large: 24, extraLarge: 32 }),
  lg: getResponsiveValue({ small: 16, medium: 24, large: 32, extraLarge: 40 }),
  xl: getResponsiveValue({ small: 24, medium: 32, large: 48, extraLarge: 64 })
};

export const MenuPlanningScreen = ({ navigation }) => {
  const { user } = useApp();
  const [menuItems, setMenuItems] = useState([]);
  const [weeklyPlan, setWeeklyPlan] = useState(null);
  const [dailyItems, setDailyItems] = useState([]);
  const [profitAnalysis, setProfitAnalysis] = useState([]);
  const [ingredientsDemand, setIngredientsDemand] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedDay, setSelectedDay] = useState(null);
  const [fadeAnim] = useState(new Animated.Value(0));
  const [formVisible, setFormVisible] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();
  }, []);

  const loadData = async (showRefresh = false) => {
    try {
      console.log('🔄 Carregando dados do cardápio...');
      
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      // Buscar dados com tratamento de erro individual
      let itemsData = [];
      let weeklyData = null;
      let profitData = [];
      let demandData = [];
      let cats = [];

      try {
        console.log('📋 Buscando itens do cardápio...');
        itemsData = await menuPlanningService.getMenuItems() || [];
        console.log(`✅ ${itemsData.length} itens do cardápio carregados`);
      } catch (error) {
        console.error('❌ Erro ao buscar itens do cardápio:', error);
        itemsData = [];
      }

      try {
        console.log('📅 Buscando planejamento semanal...');
        weeklyData = await menuPlanningService.getWeeklyPlanning();
        console.log('✅ Planejamento semanal carregado:', weeklyData ? 'Sim' : 'Não');
      } catch (error) {
        console.error('❌ Erro ao buscar planejamento semanal:', error);
        weeklyData = null;
      }

      try {
        console.log('📊 Buscando análise de lucratividade...');
        profitData = await menuPlanningService.getProfitabilityAnalysis() || [];
        console.log(`✅ ${profitData.length} itens de análise carregados`);
      } catch (error) {
        console.error('❌ Erro ao buscar análise de lucratividade:', error);
        profitData = [];
      }

      try {
        console.log('🥕 Buscando demanda de ingredientes...');
        demandData = await menuPlanningService.getIngredientsDemand() || [];
        console.log(`✅ ${demandData.length} ingredientes carregados`);
      } catch (error) {
        console.error('❌ Erro ao buscar demanda de ingredientes:', error);
        demandData = [];
      }

      try {
        console.log('🏷️ Buscando categorias...');
        cats = await menuPlanningService.getCategories() || [];
        console.log(`✅ ${cats.length} categorias carregadas`);
      } catch (error) {
        console.error('❌ Erro ao buscar categorias:', error);
        cats = [];
      }

      // Definir os dados
      setMenuItems(itemsData);
      setCategories(cats);
      setProfitAnalysis(profitData);
      setIngredientsDemand(demandData);
      setWeeklyPlan(weeklyData);

      // Buscar itens do planejamento diário se houver planejamento semanal
      if (weeklyData && weeklyData.id) {
        try {
          console.log('📋 Buscando itens do planejamento diário...');
          const dailyData = await menuPlanningService.getDailyMenuItems(weeklyData.id) || [];
          setDailyItems(dailyData);
          console.log(`✅ ${dailyData.length} itens diários carregados`);
        } catch (error) {
          console.error('❌ Erro ao buscar itens do planejamento diário:', error);
          setDailyItems([]);
        }
      } else {
        setDailyItems([]);
      }

      console.log('✅ Carregamento de dados concluído');

    } catch (error) {
      console.error('❌ Erro geral ao carregar dados:', error);
      Alert.alert('Erro', 'Erro ao carregar dados do planejamento: ' + error.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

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

  const getStatusColor = (status) => {
    switch (status) {
      case 'planejado': return '#2196F3';
      case 'preparando': return '#FF9800';
      case 'pronto': return '#4CAF50';
      case 'esgotado': return '#F44336';
      case 'cancelado': return '#9E9E9E';
      default: return '#9E9E9E';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'planejado': return 'Planejado';
      case 'preparando': return 'Em Preparo';
      case 'pronto': return 'Pronto';
      case 'esgotado': return 'Esgotado';
      case 'cancelado': return 'Cancelado';
      default: return 'N/A';
    }
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const formatMealPeriod = (period) => {
    switch (period) {
      case 'cafe_manha': return 'Café da Manhã';
      case 'almoco': return 'Almoço';
      case 'lanche_tarde': return 'Lanche da Tarde';
      case 'jantar': return 'Jantar';
      case 'ceia': return 'Ceia';
      default: return period;
    }
  };

  const getIngredientStatusColor = (status) => {
    switch (status) {
      case 'disponivel': return '#4CAF50';
      case 'atencao': return '#FF9800';
      case 'critico': return '#F44336';
      default: return '#9E9E9E';
    }
  };

  const groupDailyItemsByDate = () => {
    const grouped = {};
    dailyItems.forEach(item => {
      const date = item.date;
      if (!grouped[date]) {
        grouped[date] = [];
      }
      grouped[date].push(item);
    });
    return grouped;
  };

  const renderMenuItemCard = (item) => (
    <Card key={item.id} style={{ marginBottom: SPACING.md, elevation: 3 }}>
      <LinearGradient
        colors={[theme.colors.surface, theme.colors.surfaceVariant]}
        style={{ borderRadius: 8 }}
      >
        <Card.Content style={{ padding: SPACING.md }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <View style={{ flex: 1 }}>
              <Text variant="titleMedium" style={{ fontSize: FONT_SIZES.title, fontWeight: '600', marginBottom: SPACING.xs }}>
                {item.categoryIcon} {item.name}
              </Text>
              <Text variant="bodyMedium" style={{ fontSize: FONT_SIZES.body, color: theme.colors.onSurfaceVariant, marginBottom: SPACING.sm }}>
                {item.description}
              </Text>
              
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.xs, marginBottom: SPACING.sm }}>
                <Chip 
                  mode="outlined" 
                  compact
                  style={{ backgroundColor: getDifficultyColor(item.difficulty), borderColor: getDifficultyColor(item.difficulty) }}
                  textStyle={{ color: '#fff', fontSize: FONT_SIZES.caption }}
                >
                  {getDifficultyText(item.difficulty)}
                </Chip>
                {item.featured && (
                  <Chip mode="outlined" compact style={{ backgroundColor: '#FFD700' }} textStyle={{ color: '#000', fontSize: FONT_SIZES.caption }}>
                    ⭐ Destaque
                  </Chip>
                )}
                <Chip mode="outlined" compact textStyle={{ fontSize: FONT_SIZES.caption }}>
                  {item.preparationTime}min
                </Chip>
                <Chip mode="outlined" compact textStyle={{ fontSize: FONT_SIZES.caption }}>
                  {item.servings} porç{item.servings > 1 ? 'ões' : 'ão'}
                </Chip>
              </View>

              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.sm }}>
                <Text variant="bodySmall" style={{ fontSize: FONT_SIZES.body, color: theme.colors.onSurfaceVariant }}>
                  Custo: {formatCurrency(item.estimatedCost)}
                </Text>
                <Text variant="bodyMedium" style={{ fontSize: FONT_SIZES.subtitle, fontWeight: '600', color: theme.colors.primary }}>
                  {formatCurrency(item.sellingPrice)}
                </Text>
              </View>

              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: SPACING.xs }}>
                <Text variant="bodySmall" style={{ fontSize: FONT_SIZES.caption, marginRight: SPACING.xs }}>
                  Margem de Lucro:
                </Text>
                <Text variant="bodySmall" style={{ fontSize: FONT_SIZES.caption, fontWeight: '600', color: '#4CAF50' }}>
                  {item.profitMargin}%
                </Text>
              </View>

              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: SPACING.sm }}>
                <MaterialCommunityIcons name="star" size={16} color="#FFD700" />
                <Text variant="bodySmall" style={{ fontSize: FONT_SIZES.caption, marginLeft: SPACING.xs }}>
                  Popularidade: {item.popularity}%
                </Text>
                <View style={{ flex: 1, marginLeft: SPACING.xs }}>
                  <ProgressBar progress={item.popularity / 100} color="#FFD700" style={{ height: 4 }} />
                </View>
              </View>

              {item.tags && item.tags.length > 0 && (
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.xs }}>
                  {item.tags.slice(0, 3).map((tag, index) => (
                    <Chip key={index} mode="outlined" compact textStyle={{ fontSize: FONT_SIZES.caption }}>
                      #{tag}
                    </Chip>
                  ))}
                </View>
              )}
            </View>
          </View>
              <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 8, marginTop: SPACING.sm }}>
                <Button mode="outlined" compact onPress={() => { setEditingItem(item); setFormVisible(true); }}>Editar</Button>
                <Button mode="contained" compact onPress={async () => {
                  Alert.alert('Confirmar', 'Deseja remover este item?', [
                    { text: 'Cancelar', style: 'cancel' },
                    { text: 'Remover', style: 'destructive', onPress: async () => {
                      try {
                        await menuPlanningService.deleteMenuItem(item.id);
                        const refreshed = await menuPlanningService.getMenuItems();
                        setMenuItems(refreshed || []);
                      } catch (err) {
                        console.error(err);
                        Alert.alert('Erro', 'Não foi possível remover o item.');
                      }
                    } }
                  ]);
                }}>Remover</Button>
              </View>
        </Card.Content>
      </LinearGradient>
    </Card>
  );

  const renderDailyPlanningCard = (date, items) => {
    const dateObj = new Date(date);
    const dayName = dateObj.toLocaleDateString('pt-BR', { weekday: 'long' });
    const formattedDate = dateObj.toLocaleDateString('pt-BR');
    
    return (
      <Card key={date} style={{ marginBottom: SPACING.md, elevation: 3 }}>
        <LinearGradient
          colors={[theme.colors.primary, theme.colors.primaryContainer]}
          style={{ borderTopLeftRadius: 8, borderTopRightRadius: 8, padding: SPACING.md }}
        >
          <Text variant="titleMedium" style={{ color: '#fff', fontWeight: '600', fontSize: FONT_SIZES.title }}>
            {dayName.charAt(0).toUpperCase() + dayName.slice(1)}
          </Text>
          <Text variant="bodySmall" style={{ color: '#fff', opacity: 0.9 }}>
            {formattedDate}
          </Text>
        </LinearGradient>
        
        <Card.Content style={{ padding: SPACING.md }}>
          {items.map((item, index) => (
            <View key={item.id} style={{ 
              marginBottom: index < items.length - 1 ? SPACING.sm : 0,
              padding: SPACING.sm,
              backgroundColor: theme.colors.surfaceVariant,
              borderRadius: 8
            }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.xs }}>
                <Text variant="bodyMedium" style={{ fontWeight: '600', fontSize: FONT_SIZES.subtitle }}>
                  {item.menuItem.name}
                </Text>
                <Chip 
                  mode="flat"
                  compact
                  style={{ backgroundColor: getStatusColor(item.status) }}
                  textStyle={{ color: '#fff', fontSize: FONT_SIZES.caption }}
                >
                  {getStatusText(item.status)}
                </Chip>
              </View>
              
              <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant, marginBottom: SPACING.xs }}>
                {formatMealPeriod(item.mealPeriod)} • {item.estimatedQuantity} porções
              </Text>
              
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                  Receita estimada:
                </Text>
                <Text variant="bodyMedium" style={{ fontWeight: '600', color: theme.colors.primary }}>
                  {formatCurrency(item.estimatedRevenue)}
                </Text>
              </View>
              
              {item.notes && (
                <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant, fontStyle: 'italic', marginTop: SPACING.xs }}>
                  {item.notes}
                </Text>
              )}
            </View>
          ))}
        </Card.Content>
      </Card>
    );
  };

  const renderProfitAnalysis = () => (
    <Card style={{ marginBottom: SPACING.md, elevation: 3 }}>
      <Card.Title 
        title="Análise de Lucratividade" 
        left={(props) => <MaterialCommunityIcons {...props} name="chart-line" size={24} />}
        titleStyle={{ fontSize: FONT_SIZES.title }}
      />
      <Card.Content>
        {profitAnalysis.slice(0, 5).map((item, index) => (
          <View key={item.id} style={{ 
            padding: SPACING.sm,
            marginBottom: SPACING.xs,
            backgroundColor: index % 2 === 0 ? theme.colors.surfaceVariant : 'transparent',
            borderRadius: 4
          }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.xs }}>
              <Text variant="bodyMedium" style={{ fontWeight: '600', flex: 1 }}>{item.name}</Text>
              <Text variant="bodyMedium" style={{ fontWeight: '600', color: theme.colors.primary }}>
                {formatCurrency(item.totalProfit)}
              </Text>
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                Vendidos: {item.totalSold} | Margem: {item.profitMargin.toFixed(1)}%
              </Text>
              <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                ⭐ {item.rating.toFixed(1)}
              </Text>
            </View>
          </View>
        ))}
      </Card.Content>
    </Card>
  );

  const renderIngredientsDemand = () => (
    <Card style={{ marginBottom: SPACING.md, elevation: 3 }}>
      <Card.Title 
        title="Demanda de Ingredientes" 
        left={(props) => <MaterialCommunityIcons {...props} name="food-apple" size={24} />}
        titleStyle={{ fontSize: FONT_SIZES.title }}
      />
      <Card.Content>
        {ingredientsDemand.slice(0, 10).map((ingredient, index) => (
          <View key={ingredient.id} style={{ 
            padding: SPACING.sm,
            marginBottom: SPACING.xs,
            backgroundColor: getIngredientStatusColor(ingredient.status) + '20',
            borderLeftWidth: 4,
            borderLeftColor: getIngredientStatusColor(ingredient.status),
            borderRadius: 4
          }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.xs }}>
              <Text variant="bodyMedium" style={{ fontWeight: '600', flex: 1 }}>{ingredient.name}</Text>
              <Chip 
                mode="flat"
                compact
                style={{ backgroundColor: getIngredientStatusColor(ingredient.status) }}
                textStyle={{ color: '#fff', fontSize: FONT_SIZES.caption }}
              >
                {ingredient.status}
              </Chip>
            </View>
            <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
              Necessário: {ingredient.totalNeeded} unidades
            </Text>
          </View>
        ))}
      </Card.Content>
    </Card>
  );

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={{ marginTop: SPACING.md }}>Carregando planejamento do cardápio...</Text>
      </View>
    );
  }

  const groupedDailyItems = groupDailyItemsByDate();

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <AppHeader 
        title="Planejamento do Cardápio" 
        subtitle={`${menuItems.length} itens cadastrados`}
      />

      <Animated.ScrollView
        style={{ flex: 1, opacity: fadeAnim }}
        contentContainerStyle={{ padding: SPACING.md }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[theme.colors.primary]}
            tintColor={theme.colors.primary}
          />
        }
      >
        {/* Resumo do Planejamento Semanal */}
        {weeklyPlan && (
          <Card style={{ marginBottom: SPACING.md, elevation: 3 }}>
            <LinearGradient
              colors={[theme.colors.primary, theme.colors.primaryContainer]}
              style={{ borderTopLeftRadius: 8, borderTopRightRadius: 8, padding: SPACING.md }}
            >
              <Text variant="titleLarge" style={{ color: '#fff', fontWeight: '600' }}>
                Planejamento Semanal
              </Text>
              <Text variant="bodyMedium" style={{ color: '#fff', opacity: 0.9 }}>
                {new Date(weeklyPlan.data_inicio).toLocaleDateString('pt-BR')} - {new Date(weeklyPlan.data_fim).toLocaleDateString('pt-BR')}
              </Text>
            </LinearGradient>
            <Card.Content style={{ padding: SPACING.md }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.sm }}>
                <Text variant="bodyMedium">Receita Estimada:</Text>
                <Text variant="titleMedium" style={{ fontWeight: '600', color: theme.colors.primary }}>
                  {formatCurrency(weeklyPlan.receita_estimada || 0)}
                </Text>
              </View>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.sm }}>
                <Text variant="bodyMedium">Itens únicos:</Text>
                <Text variant="bodyMedium" style={{ fontWeight: '600' }}>
                  {weeklyPlan.itens_unicos || 0}
                </Text>
              </View>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text variant="bodyMedium">Status:</Text>
                <Chip 
                  mode="flat"
                  style={{ backgroundColor: getStatusColor(weeklyPlan.status) }}
                  textStyle={{ color: '#fff', fontSize: FONT_SIZES.caption }}
                >
                  {getStatusText(weeklyPlan.status)}
                </Chip>
              </View>
            </Card.Content>
          </Card>
        )}

        {/* Planejamento Diário */}
        {Object.keys(groupedDailyItems).length > 0 && (
          <Text variant="headlineSmall" style={{ marginBottom: SPACING.md, fontWeight: '600' }}>
            Planejamento Diário
          </Text>
        )}
        
        {Object.entries(groupedDailyItems).map(([date, items]) => 
          renderDailyPlanningCard(date, items)
        )}

        {/* Análise de Lucratividade */}
        {profitAnalysis.length > 0 && renderProfitAnalysis()}

        {/* Demanda de Ingredientes */}
        {ingredientsDemand.length > 0 && renderIngredientsDemand()}

        {/* Lista de Itens do Cardápio */}
        <Text variant="headlineSmall" style={{ marginTop: SPACING.md, marginBottom: SPACING.md, fontWeight: '600' }}>
          Itens do Cardápio ({menuItems.length})
        </Text>

        {menuItems.map(renderMenuItemCard)}

        {menuItems.length === 0 && (
          <Card style={{ padding: SPACING.md, alignItems: 'center' }}>
            <MaterialCommunityIcons name="food-off" size={48} color={theme.colors.onSurfaceVariant} />
            <Text variant="titleMedium" style={{ marginTop: SPACING.sm, textAlign: 'center' }}>
              Nenhum item cadastrado
            </Text>
            <Text variant="bodyMedium" style={{ textAlign: 'center', color: theme.colors.onSurfaceVariant }}>
              Execute o script SQL menu_planning.sql para adicionar itens de exemplo
            </Text>
          </Card>
        )}
      </Animated.ScrollView>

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
            const refreshed = await menuPlanningService.getMenuItems();
            setMenuItems(refreshed || []);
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
          margin: SPACING.md,
          right: 0,
          bottom: 0,
        }}
        onPress={() => setFormVisible(true)}
      />
    </View>
  );
};