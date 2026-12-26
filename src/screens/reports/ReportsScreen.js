import React, { useState, useEffect } from 'react';
import { View, ScrollView, Text, Dimensions, TouchableOpacity, RefreshControl, useWindowDimensions } from 'react-native';
import { Card, ActivityIndicator, Button, Chip, Divider } from 'react-native-paper';
import { BarChart, LineChart, PieChart, ProgressChart } from 'react-native-chart-kit';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { AppHeader } from '../../components/common/AppHeader';
import { StatCard } from '../../components/common/StatCard';
import { useApp } from '../../context/AppContext';
import { theme } from '../../constants/theme';
import { styles } from '../../styles/styles';
import { getResponsiveValue, isSmallScreen, RESPONSIVE_SPACING, RESPONSIVE_FONT_SIZES } from '../../constants/responsive';

const { width } = Dimensions.get('window');

export const ReportsScreen = ({ navigation }) => {
  const { products, movements, productService, movementService } = useApp();
  const { width: screenWidth } = useWindowDimensions();
  const isSmallScreenDevice = isSmallScreen();
  const [stats, setStats] = useState(null);
  const [movementStats, setMovementStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState('7d');
  
  useEffect(() => {
    loadReportData();
  }, [selectedPeriod]);
  
  const onRefresh = () => {
    loadReportData(true);
  };

  const loadReportData = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      
      // Calcular datas baseadas no período selecionado
      const endDate = new Date();
      const startDate = new Date();
      switch (selectedPeriod) {
        case '7d':
          startDate.setDate(endDate.getDate() - 7);
          break;
        case '30d':
          startDate.setDate(endDate.getDate() - 30);
          break;
        case '90d':
          startDate.setDate(endDate.getDate() - 90);
          break;
        default:
          startDate.setDate(endDate.getDate() - 7);
      }
      
      // Carregar estatísticas de produtos
      const { success, stats: productStats } = await productService.getProductStats();
      if (success) {
        setStats(productStats);
      }
      
      // Carregar estatísticas de movimentações
      const { success: movSuccess, stats: movStats } = await movementService.getMovementStats(
        startDate.toISOString().split('T')[0], 
        endDate.toISOString().split('T')[0]
      );
      if (movSuccess) {
        setMovementStats(movStats);
      }
    } catch (error) {
      console.error('Erro ao carregar dados do relatório:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  if (loading || !stats) {
    return (
      <View style={[styles.screenContainer, { backgroundColor: '#F1F5F9' }]}>
        <AppHeader navigation={navigation} title="Relatórios" showBack />
        <LinearGradient
          colors={['#667eea', '#764ba2']}
          style={{
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center'
          }}
        >
          <View style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 20,
            padding: 40,
            alignItems: 'center',
            elevation: 8,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 10
          }}>
            <MaterialCommunityIcons 
              name="chart-line" 
              size={60} 
              color={theme.colors.primary} 
              style={{ marginBottom: 20 }}
            />
            <ActivityIndicator size="large" color={theme.colors.primary} style={{ marginBottom: 16 }} />
            <Text style={[
              styles.loadingText,
              {
                fontSize: 18,
                fontWeight: '600',
                color: '#1E293B',
                marginBottom: 8
              }
            ]}>Carregando relatórios...</Text>
            <Text style={{
              fontSize: 14,
              color: '#64748B',
              textAlign: 'center'
            }}>Analisando dados do seu negócio</Text>
          </View>
        </LinearGradient>
      </View>
    );
  }

  // Dados para gráfico de categorias (com verificação de segurança)
  const categoryEntries = Object.entries(stats.categoryCounts || {});
  const hasCategories = categoryEntries.length > 0;
  
  const chartData = hasCategories ? {
    labels: categoryEntries.slice(0, 6).map(([key]) => key.slice(0, 8)), // Primeiras 6 categorias, nomes curtos
    datasets: [{
      data: categoryEntries.slice(0, 6).map(([, value]) => value || 0),
      color: (opacity = 1) => `rgba(102, 126, 234, ${opacity})`,
      strokeWidth: 2
    }]
  } : {
    labels: ['Sem dados'],
    datasets: [{ data: [0] }]
  };
  
  // Dados para gráfico de pizza das categorias
  const pieData = hasCategories ? categoryEntries.slice(0, 5).map(([key, value], index) => {
    const colors = ['#667eea', '#764ba2', '#f093fb', '#4facfe', '#43e97b'];
    return {
      name: key.slice(0, 10),
      population: value || 0,
      color: colors[index % colors.length],
      legendFontColor: '#1E293B',
      legendFontSize: 12
    };
  }) : [];
  
  // Dados de progresso de estoque
  const stockProgress = {
    labels: ['Estoque', 'Vendas', 'Perdas'],
    data: [
      (stats.totalProducts > 0 ? (stats.totalProducts - (stats.lowStockCount || 0)) / stats.totalProducts : 0),
      (movementStats?.totalMovements > 0 ? (movementStats?.saidas || 0) / movementStats.totalMovements : 0),
      (movementStats?.totalMovements > 0 ? (movementStats?.perdas || 0) / movementStats.totalMovements : 0)
    ]
  };
  
  // Dados para gráfico de movimentações dos últimos 7 dias (com verificação de segurança)
  const last7Days = [];
  const today = new Date();
  for (let i = 6; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(today.getDate() - i);
    last7Days.push({
      date: date.toISOString().split('T')[0],
      label: date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })
    });
  }
  
  const movementData = {
    labels: last7Days.map(day => day.label),
    datasets: [{
      data: last7Days.map(day => {
        const dayMovements = (movements || []).filter(movement => 
          movement.created_at && movement.created_at.startsWith(day.date)
        );
        return dayMovements.length;
      })
    }]
  };
  
  const chartConfig = {
    backgroundColor: '#FFFFFF',
    backgroundGradientFrom: '#F8FAFC',
    backgroundGradientTo: '#FFFFFF',
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(102, 126, 234, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(30, 41, 59, ${opacity})`,
    style: {
      borderRadius: 16
    },
    propsForDots: {
      r: "6",
      strokeWidth: "2",
      stroke: "#667eea"
    },
    propsForBackgroundLines: {
      strokeDasharray: "",
      stroke: "rgba(148, 163, 184, 0.3)",
      strokeWidth: 1
    }
  };
  
  const gradientChartConfig = {
    ...chartConfig,
    backgroundGradientFrom: '#667eea',
    backgroundGradientTo: '#764ba2',
    color: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`
  };
  
  // Calcular métricas adicionais
  const totalStockValue = stats.totalStockValue || 0;
  const averageProductValue = stats.totalProducts > 0 ? totalStockValue / stats.totalProducts : 0;
  const stockHealth = stats.totalProducts > 0 ? ((stats.totalProducts - (stats.lowStockCount || 0)) / stats.totalProducts * 100) : 100;
  const recentMovements = (movementStats?.totalMovements || 0);
  const movementGrowth = recentMovements > 0 ? ((movementStats?.saidas || 0) / recentMovements * 100) : 0;
  
  return (
    <View style={[styles.screenContainer, { backgroundColor: '#F1F5F9' }]}>
      <AppHeader navigation={navigation} title="Relatórios" showBack />
      
      <ScrollView 
        style={[styles.reportsContent, { backgroundColor: 'transparent' }]}
        contentContainerStyle={{ paddingBottom: 30 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[theme.colors.primary]}
            tintColor={theme.colors.primary}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Header com seletor de período */}
        <Card style={[
          styles.reportsCard,
          {
            borderRadius: 16,
            elevation: 4,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 8,
            backgroundColor: '#FFFFFF',
            marginHorizontal: 16,
            marginVertical: 8
          }
        ]}>
          <Card.Content style={{ padding: 20 }}>
            <View style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 16
            }}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <MaterialCommunityIcons 
                  name="chart-timeline-variant" 
                  size={28} 
                  color={theme.colors.primary} 
                  style={{ marginRight: 12 }}
                />
                <View>
                  <Text style={{
                    fontSize: 24,
                    fontWeight: '700',
                    color: '#1E293B',
                    marginBottom: 4
                  }}>Dashboard Analítico</Text>
                  <Text style={{
                    fontSize: 14,
                    color: '#64748B'
                  }}>Insights do seu negócio</Text>
                </View>
              </View>
              <TouchableOpacity
                onPress={onRefresh}
                style={{
                  backgroundColor: theme.colors.primary + '20',
                  padding: 10,
                  borderRadius: 12
                }}
              >
                <MaterialCommunityIcons 
                  name="refresh" 
                  size={20} 
                  color={theme.colors.primary} 
                />
              </TouchableOpacity>
            </View>
            
            <View style={{
              flexDirection: 'row',
              justifyContent: 'space-around'
            }}>
              {['7d', '30d', '90d'].map(period => (
                <TouchableOpacity
                  key={period}
                  onPress={() => setSelectedPeriod(period)}
                  style={{
                    paddingHorizontal: 16,
                    paddingVertical: 8,
                    borderRadius: 20,
                    backgroundColor: selectedPeriod === period ? theme.colors.primary : '#F1F5F9',
                    elevation: selectedPeriod === period ? 2 : 0
                  }}
                >
                  <Text style={{
                    color: selectedPeriod === period ? '#FFFFFF' : '#64748B',
                    fontWeight: selectedPeriod === period ? '600' : '500',
                    fontSize: 12
                  }}>
                    {period === '7d' ? 'Últimos 7 dias' : 
                     period === '30d' ? 'Últimos 30 dias' : 'Últimos 90 dias'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </Card.Content>
        </Card>
        {/* KPIs principais */}
        <View style={{
          flexDirection: isSmallScreenDevice ? 'column' : 'row',
          flexWrap: 'wrap',
          paddingHorizontal: getResponsiveValue({ small: 12, medium: 14, large: 16, extraLarge: 20 }),
          gap: getResponsiveValue({ small: 8, medium: 10, large: 12, extraLarge: 16 })
        }}>
          <Card style={{
            flex: isSmallScreenDevice ? 0 : 1,
            width: isSmallScreenDevice ? '100%' : 'auto',
            minWidth: isSmallScreenDevice ? '100%' : '45%',
            borderRadius: 16,
            elevation: 4,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 8
          }}>
            <LinearGradient
              colors={['#667eea', '#764ba2']}
              style={{
                borderRadius: 16,
                padding: 20
              }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <View style={{ flex: 1 }}>
                  <Text style={{
                    color: '#FFFFFF',
                    fontSize: 28,
                    fontWeight: '700',
                    marginBottom: 4
                  }}>{stats.totalProducts || 0}</Text>
                  <Text style={{
                    color: 'rgba(255, 255, 255, 0.9)',
                    fontSize: 14,
                    fontWeight: '500'
                  }}>Total de Produtos</Text>
                </View>
                <MaterialCommunityIcons name="cube-outline" size={36} color="rgba(255, 255, 255, 0.8)" />
              </View>
            </LinearGradient>
          </Card>
          
          <Card style={{
            flex: isSmallScreenDevice ? 0 : 1,
            width: isSmallScreenDevice ? '100%' : 'auto',
            minWidth: isSmallScreenDevice ? '100%' : '45%',
            borderRadius: 16,
            elevation: 4,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 8
          }}>
            <LinearGradient
              colors={['#4facfe', '#00f2fe']}
              style={{
                borderRadius: 16,
                padding: 20
              }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <View style={{ flex: 1 }}>
                  <Text style={{
                    color: '#FFFFFF',
                    fontSize: 20,
                    fontWeight: '700',
                    marginBottom: 4
                  }}>R$ {totalStockValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</Text>
                  <Text style={{
                    color: 'rgba(255, 255, 255, 0.9)',
                    fontSize: 14,
                    fontWeight: '500'
                  }}>Valor Total</Text>
                </View>
                <MaterialCommunityIcons name="cash-multiple" size={36} color="rgba(255, 255, 255, 0.8)" />
              </View>
            </LinearGradient>
          </Card>
          
          <Card style={{
            flex: isSmallScreenDevice ? 0 : 1,
            width: isSmallScreenDevice ? '100%' : 'auto',
            minWidth: isSmallScreenDevice ? '100%' : '45%',
            borderRadius: 16,
            elevation: 4,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 8
          }}>
            <LinearGradient
              colors={stockHealth > 80 ? ['#43e97b', '#38f9d7'] : stockHealth > 60 ? ['#f093fb', '#f5576c'] : ['#ff6b6b', '#ee5a52']}
              style={{
                borderRadius: 16,
                padding: 20
              }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <View style={{ flex: 1 }}>
                  <Text style={{
                    color: '#FFFFFF',
                    fontSize: 28,
                    fontWeight: '700',
                    marginBottom: 4
                  }}>{Math.round(stockHealth)}%</Text>
                  <Text style={{
                    color: 'rgba(255, 255, 255, 0.9)',
                    fontSize: 14,
                    fontWeight: '500'
                  }}>Saúde do Estoque</Text>
                </View>
                <MaterialCommunityIcons name="heart-pulse" size={36} color="rgba(255, 255, 255, 0.8)" />
              </View>
            </LinearGradient>
          </Card>
          
          <Card style={{
            flex: isSmallScreenDevice ? 0 : 1,
            width: isSmallScreenDevice ? '100%' : 'auto',
            minWidth: isSmallScreenDevice ? '100%' : '45%',
            borderRadius: 16,
            elevation: 4,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 8
          }}>
            <LinearGradient
              colors={['#fa709a', '#fee140']}
              style={{
                borderRadius: 16,
                padding: 20
              }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <View style={{ flex: 1 }}>
                  <Text style={{
                    color: '#FFFFFF',
                    fontSize: 28,
                    fontWeight: '700',
                    marginBottom: 4
                  }}>{recentMovements}</Text>
                  <Text style={{
                    color: 'rgba(255, 255, 255, 0.9)',
                    fontSize: 14,
                    fontWeight: '500'
                  }}>Movimentações</Text>
                </View>
                <MaterialCommunityIcons name="swap-horizontal" size={36} color="rgba(255, 255, 255, 0.8)" />
              </View>
            </LinearGradient>
          </Card>
        </View>
        
        {/* Métricas adicionais */}
        <Card style={{
          marginHorizontal: 16,
          marginVertical: 12,
          borderRadius: 16,
          elevation: 4,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 8
        }}>
          <Card.Content style={{ padding: 20 }}>
            <View style={{
              flexDirection: 'row',
              alignItems: 'center',
              marginBottom: 16
            }}>
              <MaterialCommunityIcons 
                name="finance" 
                size={24} 
                color={theme.colors.primary} 
                style={{ marginRight: 12 }}
              />
              <Text style={{
                fontSize: 18,
                fontWeight: '700',
                color: '#1E293B'
              }}>Métricas de Performance</Text>
            </View>
            
            <View style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              marginBottom: 16
            }}>
              <View style={{ alignItems: 'center', flex: 1 }}>
                <Text style={{
                  fontSize: 20,
                  fontWeight: '700',
                  color: theme.colors.primary
                }}>R$ {averageProductValue.toFixed(2)}</Text>
                <Text style={{
                  fontSize: 12,
                  color: '#64748B',
                  textAlign: 'center'
                }}>Valor Médio por Produto</Text>
              </View>
              
              <Divider style={{ width: 1, height: '100%' }} />
              
              <View style={{ alignItems: 'center', flex: 1 }}>
                <Text style={{
                  fontSize: 20,
                  fontWeight: '700',
                  color: movementGrowth > 50 ? '#10B981' : '#EF4444'
                }}>{Math.round(movementGrowth)}%</Text>
                <Text style={{
                  fontSize: 12,
                  color: '#64748B',
                  textAlign: 'center'
                }}>Taxa de Saídas</Text>
              </View>
              
              <Divider style={{ width: 1, height: '100%' }} />
              
              <View style={{ alignItems: 'center', flex: 1 }}>
                <Text style={{
                  fontSize: 20,
                  fontWeight: '700',
                  color: stats.lowStockCount > 5 ? '#EF4444' : '#10B981'
                }}>{stats.lowStockCount || 0}</Text>
                <Text style={{
                  fontSize: 12,
                  color: '#64748B',
                  textAlign: 'center'
                }}>Estoque Baixo</Text>
              </View>
            </View>
            
            {/* Barra de progresso de saúde do estoque */}
            <View style={{ marginTop: 16 }}>
              <View style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 8
              }}>
                <Text style={{
                  fontSize: 14,
                  fontWeight: '600',
                  color: '#1E293B'
                }}>Saúde do Estoque</Text>
                <Text style={{
                  fontSize: 14,
                  fontWeight: '600',
                  color: stockHealth > 80 ? '#10B981' : stockHealth > 60 ? '#F59E0B' : '#EF4444'
                }}>{Math.round(stockHealth)}%</Text>
              </View>
              <View style={{
                height: 8,
                backgroundColor: '#E5E7EB',
                borderRadius: 4,
                overflow: 'hidden'
              }}>
                <View style={{
                  height: '100%',
                  width: `${stockHealth}%`,
                  backgroundColor: stockHealth > 80 ? '#10B981' : stockHealth > 60 ? '#F59E0B' : '#EF4444',
                  borderRadius: 4
                }} />
              </View>
            </View>
          </Card.Content>
        </Card>
        
        <Card style={styles.chartCard}>
          <Card.Title title="📊 Produtos por Categoria" />
          <Card.Content>
            {hasCategories ? (
              <BarChart
                data={chartData}
                width={isSmallScreenDevice ? screenWidth - 40 : width - 60}
                height={getResponsiveValue({ small: 180, medium: 200, large: 220, extraLarge: 240 })}
                chartConfig={chartConfig}
                verticalLabelRotation={30}
                showValuesOnTopOfBars
              />
            ) : (
              <View style={styles.noDataContainer}>
                <Text style={styles.noDataText}>Nenhum dado de categoria disponível</Text>
              </View>
            )}
          </Card.Content>
        </Card>
        
        <Card style={styles.chartCard}>
          <Card.Title title="📈 Movimentações - Últimos 7 Dias" />
          <Card.Content>
            <LineChart
              data={movementData}
              width={isSmallScreenDevice ? screenWidth - 40 : width - 60}
              height={getResponsiveValue({ small: 180, medium: 200, large: 220, extraLarge: 240 })}
              chartConfig={chartConfig}
              bezier
            />
          </Card.Content>
        </Card>

        {/* Produtos mais valiosos */}
        {stats.mostValuableProducts && stats.mostValuableProducts.length > 0 && (
          <Card style={styles.chartCard}>
            <Card.Title title="💎 Top 5 Produtos Mais Valiosos" />
            <Card.Content>
              {stats.mostValuableProducts.slice(0, 5).map((product, index) => (
                <View key={product.id} style={styles.topProductItem}>
                  <Text style={styles.topProductRank}>#{index + 1}</Text>
                  <View style={styles.topProductInfo}>
                    <Text style={styles.topProductName}>{product.name}</Text>
                    <Text style={styles.topProductCategory}>{product.category}</Text>
                  </View>
                  <Text style={styles.topProductValue}>
                    R$ {(product.current_stock * (product.sale_price || 0)).toFixed(2)}
                  </Text>
                </View>
              ))}
            </Card.Content>
          </Card>
        )}
        
        <Card style={styles.summaryCard}>
          <Card.Title title="📋 Resumo Detalhado" />
          <Card.Content>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Produtos cadastrados:</Text>
              <Text style={styles.summaryValue}>{stats.totalProducts || 0}</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Valor total do estoque:</Text>
              <Text style={styles.summaryValue}>R$ {(stats.totalStockValue || 0).toFixed(2)}</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Produtos com estoque baixo:</Text>
              <Text style={[styles.summaryValue, { color: '#e74c3c' }]}>
                {stats.lowStockCount || 0}
              </Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Nível médio de estoque:</Text>
              <Text style={styles.summaryValue}>
                {(stats.averageStockLevel || 0).toFixed(1)} unidades
              </Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Categorias diferentes:</Text>
              <Text style={styles.summaryValue}>
                {Object.keys(stats.categoryCounts || {}).length}
              </Text>
            </View>
          </Card.Content>
        </Card>
      </ScrollView>
    </View>
  );
};