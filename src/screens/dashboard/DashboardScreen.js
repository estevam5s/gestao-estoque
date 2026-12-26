import React, { useState, useEffect, useCallback } from 'react';
import { View, ScrollView, RefreshControl, Alert, Dimensions, useWindowDimensions } from 'react-native';
import { Card, Text, Button, ActivityIndicator } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { AppHeader } from '../../components/common/AppHeader';
import { MarkdownText } from '../../components/common/MarkdownText';
import { useApp } from '../../context/AppContext';
import { theme } from '../../constants/theme';
import { styles } from '../../styles/styles';
import { getResponsiveValue, isSmallScreen, RESPONSIVE_SPACING, RESPONSIVE_FONT_SIZES } from '../../constants/responsive';

export const DashboardScreen = ({ navigation }) => {
  const { user, productService, movementService, hasPermission, getAIRecommendations } = useApp();
  const { width: screenWidth } = useWindowDimensions();
  const isSmallScreenDevice = isSmallScreen();
  const [stats, setStats] = useState({
    totalProducts: 0,
    lowStockCount: 0,
    totalStockValue: 0,
    categoryCounts: {},
    averageStockLevel: 0,
    mostValuableProducts: [],
    lowStockProducts: []
  });
  const [recentMovements, setRecentMovements] = useState([]);
  const [aiInsights, setAiInsights] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);

  // Carregar dados do dashboard
  const loadDashboardData = async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      // Carregar estatísticas dos produtos
      const { success: statsSuccess, stats: productStats } = await productService.getProductStats();
      if (statsSuccess) {
        setStats(productStats);
      }

      // Carregar movimentações recentes
      const { success: movementsSuccess, movements } = await movementService.getRecentMovements(5);
      if (movementsSuccess) {
        setRecentMovements(movements || []);
      }

    } catch (error) {
      console.error('Erro ao carregar dados do dashboard:', error);
      Alert.alert('Erro', 'Erro ao carregar dados do dashboard');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Carregar insights de IA separadamente
  const loadAIInsights = async () => {
    try {
      setAiLoading(true);
      const insights = await getAIRecommendations();
      setAiInsights(insights);
    } catch (error) {
      console.error('Erro ao carregar insights de IA:', error);
      setAiInsights('# ❌ Erro\n\nNão foi possível carregar os insights da IA.');
    } finally {
      setAiLoading(false);
    }
  };

  // Carregar dados ao focar na tela
  useFocusEffect(
    useCallback(() => {
      loadDashboardData();
      // Carregar insights da IA após os dados principais
      setTimeout(() => {
        loadAIInsights();
      }, 1000);
    }, [])
  );

  const handleRefresh = () => {
    loadDashboardData(true);
    loadAIInsights();
  };

  // Cartões de estatísticas com ícones corrigidos
  const statCards = [
    {
      title: 'Total de Produtos',
      value: stats?.totalProducts || 0,
      icon: 'cube-outline',
      color: '#4CAF50',
      onPress: () => navigation.navigate('Inventory')
    },
    {
      title: 'Estoque Baixo',
      value: stats?.lowStockCount || 0,
      icon: 'warning-outline',
      color: '#FF9800',
      onPress: () => navigation.navigate('LowStock')
    },
    {
      title: 'Valor do Estoque',
      value: `R$ ${(stats?.totalStockValue || 0).toFixed(2)}`,
      icon: 'cash-outline',
      color: '#2196F3',
      onPress: () => navigation.navigate('Reports')
    },
    {
      title: 'Nível Médio',
      value: (stats?.averageStockLevel || 0).toFixed(1),
      icon: 'trending-up-outline',
      color: '#9C27B0',
      onPress: () => navigation.navigate('Reports')
    }
  ];

  const renderStatCard = (stat, index) => {
    const cardWidth = isSmallScreenDevice 
      ? screenWidth - 32 
      : getResponsiveValue({ small: '100%', medium: '48%', large: '23%', extraLarge: '23%' });
    
    return (
    <Card 
      key={index}
      style={[
        styles.statCard, 
        {
          width: cardWidth,
          marginHorizontal: isSmallScreenDevice ? 0 : getResponsiveValue({ small: 4, medium: 6, large: 8, extraLarge: 10 }),
          marginVertical: getResponsiveValue({ small: 6, medium: 8, large: 10, extraLarge: 12 }),
          borderRadius: 16,
          elevation: 4,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 8,
          backgroundColor: '#FFFFFF',
          borderLeftWidth: 0,
          borderTopWidth: 4,
          borderTopColor: stat.color
        }
      ]}
      onPress={stat.onPress}
    >
      <Card.Content style={[
        styles.statCardContent,
        {
          padding: getResponsiveValue({ small: 16, medium: 18, large: 20, extraLarge: 24 }),
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: getResponsiveValue({ small: 100, medium: 110, large: 120, extraLarge: 140 })
        }
      ]}>
        <View style={[
          styles.statIconContainer,
          {
            marginBottom: getResponsiveValue({ small: 8, medium: 10, large: 12, extraLarge: 16 }),
            alignItems: 'center'
          }
        ]}>
          <View style={[
            styles.statIconCircle, 
            { 
              backgroundColor: stat.color + '15',
              borderColor: stat.color + '30',
              borderWidth: 2,
              width: getResponsiveValue({ small: 40, medium: 45, large: 50, extraLarge: 55 }),
              height: getResponsiveValue({ small: 40, medium: 45, large: 50, extraLarge: 55 }),
              borderRadius: getResponsiveValue({ small: 20, medium: 22.5, large: 25, extraLarge: 27.5 })
            }
          ]}>
            <Ionicons name={stat.icon} size={getResponsiveValue({ small: 20, medium: 24, large: 28, extraLarge: 32 })} color={stat.color} />
          </View>
        </View>
        <View style={[
          styles.statContent,
          {
            alignItems: 'center'
          }
        ]}>
          <Text style={[
            styles.statValue,
            {
              fontSize: RESPONSIVE_FONT_SIZES.title,
              fontWeight: '700',
              color: '#1E293B',
              marginBottom: getResponsiveValue({ small: 2, medium: 3, large: 4, extraLarge: 6 }),
              textAlign: 'center'
            }
          ]}>
            {stat.value}
          </Text>
          <Text style={[
            styles.statTitle,
            {
              fontSize: RESPONSIVE_FONT_SIZES.caption,
              fontWeight: '600',
              color: '#64748B',
              textAlign: 'center',
              textTransform: 'uppercase',
              letterSpacing: 0.5
            }
          ]}>
            {stat.title}
          </Text>
        </View>
      </Card.Content>
    </Card>
    );
  };

  const renderRecentMovement = (movement, index) => (
    <View 
      key={movement.id || index} 
      style={[
        styles.movementItem,
        {
          flexDirection: 'row',
          alignItems: 'center',
          paddingVertical: 12,
          paddingHorizontal: 4,
          borderBottomWidth: index < recentMovements.length - 1 ? 1 : 0,
          borderBottomColor: '#F1F5F9',
          backgroundColor: 'transparent'
        }
      ]}
    >
      <View style={{
        backgroundColor: getMovementColor(movement.type) + '15',
        borderRadius: 10,
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
        borderWidth: 2,
        borderColor: getMovementColor(movement.type) + '30'
      }}>
        <Ionicons 
          name={getMovementIcon(movement.type)} 
          size={18} 
          color={getMovementColor(movement.type)} 
        />
      </View>
      <View style={[
        styles.movementInfo,
        {
          flex: 1,
          marginRight: 8
        }
      ]}>
        <Text style={[
          styles.movementProduct,
          {
            fontSize: 14,
            fontWeight: '600',
            color: '#1E293B',
            marginBottom: 2
          }
        ]}>
          {movement.product?.name || 'Produto'}
        </Text>
        <Text style={[
          styles.movementDetails,
          {
            fontSize: 12,
            color: '#64748B',
            lineHeight: 16
          }
        ]}>
          {movement.type.charAt(0).toUpperCase() + movement.type.slice(1)} • {movement.quantity} un
        </Text>
      </View>
      <View style={{ alignItems: 'flex-end' }}>
        <Text style={[
          styles.movementTime,
          {
            fontSize: 11,
            color: '#94A3B8',
            fontWeight: '500'
          }
        ]}>
          {new Date(movement.created_at).toLocaleDateString('pt-BR', {
            day: '2-digit',
            month: '2-digit'
          })}
        </Text>
        <Text style={{
          fontSize: 10,
          color: '#CBD5E1',
          marginTop: 1
        }}>
          {new Date(movement.created_at).toLocaleTimeString('pt-BR', {
            hour: '2-digit',
            minute: '2-digit'
          })}
        </Text>
      </View>
    </View>
  );

  const getMovementIcon = (type) => {
    const icons = {
      entrada: 'arrow-down-outline',
      saida: 'arrow-up-outline',
      ajuste: 'settings-outline',
      transferencia: 'swap-horizontal-outline',
      perda: 'trash-outline'
    };
    return icons[type] || 'help-outline';
  };

  const getMovementColor = (type) => {
    const colors = {
      entrada: '#4CAF50',
      saida: '#F44336',
      ajuste: '#FF9800',
      transferencia: '#2196F3',
      perda: '#9E9E9E'
    };
    return colors[type] || '#9E9E9E';
  };

  if (loading) {
    return (
      <View style={styles.screenContainer}>
        <AppHeader navigation={navigation} title="Dashboard" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={styles.loadingText}>Carregando dashboard...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.screenContainer, { backgroundColor: '#F1F5F9' }]}>
      <AppHeader 
        navigation={navigation} 
        title="Dashboard" 
        subtitle={`Bem-vindo, ${user?.name || 'Usuário'}`}
      />
      
      <ScrollView 
        style={[styles.dashboardContent, { backgroundColor: 'transparent' }]}
        contentContainerStyle={{
          paddingVertical: 16,
          paddingBottom: 32
        }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl 
            refreshing={refreshing} 
            onRefresh={handleRefresh}
            colors={[theme.colors.primary]}
            progressBackgroundColor="#FFFFFF"
          />
        }
      >
        {/* Estatísticas principais */}
        <View style={[
          styles.statsContainer,
          {
            paddingHorizontal: getResponsiveValue({ small: 8, medium: 12, large: 16, extraLarge: 20 }),
            marginBottom: getResponsiveValue({ small: 8, medium: 12, large: 16, extraLarge: 20 }),
            flexDirection: isSmallScreenDevice ? 'column' : 'row',
            flexWrap: 'wrap',
            justifyContent: isSmallScreenDevice ? 'center' : 'space-between'
          }
        ]}>
          {statCards.map(renderStatCard)}
        </View>

        {/* Alerta de estoque baixo */}
        {(stats?.lowStockCount || 0) > 0 && (
          <Card style={[
            styles.alertCard, 
            { 
              backgroundColor: '#FEF7ED',
              marginHorizontal: getResponsiveValue({ small: 12, medium: 14, large: 16, extraLarge: 20 }), 
              marginVertical: getResponsiveValue({ small: 6, medium: 7, large: 8, extraLarge: 10 }),
              borderRadius: 16,
              elevation: 3,
              shadowColor: '#F59E0B',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.1,
              shadowRadius: 8,
              borderWidth: 2,
              borderColor: '#FED7AA'
            }
          ]}>
            <Card.Content style={[
              styles.alertCardContent,
              {
                padding: 20,
                alignItems: 'flex-start'
              }
            ]}>
              <View style={{
                flexDirection: 'row',
                alignItems: 'center',
                width: '100%'
              }}>
                <View style={{
                  backgroundColor: '#F59E0B20',
                  borderRadius: 12,
                  width: 48,
                  height: 48,
                  justifyContent: 'center',
                  alignItems: 'center',
                  marginRight: 16,
                  borderWidth: 2,
                  borderColor: '#F59E0B30'
                }}>
                  <Ionicons 
                    name="warning" 
                    size={24} 
                    color="#F59E0B" 
                  />
                </View>
                <View style={styles.alertTextContainer}>
                  <Text style={[
                    styles.alertTitle,
                    {
                      fontSize: 18,
                      fontWeight: '700',
                      color: '#92400E',
                      marginBottom: 4
                    }
                  ]}>
                    ⚠️ Atenção: Estoque Baixo!
                  </Text>
                  <Text style={[
                    styles.alertMessage,
                    {
                      fontSize: 14,
                      color: '#A16207',
                      lineHeight: 20
                    }
                  ]}>
                    {stats?.lowStockCount || 0} produto{(stats?.lowStockCount || 0) > 1 ? 's' : ''} {(stats?.lowStockCount || 0) > 1 ? 'precisam' : 'precisa'} de reposição
                  </Text>
                </View>
              </View>
            </Card.Content>
            <Card.Actions style={{ paddingHorizontal: 20, paddingBottom: 20 }}>
              <Button 
                mode="contained"
                onPress={() => navigation.navigate('LowStock')}
                style={{
                  backgroundColor: '#F59E0B',
                  borderRadius: 12,
                  paddingVertical: 4
                }}
                labelStyle={{
                  fontSize: 14,
                  fontWeight: '600',
                  color: '#FFFFFF'
                }}
                icon={({ color, size }) => (
                  <Ionicons name="eye" size={18} color="#FFFFFF" />
                )}
              >
                Ver Produtos
              </Button>
            </Card.Actions>
          </Card>
        )}

        {/* Ações rápidas */}
        <Card style={[
          styles.chartCard, 
          { 
            marginHorizontal: 16, 
            marginVertical: 8,
            borderRadius: 16,
            elevation: 3,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 8,
            backgroundColor: '#FFFFFF'
          }
        ]}>
          <Card.Title 
            title="⚡ Ações Rápidas" 
            titleStyle={{
              fontSize: 18,
              fontWeight: '700',
              color: '#1E293B'
            }}
            left={(props) => (
              <View style={{
                backgroundColor: theme.colors.primary + '15',
                borderRadius: 10,
                width: 40,
                height: 40,
                justifyContent: 'center',
                alignItems: 'center'
              }}>
                <Ionicons name="flash" size={20} color={theme.colors.primary} />
              </View>
            )}
          />
          <Card.Content style={{ paddingTop: 0 }}>
            <View style={[
              styles.quickActionsContainer,
              {
                flexDirection: isSmallScreenDevice ? 'column' : 'row',
                flexWrap: 'wrap',
                gap: getResponsiveValue({ small: 8, medium: 10, large: 12, extraLarge: 16 }),
                justifyContent: 'space-between'
              }
            ]}>
              {(hasPermission && hasPermission('create')) && (
                <Button 
                  mode="contained" 
                  icon={() => <Ionicons name="add" size={18} color="#FFFFFF" />}
                  style={[
                    styles.quickActionButton,
                    {
                      backgroundColor: '#10B981',
                      borderRadius: 12,
                      flex: isSmallScreenDevice ? 0 : 1,
                      width: isSmallScreenDevice ? '100%' : 'auto',
                      marginRight: isSmallScreenDevice ? 0 : 6,
                      marginBottom: isSmallScreenDevice ? 8 : 0,
                      paddingVertical: getResponsiveValue({ small: 4, medium: 3, large: 2, extraLarge: 2 })
                    }
                  ]}
                  labelStyle={{
                    fontSize: 12,
                    fontWeight: '600',
                    color: '#FFFFFF'
                  }}
                  onPress={() => navigation.navigate('AddProduct')}
                >
                  Novo Produto
                </Button>
              )}
              
              <Button 
                mode="contained" 
                icon={() => <Ionicons name="swap-horizontal" size={18} color="#FFFFFF" />}
                style={[
                  styles.quickActionButton,
                  {
                    backgroundColor: '#3B82F6',
                    borderRadius: 12,
                    flex: isSmallScreenDevice ? 0 : 1,
                    width: isSmallScreenDevice ? '100%' : 'auto',
                    marginHorizontal: isSmallScreenDevice ? 0 : (hasPermission('create') ? 3 : 6),
                    marginBottom: isSmallScreenDevice ? 8 : 0,
                    paddingVertical: getResponsiveValue({ small: 4, medium: 3, large: 2, extraLarge: 2 })
                  }
                ]}
                labelStyle={{
                  fontSize: 12,
                  fontWeight: '600',
                  color: '#FFFFFF'
                }}
                onPress={() => navigation.navigate('InventoryMovement')}
              >
                Movimentações
              </Button>
              
              {(hasPermission && hasPermission('view_reports')) && (
                <Button 
                  mode="contained" 
                  icon={() => <Ionicons name="bar-chart" size={18} color="#FFFFFF" />}
                  style={[
                    styles.quickActionButton,
                    {
                      backgroundColor: '#8B5CF6',
                      borderRadius: 12,
                      flex: isSmallScreenDevice ? 0 : 1,
                      width: isSmallScreenDevice ? '100%' : 'auto',
                      marginLeft: isSmallScreenDevice ? 0 : 6,
                      paddingVertical: getResponsiveValue({ small: 4, medium: 3, large: 2, extraLarge: 2 })
                    }
                  ]}
                  labelStyle={{
                    fontSize: 12,
                    fontWeight: '600',
                    color: '#FFFFFF'
                  }}
                  onPress={() => navigation.navigate('Reports')}
                >
                  Relatórios
                </Button>
              )}
            </View>
          </Card.Content>
        </Card>

        {/* Movimentações recentes */}
        <Card style={[
          styles.chartCard, 
          { 
            marginHorizontal: 16, 
            marginVertical: 8,
            borderRadius: 16,
            elevation: 3,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 8,
            backgroundColor: '#FFFFFF'
          }
        ]}>
          <Card.Title 
            title="📋 Movimentações Recentes" 
            titleStyle={{
              fontSize: 18,
              fontWeight: '700',
              color: '#1E293B'
            }}
            left={(props) => (
              <View style={{
                backgroundColor: theme.colors.primary + '15',
                borderRadius: 10,
                width: 40,
                height: 40,
                justifyContent: 'center',
                alignItems: 'center'
              }}>
                <Ionicons name="list" size={20} color={theme.colors.primary} />
              </View>
            )}
          />
          <Card.Content style={{ paddingTop: 0 }}>
            {(recentMovements && recentMovements.length > 0) ? (
              <View style={{ marginTop: 8 }}>
                {recentMovements.map(renderRecentMovement)}
              </View>
            ) : (
              <View style={[
                styles.noDataContainer,
                {
                  paddingVertical: 32,
                  alignItems: 'center'
                }
              ]}>
                <View style={{
                  backgroundColor: '#F1F5F9',
                  borderRadius: 20,
                  width: 60,
                  height: 60,
                  justifyContent: 'center',
                  alignItems: 'center',
                  marginBottom: 16
                }}>
                  <Ionicons name="document-outline" size={32} color="#94A3B8" />
                </View>
                <Text style={[
                  styles.noDataText,
                  {
                    fontSize: 14,
                    color: '#64748B',
                    textAlign: 'center'
                  }
                ]}>
                  Nenhuma movimentação recente
                </Text>
                <Text style={{
                  fontSize: 12,
                  color: '#94A3B8',
                  textAlign: 'center',
                  marginTop: 4
                }}>
                  As movimentações aparecerão aqui
                </Text>
              </View>
            )}
          </Card.Content>
          <Card.Actions style={{ paddingHorizontal: 16, paddingBottom: 16 }}>
            <Button 
              mode="outlined"
              onPress={() => navigation.navigate('InventoryMovement')}
              style={{
                borderColor: theme.colors.primary,
                borderRadius: 12,
                paddingVertical: 2
              }}
              labelStyle={{
                fontSize: 13,
                fontWeight: '600',
                color: theme.colors.primary
              }}
              icon={({ color, size }) => (
                <Ionicons name="eye" size={16} color={theme.colors.primary} />
              )}
            >
              Ver Todas
            </Button>
          </Card.Actions>
        </Card>

        {/* Produtos mais valiosos */}
        {(stats?.mostValuableProducts?.length || 0) > 0 && (
          <Card style={[
            styles.chartCard, 
            { 
              marginHorizontal: 16, 
              marginVertical: 8,
              borderRadius: 16,
              elevation: 3,
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.1,
              shadowRadius: 8,
              backgroundColor: '#FFFFFF'
            }
          ]}>
            <Card.Title 
              title="💎 Top Produtos" 
              subtitle="Produtos mais valiosos em estoque"
              titleStyle={{
                fontSize: 18,
                fontWeight: '700',
                color: '#1E293B'
              }}
              subtitleStyle={{
                fontSize: 13,
                color: '#64748B'
              }}
              left={(props) => (
                <View style={{
                  backgroundColor: '#F59E0B15',
                  borderRadius: 10,
                  width: 40,
                  height: 40,
                  justifyContent: 'center',
                  alignItems: 'center'
                }}>
                  <Ionicons name="diamond" size={20} color="#F59E0B" />
                </View>
              )}
            />
            <Card.Content style={{ paddingTop: 0 }}>
              {(stats?.mostValuableProducts || []).slice(0, 3).map((product, index) => (
                <View 
                  key={product.id} 
                  style={[
                    styles.valuableProductItem,
                    {
                      flexDirection: 'row',
                      alignItems: 'center',
                      paddingVertical: 12,
                      paddingHorizontal: 4,
                      borderBottomWidth: index < 2 ? 1 : 0,
                      borderBottomColor: '#F1F5F9',
                      backgroundColor: 'transparent'
                    }
                  ]}
                >
                  <View style={[
                    styles.productRankContainer,
                    {
                      width: 32,
                      height: 32,
                      borderRadius: 16,
                      backgroundColor: index === 0 ? '#F59E0B15' : 
                                      index === 1 ? '#94A3B815' : '#64748B15',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginRight: 12,
                      borderWidth: 2,
                      borderColor: index === 0 ? '#F59E0B30' : 
                                   index === 1 ? '#94A3B830' : '#64748B30'
                    }
                  ]}>
                    <Text style={[
                      styles.productRank,
                      {
                        fontSize: 14,
                        fontWeight: '700',
                        color: index === 0 ? '#F59E0B' : 
                               index === 1 ? '#64748B' : '#94A3B8'
                      }
                    ]}>
                      #{index + 1}
                    </Text>
                  </View>
                  <View style={[
                    styles.productInfoContainer,
                    {
                      flex: 1,
                      marginRight: 8
                    }
                  ]}>
                    <Text style={[
                      styles.valuableProductName,
                      {
                        fontSize: 14,
                        fontWeight: '600',
                        color: '#1E293B',
                        marginBottom: 2
                      }
                    ]}>
                      {product.name}
                    </Text>
                    <Text style={[
                      styles.productDetails,
                      {
                        fontSize: 12,
                        color: '#64748B',
                        lineHeight: 16
                      }
                    ]}>
                      {product.current_stock} {product.unit} • R$ {(product.sale_price || 0).toFixed(2)}/un
                    </Text>
                  </View>
                  <Text style={[
                    styles.valuableProductValue,
                    {
                      fontSize: 14,
                      fontWeight: '700',
                      color: '#059669',
                      textAlign: 'right'
                    }
                  ]}>
                    R$ {(product.current_stock * (product.sale_price || 0)).toFixed(2)}
                  </Text>
                </View>
              ))}
            </Card.Content>
            <Card.Actions style={{ paddingHorizontal: 16, paddingBottom: 16 }}>
              <Button 
                mode="outlined"
                onPress={() => navigation.navigate('Inventory')}
                style={{
                  borderColor: theme.colors.primary,
                  borderRadius: 12,
                  paddingVertical: 2
                }}
                labelStyle={{
                  fontSize: 13,
                  fontWeight: '600',
                  color: theme.colors.primary
                }}
                icon={({ color, size }) => (
                  <Ionicons name="eye" size={16} color={theme.colors.primary} />
                )}
              >
                Ver Todos
              </Button>
            </Card.Actions>
          </Card>
        )}

        {/* Resumo por categorias */}
        {Object.keys(stats?.categoryCounts || {}).length > 0 && (
          <Card style={[
            styles.chartCard, 
            { 
              marginHorizontal: 16, 
              marginVertical: 8,
              borderRadius: 16,
              elevation: 3,
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.1,
              shadowRadius: 8,
              backgroundColor: '#FFFFFF'
            }
          ]}>
            <Card.Title 
              title="📊 Resumo por Categoria" 
              titleStyle={{
                fontSize: 18,
                fontWeight: '700',
                color: '#1E293B'
              }}
              left={(props) => (
                <View style={{
                  backgroundColor: theme.colors.primary + '15',
                  borderRadius: 10,
                  width: 40,
                  height: 40,
                  justifyContent: 'center',
                  alignItems: 'center'
                }}>
                  <Ionicons name="pie-chart" size={20} color={theme.colors.primary} />
                </View>
              )}
            />
            <Card.Content style={{ paddingTop: 0 }}>
              {Object.entries(stats?.categoryCounts || {}).map(([category, count], index) => (
                <View 
                  key={category} 
                  style={[
                    styles.categoryItem,
                    {
                      flexDirection: 'row',
                      alignItems: 'center',
                      paddingVertical: 12,
                      marginBottom: index < Object.keys(stats?.categoryCounts || {}).length - 1 ? 8 : 0
                    }
                  ]}
                >
                  <View style={[
                    styles.categoryInfo,
                    {
                      flex: 1,
                      marginRight: 12
                    }
                  ]}>
                    <Text style={[
                      styles.categoryName,
                      {
                        fontSize: 14,
                        fontWeight: '600',
                        color: '#1E293B',
                        marginBottom: 2
                      }
                    ]}>
                      {category}
                    </Text>
                    <Text style={[
                      styles.categoryCount,
                      {
                        fontSize: 12,
                        color: '#64748B'
                      }
                    ]}>
                      {count} produto{count > 1 ? 's' : ''}
                    </Text>
                  </View>
                  <View style={[
                    styles.categoryBar,
                    {
                      width: 100,
                      height: 8,
                      backgroundColor: '#F1F5F9',
                      borderRadius: 4,
                      overflow: 'hidden',
                      marginRight: 12
                    }
                  ]}>
                    <View 
                      style={[
                        styles.categoryBarFill, 
                        { 
                          width: `${Math.min((count / (stats?.totalProducts || 1)) * 100, 100)}%`,
                          height: '100%',
                          backgroundColor: `hsl(${index * 60}, 65%, 55%)`,
                          borderRadius: 4
                        }
                      ]} 
                    />
                  </View>
                  <Text style={{
                    fontSize: 12,
                    fontWeight: '600',
                    color: '#475569',
                    minWidth: 35,
                    textAlign: 'right'
                  }}>
                    {Math.round((count / (stats?.totalProducts || 1)) * 100)}%
                  </Text>
                </View>
              ))}
            </Card.Content>
            <Card.Actions style={{ paddingHorizontal: 16, paddingBottom: 16 }}>
              <Button 
                mode="outlined"
                onPress={() => navigation.navigate('Reports')}
                style={{
                  borderColor: theme.colors.primary,
                  borderRadius: 12,
                  paddingVertical: 2
                }}
                labelStyle={{
                  fontSize: 13,
                  fontWeight: '600',
                  color: theme.colors.primary
                }}
                icon={({ color, size }) => (
                  <Ionicons name="bar-chart" size={16} color={theme.colors.primary} />
                )}
              >
                Ver Relatório Completo
              </Button>
            </Card.Actions>
          </Card>
        )}

        {/* Insights de IA - Movido para o final */}
        <Card style={[
          styles.aiCard, 
          { 
            marginHorizontal: 16, 
            marginVertical: 8, 
            marginBottom: 24,
            borderRadius: 16,
            elevation: 4,
            shadowColor: '#4F46E5',
            shadowOffset: { width: 0, height: 3 },
            shadowOpacity: 0.12,
            shadowRadius: 10,
            backgroundColor: '#FAFAFA',
            borderWidth: 1,
            borderColor: '#E0E7FF'
          }
        ]}>
          <Card.Title 
            title="🤖 Insights Inteligentes" 
            subtitle="Análise automática do seu estoque"
            titleStyle={{
              fontSize: 18,
              fontWeight: '700',
              color: '#1E293B'
            }}
            subtitleStyle={{
              fontSize: 13,
              color: '#64748B'
            }}
            left={(props) => (
              <View style={{
                backgroundColor: '#4F46E515',
                borderRadius: 10,
                width: 40,
                height: 40,
                justifyContent: 'center',
                alignItems: 'center',
                borderWidth: 2,
                borderColor: '#4F46E530'
              }}>
                <Ionicons name="bulb" size={20} color="#4F46E5" />
              </View>
            )}
          />
          <Card.Content style={{ paddingTop: 0 }}>
            {aiLoading ? (
              <View style={[
                styles.aiLoadingContainer,
                {
                  alignItems: 'center',
                  justifyContent: 'center',
                  paddingVertical: 32
                }
              ]}>
                <View style={{
                  backgroundColor: '#4F46E510',
                  borderRadius: 20,
                  width: 60,
                  height: 60,
                  justifyContent: 'center',
                  alignItems: 'center',
                  marginBottom: 16
                }}>
                  <ActivityIndicator size="small" color="#4F46E5" />
                </View>
                <Text style={[
                  styles.loadingText,
                  {
                    fontSize: 14,
                    color: '#1E293B',
                    textAlign: 'center',
                    fontWeight: '600',
                    marginBottom: 4
                  }
                ]}>
                  Gerando insights inteligentes...
                </Text>
                <Text style={[
                  styles.loadingSubtext,
                  {
                    fontSize: 12,
                    color: '#64748B',
                    textAlign: 'center'
                  }
                ]}>
                  Analisando padrões do seu estoque
                </Text>
              </View>
            ) : aiInsights ? (
              <View style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 12,
                padding: 16,
                marginVertical: 8,
                borderWidth: 1,
                borderColor: '#E2E8F0'
              }}>
                <MarkdownText text={aiInsights} />
              </View>
            ) : (
              <View style={[
                styles.emptyAiContainer,
                {
                  alignItems: 'center',
                  justifyContent: 'center',
                  paddingVertical: 32
                }
              ]}>
                <View style={{
                  backgroundColor: '#F1F5F9',
                  borderRadius: 20,
                  width: 60,
                  height: 60,
                  justifyContent: 'center',
                  alignItems: 'center',
                  marginBottom: 16
                }}>
                  <Ionicons name="bulb-outline" size={32} color="#94A3B8" />
                </View>
                <Text style={[
                  styles.emptyAiText,
                  {
                    fontSize: 14,
                    color: '#64748B',
                    textAlign: 'center',
                    marginBottom: 4
                  }
                ]}>
                  Insights serão gerados automaticamente
                </Text>
                <Text style={{
                  fontSize: 12,
                  color: '#94A3B8',
                  textAlign: 'center',
                  marginBottom: 16
                }}>
                  Clique em "Gerar Agora" para análise imediata
                </Text>
                <Button 
                  mode="contained"
                  onPress={loadAIInsights}
                  style={{
                    backgroundColor: '#4F46E5',
                    borderRadius: 12,
                    paddingVertical: 2
                  }}
                  labelStyle={{
                    fontSize: 13,
                    fontWeight: '600',
                    color: '#FFFFFF'
                  }}
                  icon={({ color, size }) => (
                    <Ionicons name="refresh" size={16} color="#FFFFFF" />
                  )}
                >
                  Gerar Agora
                </Button>
              </View>
            )}
          </Card.Content>
          <Card.Actions style={{ 
            paddingHorizontal: 16, 
            paddingBottom: 16,
            justifyContent: 'space-between'
          }}>
            <Button 
              icon={() => <Ionicons name="refresh" size={16} color={theme.colors.primary} />}
              onPress={loadAIInsights}
              disabled={aiLoading}
              mode="outlined"
              style={{
                borderColor: theme.colors.primary,
                borderRadius: 12,
                paddingVertical: 2
              }}
              labelStyle={{
                fontSize: 13,
                fontWeight: '600',
                color: theme.colors.primary
              }}
            >
              Atualizar
            </Button>
            <Button 
              icon={() => <Ionicons name="hardware-chip" size={16} color="#FFF" />}
              onPress={() => navigation.navigate('AIAnalysis')}
              mode="contained"
              style={{
                backgroundColor: '#4F46E5',
                borderRadius: 12,
                paddingVertical: 2
              }}
              labelStyle={{
                fontSize: 13,
                fontWeight: '600',
                color: '#FFFFFF'
              }}
            >
              Análise Completa
            </Button>
          </Card.Actions>
        </Card>
      </ScrollView>
    </View>
  );
};