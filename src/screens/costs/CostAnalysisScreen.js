import React, { useState, useEffect, useCallback } from 'react';
import { View, ScrollView, RefreshControl, Alert, Dimensions } from 'react-native';
import { Card, Text, ActivityIndicator, Chip, SegmentedButtons } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { LineChart, PieChart } from 'react-native-chart-kit';
import { AppHeader } from '../../components/common/AppHeader';
import { StatCard } from '../../components/common/StatCard';
import { useApp } from '../../context/AppContext';
import { theme } from '../../constants/theme';
import { styles } from '../../styles/styles';

const screenWidth = Dimensions.get('window').width;

export const CostAnalysisScreen = ({ navigation }) => {
  const { user } = useApp();
  const [period, setPeriod] = useState('month');
  const [costData, setCostData] = useState({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      // Dados mockados de análise de custos
      const mockCostData = {
        summary: {
          totalCosts: 12450.00,
          totalRevenue: 18750.00,
          netProfit: 6300.00,
          profitMargin: 33.6,
          avgDailyCost: 415.00
        },
        costsByCategory: [
          {
            name: 'Alimentos',
            cost: 7500.00,
            percentage: 60.24,
            color: '#FF6B6B',
            legendFontColor: '#7F7F7F'
          },
          {
            name: 'Bebidas',
            cost: 2250.00,
            percentage: 18.07,
            color: '#4ECDC4',
            legendFontColor: '#7F7F7F'
          },
          {
            name: 'Limpeza',
            cost: 1350.00,
            percentage: 10.84,
            color: '#45B7D1',
            legendFontColor: '#7F7F7F'
          },
          {
            name: 'Descartáveis',
            cost: 900.00,
            percentage: 7.23,
            color: '#96CEB4',
            legendFontColor: '#7F7F7F'
          },
          {
            name: 'Outros',
            cost: 450.00,
            percentage: 3.61,
            color: '#FECA57',
            legendFontColor: '#7F7F7F'
          }
        ],
        monthlyTrend: {
          labels: ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun'],
          datasets: [
            {
              data: [10200, 11500, 9800, 12100, 11800, 12450],
              color: (opacity = 1) => `rgba(255, 107, 107, ${opacity})`,
              strokeWidth: 2
            }
          ]
        },
        topExpenses: [
          { item: 'Carne Bovina', cost: 2500.00, category: 'Alimentos', percentage: 20.08 },
          { item: 'Frango', cost: 1800.00, category: 'Alimentos', percentage: 14.46 },
          { item: 'Refrigerantes', cost: 1200.00, category: 'Bebidas', percentage: 9.64 },
          { item: 'Verduras e Legumes', cost: 950.00, category: 'Alimentos', percentage: 7.63 },
          { item: 'Produtos de Limpeza', cost: 800.00, category: 'Limpeza', percentage: 6.43 }
        ]
      };

      setCostData(mockCostData);

    } catch (error) {
      console.error('Erro ao carregar análise de custos:', error);
      Alert.alert('Erro', 'Não foi possível carregar a análise de custos');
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

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const chartConfig = {
    backgroundGradientFrom: '#ffffff',
    backgroundGradientTo: '#ffffff',
    color: (opacity = 1) => `rgba(0, 119, 182, ${opacity})`,
    strokeWidth: 2,
    barPercentage: 0.5,
    useShadowColorFromDataset: false
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <AppHeader title="Análise de Custos" showBackButton navigation={navigation} />
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <AppHeader title="Análise de Custos" showBackButton navigation={navigation} />
      
      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Período */}
        <Card style={styles.card}>
          <Card.Content>
            <Text style={styles.cardTitle}>Período de Análise</Text>
            <SegmentedButtons
              value={period}
              onValueChange={setPeriod}
              buttons={[
                {
                  value: 'week',
                  label: 'Semana'
                },
                {
                  value: 'month',
                  label: 'Mês'
                },
                {
                  value: 'year',
                  label: 'Ano'
                }
              ]}
            />
          </Card.Content>
        </Card>

        {/* Resumo Financeiro */}
        <View style={styles.statsContainer}>
          <StatCard
            title="Custos Totais"
            value={formatCurrency(costData.summary?.totalCosts)}
            icon="trending-down"
            color="#FF6B6B"
          />
          <StatCard
            title="Receita Total"
            value={formatCurrency(costData.summary?.totalRevenue)}
            icon="trending-up"
            color="#4CAF50"
          />
        </View>

        <View style={styles.statsContainer}>
          <StatCard
            title="Lucro Líquido"
            value={formatCurrency(costData.summary?.netProfit)}
            icon="cash"
            color="#2196F3"
          />
          <StatCard
            title="Margem de Lucro"
            value={`${costData.summary?.profitMargin}%`}
            icon="percent-outline"
            color="#FF9800"
          />
        </View>

        {/* Gráfico de Tendência Mensal */}
        <Card style={styles.card}>
          <Card.Content>
            <Text style={styles.cardTitle}>Tendência de Custos (6 meses)</Text>
            <LineChart
              data={costData.monthlyTrend}
              width={screenWidth - 60}
              height={220}
              chartConfig={chartConfig}
              bezier
              style={{
                marginVertical: 8,
                borderRadius: 16
              }}
            />
          </Card.Content>
        </Card>

        {/* Distribuição de Custos por Categoria */}
        <Card style={styles.card}>
          <Card.Content>
            <Text style={styles.cardTitle}>Custos por Categoria</Text>
            <PieChart
              data={costData.costsByCategory}
              width={screenWidth - 60}
              height={220}
              chartConfig={chartConfig}
              accessor="cost"
              backgroundColor="transparent"
              paddingLeft="15"
              absolute
            />
            <View style={styles.categoryLegend}>
              {costData.costsByCategory?.map((category, index) => (
                <View key={index} style={styles.categoryItem}>
                  <View style={[styles.categoryColor, { backgroundColor: category.color }]} />
                  <View style={styles.categoryInfo}>
                    <Text style={styles.categoryName}>{category.name}</Text>
                    <Text style={styles.categoryValue}>
                      {formatCurrency(category.cost)} ({category.percentage.toFixed(1)}%)
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          </Card.Content>
        </Card>

        {/* Top 5 Maiores Gastos */}
        <Card style={styles.card}>
          <Card.Content>
            <Text style={styles.cardTitle}>Maiores Gastos</Text>
            {costData.topExpenses?.map((expense, index) => (
              <View key={index} style={styles.expenseItem}>
                <View style={styles.expenseRank}>
                  <Text style={styles.rankNumber}>{index + 1}</Text>
                </View>
                <View style={styles.expenseInfo}>
                  <Text style={styles.expenseName}>{expense.item}</Text>
                  <Text style={styles.expenseCategory}>{expense.category}</Text>
                </View>
                <View style={styles.expenseValue}>
                  <Text style={styles.expenseCost}>{formatCurrency(expense.cost)}</Text>
                  <Text style={styles.expensePercentage}>
                    {expense.percentage.toFixed(1)}% do total
                  </Text>
                </View>
              </View>
            ))}
          </Card.Content>
        </Card>

        {/* Insights e Recomendações */}
        <Card style={styles.card}>
          <Card.Content>
            <Text style={styles.cardTitle}>Insights e Recomendações</Text>
            
            <View style={styles.insightItem}>
              <Ionicons name="trending-up" size={24} color="#4CAF50" />
              <View style={styles.insightContent}>
                <Text style={styles.insightTitle}>Margem de Lucro Saudável</Text>
                <Text style={styles.insightText}>
                  Sua margem de lucro de {costData.summary?.profitMargin}% está acima da média do setor (25-30%).
                </Text>
              </View>
            </View>

            <View style={styles.insightItem}>
              <Ionicons name="warning" size={24} color="#FF9800" />
              <View style={styles.insightContent}>
                <Text style={styles.insightTitle}>Alto Custo de Carnes</Text>
                <Text style={styles.insightText}>
                  Produtos cárneos representam 34,54% dos custos. Considere negociar melhores preços com fornecedores.
                </Text>
              </View>
            </View>

            <View style={styles.insightItem}>
              <Ionicons name="bulb" size={24} color="#2196F3" />
              <View style={styles.insightContent}>
                <Text style={styles.insightTitle}>Oportunidade de Economia</Text>
                <Text style={styles.insightText}>
                  Revise os custos de produtos de limpeza. Uma redução de 10% economizaria R$ 135/mês.
                </Text>
              </View>
            </View>
          </Card.Content>
        </Card>
      </ScrollView>
    </View>
  );
};