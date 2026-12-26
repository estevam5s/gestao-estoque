import React, { useState, useEffect, useCallback } from 'react';
import { View, ScrollView, RefreshControl, Alert } from 'react-native';
import { Card, Text, Button, ActivityIndicator, FAB, Chip } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { AppHeader } from '../../components/common/AppHeader';
import { StatCard } from '../../components/common/StatCard';
import { useApp } from '../../context/AppContext';
import { theme } from '../../constants/theme';
import { styles } from '../../styles/styles';

export const SalesScreen = ({ navigation }) => {
  const { user } = useApp();
  
  // Função temporária para hasPermission até ser implementada
  const hasPermission = (permission) => true;
  const [sales, setSales] = useState([]);
  const [stats, setStats] = useState({
    totalSales: 0,
    todaySales: 0,
    averageTicket: 0,
    topProducts: []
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

      // Carregar vendas recentes (simulado)
      const mockSales = [
        {
          id: '1',
          total: 45.50,
          items: 3,
          customer: 'Mesa 05',
          date: new Date().toISOString(),
          status: 'completed'
        },
        {
          id: '2',
          total: 32.00,
          items: 2,
          customer: 'Balcão',
          date: new Date(Date.now() - 3600000).toISOString(),
          status: 'completed'
        }
      ];

      const mockStats = {
        totalSales: 1250.00,
        todaySales: 380.50,
        averageTicket: 42.30,
        topProducts: [
          { name: 'Arroz Branco', sales: 25 },
          { name: 'Feijão Preto', sales: 20 },
          { name: 'Coca-Cola 350ml', sales: 18 }
        ]
      };

      setSales(mockSales);
      setStats(mockStats);

    } catch (error) {
      console.error('Erro ao carregar vendas:', error);
      Alert.alert('Erro', 'Não foi possível carregar os dados de vendas');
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

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <AppHeader title="Vendas" showBackButton navigation={navigation} />
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <AppHeader title="Vendas" showBackButton navigation={navigation} />
      
      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Estatísticas */}
        <View style={styles.statsContainer}>
          <StatCard
            title="Total do Mês"
            value={formatCurrency(stats.totalSales)}
            icon="trending-up"
            color="#4CAF50"
          />
          <StatCard
            title="Vendas Hoje"
            value={formatCurrency(stats.todaySales)}
            icon="today"
            color="#2196F3"
          />
        </View>

        <View style={styles.statsContainer}>
          <StatCard
            title="Ticket Médio"
            value={formatCurrency(stats.averageTicket)}
            icon="receipt"
            color="#FF9800"
          />
          <StatCard
            title="Total de Vendas"
            value={sales.length.toString()}
            icon="cart"
            color="#9C27B0"
          />
        </View>

        {/* Produtos Mais Vendidos */}
        <Card style={styles.card}>
          <Card.Content>
            <Text style={styles.cardTitle}>Produtos Mais Vendidos</Text>
            {stats.topProducts.map((product, index) => (
              <View key={index} style={styles.topProductItem}>
                <Text style={styles.productName}>{product.name}</Text>
                <Chip mode="outlined">{product.sales} vendas</Chip>
              </View>
            ))}
          </Card.Content>
        </Card>

        {/* Vendas Recentes */}
        <Card style={styles.card}>
          <Card.Content>
            <Text style={styles.cardTitle}>Vendas Recentes</Text>
            {sales.map((sale) => (
              <View key={sale.id} style={styles.saleItem}>
                <View style={styles.saleInfo}>
                  <Text style={styles.saleCustomer}>{sale.customer}</Text>
                  <Text style={styles.saleDate}>{formatDate(sale.date)}</Text>
                  <Text style={styles.saleItems}>{sale.items} itens</Text>
                </View>
                <View style={styles.saleValue}>
                  <Text style={styles.saleTotal}>{formatCurrency(sale.total)}</Text>
                  <Chip 
                    mode="outlined" 
                    textStyle={{ color: '#4CAF50' }}
                  >
                    Concluída
                  </Chip>
                </View>
              </View>
            ))}
          </Card.Content>
        </Card>
      </ScrollView>

      {hasPermission('create_sales') && (
        <FAB
          icon="plus"
          style={styles.fab}
          onPress={() => navigation.navigate('AddSale')}
        />
      )}
    </View>
  );
};