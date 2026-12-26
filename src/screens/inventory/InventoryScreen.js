import React, { useState, useEffect, useCallback } from 'react';
import { View, FlatList, Alert, Image, useWindowDimensions } from 'react-native';
import { Searchbar, Card, Text, Chip, FAB, ActivityIndicator, Button } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { AppHeader } from '../../components/common/AppHeader';
import { ResponsiveContainer, ResponsiveRow } from '../../components/common/ResponsiveView';
import { useApp } from '../../context/AppContext';
import { CATEGORY_LABELS, PRODUCT_CATEGORIES } from '../../config/supabase';
import { theme } from '../../constants/theme';
import { styles } from '../../styles/styles';
import { getResponsiveValue, isSmallScreen, RESPONSIVE_FONT_SIZES } from '../../constants/responsive';

export const InventoryScreen = ({ navigation }) => {
  const { user, products, refreshProducts, hasPermission = () => true } = useApp();
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const categories = [
    { key: 'all', label: 'Todos' },
    ...Object.entries(CATEGORY_LABELS).map(([key, label]) => ({ key, label }))
  ];

  // Carregar produtos
  const loadProducts = async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

  const latest = await refreshProducts();
  // usar lista retornada (evita condição de corrida com state)
  filterProducts(latest ?? products ?? [], searchQuery, selectedCategory);
    } catch (error) {
      console.error('Erro ao carregar produtos:', error);
      Alert.alert('Erro', 'Erro interno do sistema');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Filtrar produtos
  const filterProducts = (productList, search, category) => {
    let filtered = Array.isArray(productList) ? productList : [];

    // Filtrar por categoria (usar tanto category quanto categoria)
    if (category !== 'all') {
      filtered = filtered.filter(product => (product.category || product.categoria) === category);
    }

    // Filtrar por busca (defensivo: garantir strings vazias como fallback)
    if (search && search.trim()) {
      const searchLower = search.toLowerCase();
      filtered = filtered.filter(product => {
        const name = (product.name || product.nome || '').toString().toLowerCase();
        const desc = (product.description || product.descricao || '').toString().toLowerCase();
        const catLabel = (CATEGORY_LABELS[product.category] || CATEGORY_LABELS[product.categoria] || '').toLowerCase();
        return name.includes(searchLower) || desc.includes(searchLower) || catLabel.includes(searchLower);
      });
    }

    setFilteredProducts(filtered);
  };

  // Efeitos
  useFocusEffect(
    useCallback(() => {
      loadProducts();
    }, [selectedCategory])
  );

  useEffect(() => {
    filterProducts(products, searchQuery, selectedCategory);
  }, [searchQuery, selectedCategory, products]);

  // Handlers
  const handleSearch = (query) => {
    setSearchQuery(query);
  };

  const handleCategoryFilter = (category) => {
    setSelectedCategory(category);
  };

  const handleProductPress = (product) => {
    const id = product?.id;
    if (!id) {
      Alert.alert('Erro', 'Produto inválido: id ausente');
      return;
    }
    navigation.navigate('ProductDetails', { productId: id });
  };

  const handleAddProduct = () => {
    if (!hasPermission('create')) {
      Alert.alert('Acesso Negado', 'Você não tem permissão para adicionar produtos');
      return;
    }
    navigation.navigate('AddProduct');
  };

  const handleRefresh = () => {
    loadProducts(true);
  };

  // Renderizar item do produto
  const renderProductItem = ({ item }) => {
    const isLowStock = item.current_stock <= item.min_stock;
    const stockPercentage = item.max_stock ? (item.current_stock / item.max_stock) * 100 : 100;
    
    return (
      <Card 
        style={[
          styles.inventoryCard, 
          { 
            marginBottom: 12,
            borderRadius: 16,
            elevation: 3,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 8,
            backgroundColor: '#FFFFFF'
          },
          isLowStock && { 
            borderLeftColor: '#FF6B6B', 
            borderLeftWidth: 5,
            backgroundColor: '#FFF8F8'
          }
        ]}
        onPress={() => handleProductPress(item)}
      >
        <Card.Content style={[styles.inventoryCardContent, { padding: 16 }]}>
          <View style={[styles.inventoryImageContainer, { marginRight: 16 }]}>
            {item.image_url ? (
              <Image 
                source={{ uri: item.image_url }} 
                style={[
                  styles.inventoryImage, 
                  { 
                    width: 60, 
                    height: 60, 
                    borderRadius: 12,
                    borderWidth: 2,
                    borderColor: isLowStock ? '#FFE6E6' : '#F0F9FF'
                  }
                ]} 
              />
            ) : (
              <View style={[
                styles.inventoryImagePlaceholder,
                { 
                  width: 60, 
                  height: 60, 
                  borderRadius: 12,
                  backgroundColor: isLowStock ? '#FFE6E6' : '#F8FAFC',
                  borderWidth: 2,
                  borderColor: isLowStock ? '#FF6B6B' : '#E2E8F0',
                  elevation: 1
                }
              ]}>
                <MaterialCommunityIcons 
                  name="package-variant" 
                  size={28} 
                  color={isLowStock ? '#FF6B6B' : '#64748B'} 
                />
              </View>
            )}
            {isLowStock && (
              <View style={{
                position: 'absolute',
                top: -4,
                right: -4,
                backgroundColor: '#FF6B6B',
                borderRadius: 10,
                width: 20,
                height: 20,
                justifyContent: 'center',
                alignItems: 'center',
                borderWidth: 2,
                borderColor: '#FFFFFF'
              }}>
                <MaterialCommunityIcons name="alert" size={12} color="#FFFFFF" />
              </View>
            )}
          </View>

          <View style={[styles.inventoryInfo, { flex: 1 }]}>
            <Text style={[
              styles.inventoryName, 
              { 
                fontSize: 17,
                fontWeight: '600',
                color: '#1E293B',
                marginBottom: 4
              }
            ]}>
              {item.name}
            </Text>
            
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
              <MaterialCommunityIcons 
                name="tag" 
                size={14} 
                color="#64748B" 
                style={{ marginRight: 4 }}
              />
              <Text style={[
                styles.inventoryCategory,
                {
                  fontSize: 13,
                  color: '#64748B',
                  fontWeight: '500'
                }
              ]}>
                {CATEGORY_LABELS[item.category] || item.category}
              </Text>
            </View>
            
            <View style={styles.inventoryStockRow}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <MaterialCommunityIcons 
                  name="cube" 
                  size={14} 
                  color={isLowStock ? '#FF6B6B' : '#10B981'} 
                  style={{ marginRight: 4 }}
                />
                <Text style={[
                  styles.inventoryQuantity, 
                  {
                    fontSize: 14,
                    fontWeight: '600',
                    color: isLowStock ? '#FF6B6B' : '#10B981'
                  }
                ]}>
                  {item.current_stock} {item.unit}
                </Text>
              </View>
              
              {isLowStock && (
                <Chip 
                  icon="alert" 
                  style={{
                    backgroundColor: '#FF6B6B',
                    marginLeft: 8,
                    height: 24
                  }}
                  textStyle={{ 
                    color: '#FFFFFF', 
                    fontSize: 10,
                    fontWeight: '600'
                  }}
                  mode="flat"
                  compact
                >
                  Baixo
                </Chip>
              )}
            </View>
            
            {item.max_stock && (
              <View style={{
                marginTop: 8,
                height: 4,
                backgroundColor: '#E2E8F0',
                borderRadius: 2,
                overflow: 'hidden'
              }}>
                <View style={{
                  height: '100%',
                  width: `${Math.min(stockPercentage, 100)}%`,
                  backgroundColor: isLowStock ? '#FF6B6B' : 
                                   stockPercentage < 50 ? '#F59E0B' : '#10B981',
                  borderRadius: 2
                }} />
              </View>
            )}
          </View>

          <View style={[
            styles.inventoryPrice, 
            { 
              alignItems: 'flex-end',
              justifyContent: 'center',
              minWidth: 80
            }
          ]}>
            {item.sale_price && (
              <Text style={[
                styles.inventoryPriceValue,
                {
                  fontSize: 16,
                  fontWeight: '700',
                  color: '#059669',
                  marginBottom: 2
                }
              ]}>
                R$ {item.sale_price.toFixed(2)}
              </Text>
            )}
            <MaterialCommunityIcons 
              name="chevron-right" 
              size={20} 
              color="#94A3B8" 
            />
          </View>
        </Card.Content>
      </Card>
    );
  };

  // Renderizar lista vazia
  const renderEmptyList = () => (
    <View style={[
      styles.centerContainer,
      {
        paddingHorizontal: 32,
        paddingVertical: 64,
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        marginHorizontal: 16,
        marginTop: 32,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8
      }
    ]}>
      <View style={{
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: '#F1F5F9',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 24
      }}>
        <MaterialCommunityIcons 
          name={searchQuery || selectedCategory !== 'all' ? 'magnify-close' : 'package-variant-closed'} 
          size={48} 
          color="#64748B" 
        />
      </View>
      <Text style={[
        styles.errorText,
        {
          fontSize: 18,
          fontWeight: '600',
          color: '#334155',
          textAlign: 'center',
          marginBottom: 8
        }
      ]}>
        {searchQuery || selectedCategory !== 'all' 
          ? 'Nenhum produto encontrado'
          : 'Nenhum produto cadastrado'
        }
      </Text>
      <Text style={{
        fontSize: 14,
        color: '#64748B',
        textAlign: 'center',
        lineHeight: 20,
        marginBottom: 24
      }}>
        {searchQuery || selectedCategory !== 'all'
          ? 'Tente ajustar os filtros ou termos de busca para encontrar produtos.'
          : 'Comece adicionando seus primeiros produtos ao estoque.'
        }
      </Text>
      {hasPermission('create') && (
        <Button 
          mode="contained" 
          onPress={handleAddProduct} 
          style={{
            borderRadius: 12,
            paddingVertical: 4,
            backgroundColor: theme.colors.primary
          }}
          labelStyle={{
            fontSize: 16,
            fontWeight: '600'
          }}
          icon="plus"
        >
          {searchQuery || selectedCategory !== 'all' ? 'Adicionar Produto' : 'Adicionar Primeiro Produto'}
        </Button>
      )}
    </View>
  );

  if (loading) {
    return (
      <View style={styles.screenContainer}>
        <AppHeader navigation={navigation} title="Estoque" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={styles.loadingText}>Carregando produtos...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.screenContainer, { backgroundColor: '#F1F5F9' }]}>
      <AppHeader 
        navigation={navigation} 
        title="Estoque" 
        subtitle={`${filteredProducts.length} produto${filteredProducts.length !== 1 ? 's' : ''}`}
      />
      
      <View style={styles.inventoryContent}>
        <View style={{ 
          paddingHorizontal: 16, 
          paddingTop: 8,
          paddingBottom: 12,
          backgroundColor: '#F8FAFC'
        }}>
          <Searchbar
            placeholder="Buscar produtos..."
            onChangeText={handleSearch}
            value={searchQuery}
            style={[
              styles.searchBar,
              {
                marginHorizontal: 0,
                marginBottom: 16,
                elevation: 2,
                borderRadius: 12,
                backgroundColor: '#FFFFFF'
              }
            ]}
            inputStyle={{ fontSize: 16 }}
            icon="magnify"
            clearIcon="close"
            iconColor="#64748B"
          />

          {/* Filtros de categoria */}
          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={categories}
            keyExtractor={(item) => item.key}
            renderItem={({ item }) => (
              <Chip
                selected={selectedCategory === item.key}
                onPress={() => handleCategoryFilter(item.key)}
                style={[
                  styles.filterChip,
                  {
                    marginRight: 8,
                    marginBottom: 4,
                    borderRadius: 20,
                    elevation: selectedCategory === item.key ? 2 : 0
                  },
                  selectedCategory === item.key && {
                    backgroundColor: theme.colors.primary,
                    borderColor: theme.colors.primary
                  }
                ]}
                textStyle={[
                  {
                    fontSize: 13,
                    fontWeight: selectedCategory === item.key ? '600' : '500'
                  },
                  selectedCategory === item.key && { color: '#FFFFFF' }
                ]}
                mode={selectedCategory === item.key ? 'flat' : 'outlined'}
              >
                {item.label}
              </Chip>
            )}
            style={{ paddingBottom: 8 }}
            contentContainerStyle={{ paddingHorizontal: 4 }}
          />
        </View>

        <FlatList
          data={filteredProducts}
          renderItem={renderProductItem}
          keyExtractor={(item) => item.id}
          style={[styles.inventoryList, { backgroundColor: '#F8FAFC' }]}
          contentContainerStyle={{
            paddingHorizontal: 16,
            paddingTop: 8,
            paddingBottom: 100
          }}
          showsVerticalScrollIndicator={false}
          refreshing={refreshing}
          onRefresh={handleRefresh}
          ListEmptyComponent={renderEmptyList}
        />
      </View>

      {hasPermission('create') && (
        <FAB
          style={[
            styles.fab,
            {
              backgroundColor: theme.colors.primary,
              borderRadius: 16,
              elevation: 4,
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.3,
              shadowRadius: 8,
              bottom: 20,
              right: 20
            }
          ]}
          icon="plus"
          onPress={handleAddProduct}
          label="Produto"
          color="#FFFFFF"
          labelStyle={{
            fontSize: 14,
            fontWeight: '600',
            color: '#FFFFFF'
          }}
        />
      )}
    </View>
  );
};