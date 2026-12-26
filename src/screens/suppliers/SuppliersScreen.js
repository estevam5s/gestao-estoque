import React, { useState, useEffect, useCallback } from 'react';
import { View, ScrollView, RefreshControl, Alert, TouchableOpacity } from 'react-native';
import { Card, Text, Button, ActivityIndicator, FAB, Chip, Searchbar } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { AppHeader } from '../../components/common/AppHeader';
import { useApp } from '../../context/AppContext';
import { supplierService } from '../../services/supplierService';
import { theme } from '../../constants/theme';
import { styles } from '../../styles/styles';

export const SuppliersScreen = ({ navigation, route }) => {
  const { user } = useApp();
  
  // Função temporária para hasPermission até ser implementada
  const hasPermission = (permission) => true;
  const [suppliers, setSuppliers] = useState([]);
  const [filteredSuppliers, setFilteredSuppliers] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      // Tentar buscar fornecedores do banco
      const result = await supplierService.getSuppliers();
      if (result.success) {
        setSuppliers(result.suppliers);
        setFilteredSuppliers(result.suppliers);
      } else {
        // fallback para mock local
        const mockSuppliers = [
          {
            id: '1',
            name: 'Distribuidora Alimentos Ltda',
            contact: 'João Silva',
            phone: '(11) 98765-4321',
            email: 'contato@distribuidora.com.br',
            address: 'Rua das Flores, 123 - São Paulo, SP',
            category: 'Alimentos Secos',
            status: 'active',
            lastOrder: '2024-09-01',
            productsCount: 15
          },
          {
            id: '2',
            name: 'Bebidas & Cia',
            contact: 'Maria Santos',
            phone: '(11) 91234-5678',
            email: 'vendas@bebidasecia.com.br',
            address: 'Av. Principal, 456 - São Paulo, SP',
            category: 'Bebidas',
            status: 'active',
            lastOrder: '2024-08-28',
            productsCount: 8
          },
          {
            id: '3',
            name: 'Limpeza Total Produtos',
            contact: 'Carlos Oliveira',
            phone: '(11) 95555-5555',
            email: 'carlos@limpezatotal.com.br',
            address: 'Rua da Limpeza, 789 - São Paulo, SP',
            category: 'Produtos de Limpeza',
            status: 'inactive',
            lastOrder: '2024-07-15',
            productsCount: 6
          }
        ];

        setSuppliers(mockSuppliers);
        setFilteredSuppliers(mockSuppliers);
      }

    } catch (error) {
      console.error('Erro ao carregar fornecedores:', error);
      Alert.alert('Erro', 'Não foi possível carregar os fornecedores');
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

  // Recarregar quando a rota recebê um param `refresh` (ex: após criar/editar/excluir)
  useEffect(() => {
    if (route?.params?.refresh) {
      loadData();
      // opcional: limpar o param para evitar recarregamentos adicionais
      try {
        navigation.setParams({ refresh: null });
      } catch (e) {
        // ignore se não suportado
      }
    }
  }, [route?.params?.refresh]);

  const onRefresh = () => loadData(true);

  const handleSearch = (query) => {
    setSearchQuery(query);
    if (query === '') {
      setFilteredSuppliers(suppliers);
    } else {
      const q = query.toLowerCase();
      const filtered = suppliers.filter(supplier =>
        (supplier.name || '').toLowerCase().includes(q) ||
        (supplier.contact || '').toLowerCase().includes(q) ||
        (supplier.category || '').toLowerCase().includes(q)
      );
      setFilteredSuppliers(filtered);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
        return '#4CAF50';
      case 'inactive':
        return '#F44336';
      default:
        return '#9E9E9E';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'active':
        return 'Ativo';
      case 'inactive':
        return 'Inativo';
      default:
        return 'Desconhecido';
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR');
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <AppHeader title="Fornecedores" showBackButton navigation={navigation} />
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <AppHeader title="Fornecedores" showBackButton navigation={navigation} />
      
      <View style={styles.content}>
        <Searchbar
          placeholder="Buscar fornecedores..."
          onChangeText={handleSearch}
          value={searchQuery}
          style={styles.searchBar}
        />

        <ScrollView
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        >
          {filteredSuppliers.length === 0 ? (
            <Card style={styles.card}>
              <Card.Content style={styles.centered}>
                <Ionicons name="business-outline" size={48} color={theme.colors.disabled} />
                <Text style={styles.emptyText}>
                  {searchQuery ? 'Nenhum fornecedor encontrado' : 'Nenhum fornecedor cadastrado'}
                </Text>
              </Card.Content>
            </Card>
          ) : (
            filteredSuppliers.map((supplier) => (
              <Card key={supplier.id} style={styles.card}>
                <TouchableOpacity
                  onPress={() => navigation.navigate('SupplierDetails', { supplierId: supplier.id })}
                >
                  <Card.Content>
                    <View style={styles.supplierHeader}>
                      <View style={styles.supplierInfo}>
                        <Text style={styles.supplierName}>{supplier.name}</Text>
                        <Text style={styles.supplierContact}>{supplier.contact}</Text>
                      </View>
                      <Chip 
                        mode="outlined"
                        textStyle={{ color: getStatusColor(supplier.status) }}
                      >
                        {getStatusText(supplier.status)}
                      </Chip>
                    </View>
                    
                    <View style={styles.supplierDetails}>
                      <View style={styles.supplierRow}>
                        <Ionicons name="call" size={16} color={theme.colors.disabled} />
                        <Text style={styles.supplierText}>{supplier.phone}</Text>
                      </View>
                      
                      <View style={styles.supplierRow}>
                        <Ionicons name="mail" size={16} color={theme.colors.disabled} />
                        <Text style={styles.supplierText}>{supplier.email}</Text>
                      </View>
                      
                      <View style={styles.supplierRow}>
                        <Ionicons name="location" size={16} color={theme.colors.disabled} />
                        <Text style={styles.supplierText} numberOfLines={1}>
                          {supplier.address}
                        </Text>
                      </View>
                      
                      <View style={styles.supplierRow}>
                        <Ionicons name="pricetag" size={16} color={theme.colors.disabled} />
                        <Text style={styles.supplierText}>{supplier.category}</Text>
                      </View>
                      
                      <View style={styles.supplierFooter}>
                        <Text style={styles.supplierMeta}>
                          {supplier.productsCount} produtos • Último pedido: {formatDate(supplier.lastOrder)}
                        </Text>
                      </View>
                    </View>
                  </Card.Content>
                </TouchableOpacity>
              </Card>
            ))
          )}
        </ScrollView>
      </View>

      {hasPermission('create_suppliers') && (
        <FAB
          icon="plus"
          style={styles.fab}
          onPress={() => navigation.navigate('AddSupplier')}
        />
      )}
    </View>
  );
};