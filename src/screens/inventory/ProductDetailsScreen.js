import React, { useState, useEffect } from 'react';
import { View, ScrollView, Text, Alert, Image } from 'react-native';
import { Card, Button, TextInput, FAB, ActivityIndicator } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { AppHeader } from '../../components/common/AppHeader';
import { CustomPicker } from '../../components/common/CustomPicker';
import { useApp } from '../../context/AppContext';
import { CATEGORY_LABELS, PRODUCT_CATEGORIES } from '../../config/supabase';
import { theme } from '../../constants/theme';
import { styles } from '../../styles/styles';

export const ProductDetailsScreen = ({ navigation, route }) => {
  const { productId } = route.params;
  const { updateProduct, deleteProduct, productService, hasPermission } = useApp();
  
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editLoading, setEditLoading] = useState(false);
  const [editData, setEditData] = useState({
    name: '',
    description: '',
    category: '',
    unit: '',
    current_stock: '',
    min_stock: '',
    max_stock: '',
    cost_price: '',
    sale_price: '',
    supplier: '',
    barcode: '',
    location: ''
  });

  // Carregar produto ao montar o componente
  useEffect(() => {
    loadProduct();
  }, [productId]);

  const loadProduct = async () => {
    try {
      setLoading(true);
      const { success, product: productData } = await productService.getProductById(productId);
      
      if (success && productData) {
        setProduct(productData);
        setEditData({
          name: productData.name || '',
          description: productData.description || '',
          category: productData.category || '',
          unit: productData.unit || '',
          current_stock: productData.current_stock?.toString() || '',
          min_stock: productData.min_stock?.toString() || '',
          max_stock: productData.max_stock?.toString() || '',
          cost_price: productData.cost_price?.toString() || '',
          sale_price: productData.sale_price?.toString() || '',
          supplier: productData.supplier || '',
          barcode: productData.barcode || '',
          location: productData.location || ''
        });
      } else {
        Alert.alert('Erro', 'Produto não encontrado');
        navigation.goBack();
      }
    } catch (error) {
      console.error('Erro ao carregar produto:', error);
      Alert.alert('Erro', 'Erro ao carregar produto');
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setEditData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const validateForm = () => {
    if (!editData.name.trim()) {
      Alert.alert('Erro', 'Nome do produto é obrigatório');
      return false;
    }

    if (!editData.category) {
      Alert.alert('Erro', 'Categoria é obrigatória');
      return false;
    }

    if (isNaN(editData.current_stock) || parseInt(editData.current_stock) < 0) {
      Alert.alert('Erro', 'Estoque atual deve ser um número válido');
      return false;
    }

    if (isNaN(editData.min_stock) || parseInt(editData.min_stock) < 0) {
      Alert.alert('Erro', 'Estoque mínimo deve ser um número válido');
      return false;
    }

    if (editData.cost_price && (isNaN(editData.cost_price) || parseFloat(editData.cost_price) < 0)) {
      Alert.alert('Erro', 'Preço de custo deve ser um número válido');
      return false;
    }

    if (editData.sale_price && (isNaN(editData.sale_price) || parseFloat(editData.sale_price) < 0)) {
      Alert.alert('Erro', 'Preço de venda deve ser um número válido');
      return false;
    }

    return true;
  };

  const handleSave = async () => {
    if (!hasPermission('update')) {
      Alert.alert('Acesso Negado', 'Você não tem permissão para editar produtos');
      return;
    }

    if (!validateForm()) return;

    try {
      setEditLoading(true);

      const updateData = {
        name: editData.name.trim(),
        description: editData.description.trim() || null,
        category: editData.category,
        unit: editData.unit,
        current_stock: parseInt(editData.current_stock),
        min_stock: parseInt(editData.min_stock),
        max_stock: editData.max_stock ? parseInt(editData.max_stock) : null,
        cost_price: editData.cost_price ? parseFloat(editData.cost_price) : null,
        sale_price: editData.sale_price ? parseFloat(editData.sale_price) : null,
        supplier: editData.supplier.trim() || null,
        barcode: editData.barcode.trim() || null,
        location: editData.location.trim() || null
      };

      const result = await updateProduct(productId, updateData);
      
      if (result.success) {
        setProduct(result.product);
        setEditing(false);
        Alert.alert('Sucesso', 'Produto atualizado com sucesso!');
      } else {
        Alert.alert('Erro', result.error || 'Erro ao atualizar produto');
      }
    } catch (error) {
      console.error('Erro ao salvar produto:', error);
      Alert.alert('Erro', 'Erro interno do sistema');
    } finally {
      setEditLoading(false);
    }
  };

  const handleDelete = () => {
    if (!hasPermission('delete')) {
      Alert.alert(
        'Acesso Negado', 
        'Você não tem permissão para deletar produtos.\n\nApenas Administradores e Gerentes podem executar esta ação.',
        [{ text: 'OK', style: 'cancel' }]
      );
      return;
    }

    Alert.alert(
      'Confirmar exclusão',
      `Tem certeza que deseja excluir "${product.name}"?\n\nEsta ação não pode ser desfeita.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              console.log('ProductDetailsScreen: Iniciando exclusão do produto:', productId);
              
              // Adicionar loading state durante a exclusão
              setLoading(true);
              
              // Verificar se o produto existe antes de tentar excluir
              const checkResult = await productService.getProductById(productId);
              if (!checkResult.success) {
                Alert.alert('Erro', 'Produto não encontrado ou já foi excluído.');
                navigation.goBack();
                return;
              }
              
              const result = await deleteProduct(productId);
              console.log('ProductDetailsScreen: Resultado da exclusão:', result);
              
              if (result.success) {
                Alert.alert(
                  'Sucesso', 
                  'Produto excluído com sucesso!',
                  [{
                    text: 'OK',
                    onPress: () => navigation.goBack()
                  }]
                );
              } else {
                console.error('ProductDetailsScreen: Erro ao excluir:', result.error);
                Alert.alert(
                  'Erro ao excluir', 
                  result.error || 'Não foi possível excluir o produto. Tente novamente.',
                  [{ text: 'OK', style: 'cancel' }]
                );
              }
            } catch (error) {
              console.error('ProductDetailsScreen: Erro interno ao deletar produto:', error);
              Alert.alert(
                'Erro interno', 
                'Ocorreu um erro inesperado. Verifique sua conexão e tente novamente.\n\n' + (error.message || 'Erro desconhecido'),
                [{ text: 'OK', style: 'cancel' }]
              );
            } finally {
              setLoading(false);
            }
          }
        }
      ]
    );
  };

  const handleCancelEdit = () => {
    setEditing(false);
    // Restaurar dados originais
    if (product) {
      setEditData({
        name: product.name || '',
        description: product.description || '',
        category: product.category || '',
        unit: product.unit || '',
        current_stock: product.current_stock?.toString() || '',
        min_stock: product.min_stock?.toString() || '',
        max_stock: product.max_stock?.toString() || '',
        cost_price: product.cost_price?.toString() || '',
        sale_price: product.sale_price?.toString() || '',
        supplier: product.supplier || '',
        barcode: product.barcode || '',
        location: product.location || ''
      });
    }
  };

  // Preparar dados para os pickers
  const categoryItems = Object.entries(CATEGORY_LABELS).map(([key, label]) => ({
    value: key,
    label: label
  }));

  const unitItems = [
    'unidade', 'kg', 'g', 'litro', 'ml', 'caixa', 'pacote', 'dúzia', 'metro', 'cm'
  ].map(unit => ({
    value: unit,
    label: unit
  }));

  if (loading) {
    return (
      <View style={styles.screenContainer}>
        <AppHeader navigation={navigation} title="Carregando..." showBack />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={styles.loadingText}>Carregando produto...</Text>
        </View>
      </View>
    );
  }

  if (!product) {
    return (
      <View style={styles.screenContainer}>
        <AppHeader navigation={navigation} title="Produto não encontrado" showBack />
        <View style={styles.centerContainer}>
          <MaterialCommunityIcons name="package-variant-closed" size={80} color="#CCC" />
          <Text style={styles.errorText}>Produto não encontrado</Text>
        </View>
      </View>
    );
  }

  const isLowStock = product.current_stock <= product.min_stock;
  const totalValue = product.current_stock * (product.sale_price || 0);

  return (
    <View style={[styles.screenContainer, { backgroundColor: '#F1F5F9' }]}>
      <AppHeader 
        navigation={navigation} 
        title={editing ? "Editando Produto" : "Detalhes do Produto"} 
        showBack 
      />
      
      <ScrollView 
        style={[styles.productDetailsContent, { backgroundColor: 'transparent' }]}
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingVertical: 16,
          paddingBottom: editing ? 150 : 100,
          flexGrow: 1
        }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        nestedScrollEnabled={true}
      >
        {/* Header do Produto */}
        <Card style={[
          styles.productDetailsCard,
          {
            borderRadius: 16,
            elevation: 4,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 8,
            backgroundColor: isLowStock ? '#FFF5F5' : '#FFFFFF',
            borderWidth: isLowStock ? 2 : 0,
            borderColor: isLowStock ? '#FEE2E2' : 'transparent'
          }
        ]}>
          <Card.Content style={{ padding: 20 }}>
            <View style={[
              styles.productDetailsHeader,
              { alignItems: 'flex-start' }
            ]}>
              <View style={[styles.productImageContainer, { position: 'relative' }]}>
                {product.image_url ? (
                  <Image 
                    source={{ uri: product.image_url }} 
                    style={[
                      styles.productImage,
                      {
                        width: 100,
                        height: 100,
                        borderRadius: 16,
                        borderWidth: 3,
                        borderColor: isLowStock ? '#FEE2E2' : '#F0F9FF'
                      }
                    ]} 
                  />
                ) : (
                  <View style={[
                    styles.productImagePlaceholder,
                    {
                      width: 100,
                      height: 100,
                      borderRadius: 16,
                      backgroundColor: isLowStock ? '#FEE2E2' : '#F8FAFC',
                      borderWidth: 3,
                      borderColor: isLowStock ? '#FECACA' : '#E2E8F0'
                    }
                  ]}>
                    <MaterialCommunityIcons 
                      name="package-variant" 
                      size={48} 
                      color={isLowStock ? '#EF4444' : '#64748B'} 
                    />
                  </View>
                )}
                {isLowStock && (
                  <View style={{
                    position: 'absolute',
                    top: -8,
                    right: -8,
                    backgroundColor: '#EF4444',
                    borderRadius: 12,
                    width: 24,
                    height: 24,
                    justifyContent: 'center',
                    alignItems: 'center',
                    borderWidth: 2,
                    borderColor: '#FFFFFF'
                  }}>
                    <MaterialCommunityIcons name="alert" size={14} color="#FFFFFF" />
                  </View>
                )}
              </View>
              
              <View style={[
                styles.productHeaderInfo,
                { marginLeft: 20, flex: 1 }
              ]}>
                <Text style={[
                  styles.productName,
                  {
                    fontSize: 24,
                    fontWeight: '700',
                    color: '#1E293B',
                    marginBottom: 8
                  }
                ]}>
                  {product.name}
                </Text>
                
                <View style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  marginBottom: 12
                }}>
                  <MaterialCommunityIcons 
                    name="tag" 
                    size={16} 
                    color="#64748B" 
                    style={{ marginRight: 6 }}
                  />
                  <Text style={[
                    styles.productCategory,
                    {
                      fontSize: 16,
                      fontWeight: '500',
                      color: '#64748B'
                    }
                  ]}>
                    {CATEGORY_LABELS[product.category] || product.category}
                  </Text>
                </View>
                
                {isLowStock && (
                  <View style={[
                    styles.lowStockBadge,
                    {
                      backgroundColor: '#FEE2E2',
                      paddingHorizontal: 12,
                      paddingVertical: 6,
                      borderRadius: 12,
                      alignSelf: 'flex-start',
                      flexDirection: 'row',
                      alignItems: 'center'
                    }
                  ]}>
                    <MaterialCommunityIcons 
                      name="alert" 
                      size={14} 
                      color="#EF4444" 
                      style={{ marginRight: 4 }}
                    />
                    <Text style={[
                      styles.lowStockText,
                      {
                        color: '#EF4444',
                        fontSize: 12,
                        fontWeight: '600'
                      }
                    ]}>
                      Estoque Baixo
                    </Text>
                  </View>
                )}
              </View>
            </View>
          </Card.Content>
        </Card>

        {/* Informações ou Formulário de Edição */}
        <Card style={styles.productDetailsCard}>
          <Card.Title title={editing ? "Editando Informações" : "Informações do Produto"} />
          <Card.Content>
            {editing ? (
              <View style={styles.editForm}>
                <TextInput
                  mode="outlined"
                  label="Nome do Produto *"
                  value={editData.name}
                  onChangeText={(text) => handleInputChange('name', text)}
                  style={styles.editInput}
                />

                <TextInput
                  mode="outlined"
                  label="Descrição"
                  value={editData.description}
                  onChangeText={(text) => handleInputChange('description', text)}
                  style={styles.editInput}
                  multiline
                  numberOfLines={3}
                />

                <CustomPicker
                  label="Categoria *"
                  selectedValue={editData.category}
                  onValueChange={(value) => handleInputChange('category', value)}
                  items={categoryItems}
                  style={styles.editInput}
                />

                <CustomPicker
                  label="Unidade de Medida"
                  selectedValue={editData.unit}
                  onValueChange={(value) => handleInputChange('unit', value)}
                  items={unitItems}
                  style={styles.editInput}
                />

                <View style={styles.editRow}>
                  <TextInput
                    mode="outlined"
                    label="Estoque Atual *"
                    value={editData.current_stock}
                    onChangeText={(text) => handleInputChange('current_stock', text)}
                    keyboardType="numeric"
                    style={[styles.editInput, styles.editInputHalf]}
                  />
                  
                  <TextInput
                    mode="outlined"
                    label="Estoque Mínimo *"
                    value={editData.min_stock}
                    onChangeText={(text) => handleInputChange('min_stock', text)}
                    keyboardType="numeric"
                    style={[styles.editInput, styles.editInputHalf]}
                  />
                </View>

                <TextInput
                  mode="outlined"
                  label="Estoque Máximo"
                  value={editData.max_stock}
                  onChangeText={(text) => handleInputChange('max_stock', text)}
                  keyboardType="numeric"
                  style={styles.editInput}
                />

                <View style={styles.editRow}>
                  <TextInput
                    mode="outlined"
                    label="Preço de Custo"
                    value={editData.cost_price}
                    onChangeText={(text) => handleInputChange('cost_price', text)}
                    keyboardType="decimal-pad"
                    style={[styles.editInput, styles.editInputHalf]}
                    left={<TextInput.Icon icon="currency-usd" />}
                  />
                  
                  <TextInput
                    mode="outlined"
                    label="Preço de Venda"
                    value={editData.sale_price}
                    onChangeText={(text) => handleInputChange('sale_price', text)}
                    keyboardType="decimal-pad"
                    style={[styles.editInput, styles.editInputHalf]}
                    left={<TextInput.Icon icon="currency-usd" />}
                  />
                </View>

                <TextInput
                  mode="outlined"
                  label="Fornecedor"
                  value={editData.supplier}
                  onChangeText={(text) => handleInputChange('supplier', text)}
                  style={styles.editInput}
                />

                <TextInput
                  mode="outlined"
                  label="Código de Barras"
                  value={editData.barcode}
                  onChangeText={(text) => handleInputChange('barcode', text)}
                  style={styles.editInput}
                  keyboardType="numeric"
                />

                <TextInput
                  mode="outlined"
                  label="Localização"
                  value={editData.location}
                  onChangeText={(text) => handleInputChange('location', text)}
                  style={styles.editInput}
                  placeholder="Ex: Prateleira A, Setor 1"
                />
                
                <View style={styles.editButtons}>
                  <Button
                    mode="outlined"
                    onPress={handleCancelEdit}
                    style={styles.editButton}
                    disabled={editLoading}
                  >
                    Cancelar
                  </Button>
                  
                  <Button
                    mode="contained"
                    onPress={handleSave}
                    loading={editLoading}
                    disabled={editLoading}
                    style={styles.editButton}
                  >
                    Salvar
                  </Button>
                </View>
              </View>
            ) : (
              <View style={styles.productInfo}>
                <View style={styles.productInfoRow}>
                  <Text style={styles.productInfoLabel}>Estoque Atual:</Text>
                  <Text style={[
                    styles.productInfoValue,
                    isLowStock ? styles.productInfoValueLow : null
                  ]}>
                    {product.current_stock} {product.unit}
                  </Text>
                </View>
                
                <View style={styles.productInfoRow}>
                  <Text style={styles.productInfoLabel}>Estoque Mínimo:</Text>
                  <Text style={styles.productInfoValue}>
                    {product.min_stock} {product.unit}
                  </Text>
                </View>

                {product.max_stock && (
                  <View style={styles.productInfoRow}>
                    <Text style={styles.productInfoLabel}>Estoque Máximo:</Text>
                    <Text style={styles.productInfoValue}>
                      {product.max_stock} {product.unit}
                    </Text>
                  </View>
                )}

                {product.cost_price && (
                  <View style={styles.productInfoRow}>
                    <Text style={styles.productInfoLabel}>Preço de Custo:</Text>
                    <Text style={styles.productInfoValue}>
                      R$ {product.cost_price.toFixed(2)}
                    </Text>
                  </View>
                )}
                
                {product.sale_price && (
                  <View style={styles.productInfoRow}>
                    <Text style={styles.productInfoLabel}>Preço de Venda:</Text>
                    <Text style={styles.productInfoValue}>
                      R$ {product.sale_price.toFixed(2)}
                    </Text>
                  </View>
                )}

                <View style={styles.productInfoRow}>
                  <Text style={styles.productInfoLabel}>Valor Total em Estoque:</Text>
                  <Text style={styles.productInfoValue}>
                    R$ {totalValue.toFixed(2)}
                  </Text>
                </View>

                {product.supplier && (
                  <View style={styles.productInfoRow}>
                    <Text style={styles.productInfoLabel}>Fornecedor:</Text>
                    <Text style={styles.productInfoValue}>
                      {product.supplier}
                    </Text>
                  </View>
                )}

                {product.barcode && (
                  <View style={styles.productInfoRow}>
                    <Text style={styles.productInfoLabel}>Código de Barras:</Text>
                    <Text style={styles.productInfoValue}>
                      {product.barcode}
                    </Text>
                  </View>
                )}

                {product.location && (
                  <View style={styles.productInfoRow}>
                    <Text style={styles.productInfoLabel}>Localização:</Text>
                    <Text style={styles.productInfoValue}>
                      {product.location}
                    </Text>
                  </View>
                )}

                {product.description && (
                  <View style={styles.productInfoRow}>
                    <Text style={styles.productInfoLabel}>Descrição:</Text>
                    <Text style={styles.productInfoValue}>
                      {product.description}
                    </Text>
                  </View>
                )}
                
                <View style={styles.productInfoRow}>
                  <Text style={styles.productInfoLabel}>Criado em:</Text>
                  <Text style={styles.productInfoValue}>
                    {new Date(product.created_at).toLocaleDateString('pt-BR')}
                  </Text>
                </View>

                <View style={styles.productInfoRow}>
                  <Text style={styles.productInfoLabel}>Atualizado em:</Text>
                  <Text style={styles.productInfoValue}>
                    {new Date(product.updated_at).toLocaleDateString('pt-BR')}
                  </Text>
                </View>
              </View>
            )}
          </Card.Content>
        </Card>
        
        {/* Botões de Ação */}
        {!editing && hasPermission('delete') && (
          <View style={[
            styles.productActions,
            {
              padding: 20,
              paddingTop: 0
            }
          ]}>
            <Button
              mode="outlined"
              onPress={handleDelete}
              style={[
                styles.deleteButton,
                {
                  borderColor: '#EF4444',
                  borderWidth: 2,
                  borderRadius: 12,
                  paddingVertical: 4
                }
              ]}
              labelStyle={{
                fontSize: 16,
                fontWeight: '600',
                color: '#EF4444'
              }}
              icon={({ color, size }) => (
                <MaterialCommunityIcons 
                  name="delete" 
                  size={20} 
                  color="#EF4444" 
                />
              )}
            >
              Excluir Produto
            </Button>
          </View>
        )}
      </ScrollView>
      
      {/* FAB de Edição */}
      {!editing && hasPermission('update') && (
        <FAB
          style={[
            styles.editFab,
            {
              backgroundColor: theme.colors.primary,
              borderRadius: 16,
              elevation: 6,
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.3,
              shadowRadius: 10,
              bottom: 20,
              right: 20
            }
          ]}
          icon="pencil"
          onPress={() => setEditing(true)}
          color="#FFFFFF"
        />
      )}
    </View>
  );
};