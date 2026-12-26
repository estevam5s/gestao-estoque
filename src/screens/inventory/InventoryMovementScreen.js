import React, { useState, useEffect, useCallback } from 'react';
import { View, FlatList, Alert, ScrollView } from 'react-native';
import { Card, Text, Chip, FAB, ActivityIndicator, Button, TextInput, Modal, Portal } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { AppHeader } from '../../components/common/AppHeader';
import { CustomPicker } from '../../components/common/CustomPicker';
import { useApp } from '../../context/AppContext';
import { MOVEMENT_LABELS, MOVEMENT_TYPES, CATEGORY_LABELS } from '../../config/supabase';
import { theme } from '../../constants/theme';
import { styles } from '../../styles/styles';

export const InventoryMovementScreen = ({ navigation }) => {
  const { user, movementService, productService, addMovement, hasPermission } = useApp();
  const [movements, setMovements] = useState([]);
  const [products, setProducts] = useState([]);
  const [filteredMovements, setFilteredMovements] = useState([]);
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalLoading, setModalLoading] = useState(false);

  // Estado do formulário de nova movimentação
  const [movementForm, setMovementForm] = useState({
    product_id: '',
    type: MOVEMENT_TYPES.ENTRADA,
    quantity: '',
    unit_cost: '',
    notes: '',
    supplier: '',
    invoice_number: ''
  });

  const filters = [
    { key: 'all', label: 'Todas' },
    ...Object.entries(MOVEMENT_LABELS).map(([key, label]) => ({ key, label }))
  ];

  // Preparar dados para os pickers
  const productItems = products.map(product => ({
    value: product.id,
    label: `${product.name} (${product.current_stock} ${product.unit})`
  }));

  const movementTypeItems = Object.entries(MOVEMENT_LABELS).map(([key, label]) => ({
    value: key,
    label: label
  }));

  // Carregar dados
  const loadData = async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      // Carregar movimentações
      const { success: movSuccess, movements: movList } = await movementService.getMovements();
      if (movSuccess) {
        setMovements(movList);
        filterMovements(movList, selectedFilter);
      }

      // Carregar produtos para o formulário
      const { success: prodSuccess, products: prodList } = await productService.getProducts();
      if (prodSuccess) {
        setProducts(prodList);
      }

    } catch (error) {
      console.error('Erro ao carregar dados:', error);
      Alert.alert('Erro', 'Erro ao carregar movimentações');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Filtrar movimentações
  const filterMovements = (movementList, filter) => {
    let filtered = movementList;

    if (filter !== 'all') {
      filtered = filtered.filter(movement => movement.type === filter);
    }

    setFilteredMovements(filtered);
  };

  // Efeitos
  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  useEffect(() => {
    filterMovements(movements, selectedFilter);
  }, [selectedFilter, movements]);

  // Handlers
  const handleFilterChange = (filter) => {
    setSelectedFilter(filter);
  };

  const handleRefresh = () => {
    loadData(true);
  };

  const handleAddMovement = () => {
    if (!hasPermission('create')) {
      Alert.alert('Acesso Negado', 'Você não tem permissão para criar movimentações');
      return;
    }
    setModalVisible(true);
  };

  const handleFormChange = (field, value) => {
    setMovementForm(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const validateMovementForm = () => {
    if (!movementForm.product_id) {
      Alert.alert('Erro', 'Selecione um produto');
      return false;
    }

    if (!movementForm.quantity || isNaN(movementForm.quantity) || parseInt(movementForm.quantity) <= 0) {
      Alert.alert('Erro', 'Quantidade deve ser um número positivo');
      return false;
    }

    if (movementForm.unit_cost && (isNaN(movementForm.unit_cost) || parseFloat(movementForm.unit_cost) < 0)) {
      Alert.alert('Erro', 'Preço unitário deve ser um número válido');
      return false;
    }

    return true;
  };

  const handleSubmitMovement = async () => {
    if (!validateMovementForm()) return;

    try {
      setModalLoading(true);

      const movementData = {
        product_id: movementForm.product_id,
        type: movementForm.type,
        quantity: movementForm.type === MOVEMENT_TYPES.AJUSTE 
          ? parseInt(movementForm.quantity) // Para ajuste, quantity é o novo valor do estoque
          : parseInt(movementForm.quantity),
        unit_cost: movementForm.unit_cost ? parseFloat(movementForm.unit_cost) : null,
        notes: movementForm.notes.trim() || null,
        supplier: movementForm.supplier.trim() || null,
        invoice_number: movementForm.invoice_number.trim() || null
      };

      const result = await addMovement(movementData);

      if (result.success) {
        Alert.alert('Sucesso', 'Movimentação registrada com sucesso!');
        setModalVisible(false);
        setMovementForm({
          product_id: '',
          type: MOVEMENT_TYPES.ENTRADA,
          quantity: '',
          unit_cost: '',
          notes: '',
          supplier: '',
          invoice_number: ''
        });
        loadData();
      } else {
        Alert.alert('Erro', result.error || 'Erro ao registrar movimentação');
      }
    } catch (error) {
      console.error('Erro ao criar movimentação:', error);
      Alert.alert('Erro', 'Erro interno do sistema');
    } finally {
      setModalLoading(false);
    }
  };

  // Renderização
  const renderMovementItem = ({ item }) => {
    const getMovementIcon = () => {
      const icons = {
        entrada: 'arrow-down',
        saida: 'arrow-up',
        ajuste: 'tune',
        transferencia: 'swap-horizontal',
        perda: 'delete'
      };
      return icons[item.type] || 'help';
    };

    const getMovementColor = () => {
      const colors = {
        entrada: '#4CAF50',
        saida: '#F44336',
        ajuste: '#FF9800',
        transferencia: '#2196F3',
        perda: '#9E9E9E'
      };
      return colors[item.type] || '#9E9E9E';
    };

    return (
      <Card style={styles.movementCard}>
        <Card.Content style={styles.movementContent}>
          <View style={styles.movementHeader}>
            <MaterialCommunityIcons 
              name={getMovementIcon()} 
              size={24} 
              color={getMovementColor()} 
            />
            <View style={styles.movementInfo}>
              <Text style={styles.movementProductName}>{item.product?.name}</Text>
              <Text style={styles.movementDate}>
                {new Date(item.created_at).toLocaleString()}
              </Text>
            </View>
            <View style={styles.movementQuantity}>
              <Text style={[styles.movementQuantityText, { color: getMovementColor() }]}>
                {item.type === MOVEMENT_TYPES.SAIDA || item.type === MOVEMENT_TYPES.PERDA ? '-' : '+'}
                {Math.abs(item.quantity)}
              </Text>
            </View>
          </View>

          {item.notes && (
            <Text style={styles.movementNotes}>{item.notes}</Text>
          )}

          <View style={styles.movementDetails}>
            <Text style={styles.movementDetailText}>
              Tipo: {MOVEMENT_LABELS[item.type]}
            </Text>
            {item.unit_cost && (
              <Text style={styles.movementDetailText}>
                Valor: R$ {item.unit_cost.toFixed(2)}
              </Text>
            )}
            {item.created_by_user && (
              <Text style={styles.movementDetailText}>
                Por: {item.created_by_user.name}
              </Text>
            )}
          </View>
        </Card.Content>
      </Card>
    );
  };

  const renderEmptyList = () => (
    <View style={styles.emptyMovements}>
      <MaterialCommunityIcons name="swap-horizontal" size={80} color="#CCC" />
      <Text style={styles.emptyMovementsText}>
        {selectedFilter !== 'all' 
          ? 'Nenhuma movimentação encontrada com o filtro aplicado'
          : 'Nenhuma movimentação registrada'
        }
      </Text>
      {hasPermission('create') && (
        <Button mode="outlined" onPress={handleAddMovement} style={{ marginTop: 20 }}>
          Registrar Primeira Movimentação
        </Button>
      )}
    </View>
  );

  if (loading) {
    return (
      <View style={styles.screenContainer}>
        <AppHeader navigation={navigation} title="Movimentações" showBack />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={styles.loadingText}>Carregando movimentações...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.screenContainer}>
      <AppHeader 
        navigation={navigation} 
        title="Movimentações" 
        subtitle={`${filteredMovements.length} movimentação${filteredMovements.length !== 1 ? 'ões' : ''}`}
        showBack 
      />
      
      <View style={styles.movementContent}>
        {/* Filtros */}
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          style={styles.filterContainer}
        >
          {filters.map((filter) => (
            <Chip
              key={filter.key}
              selected={selectedFilter === filter.key}
              onPress={() => handleFilterChange(filter.key)}
              style={styles.filterChip}
              mode={selectedFilter === filter.key ? 'flat' : 'outlined'}
            >
              {filter.label}
            </Chip>
          ))}
        </ScrollView>

        <FlatList
          data={filteredMovements}
          renderItem={renderMovementItem}
          keyExtractor={(item) => item.id}
          style={styles.movementsList}
          showsVerticalScrollIndicator={false}
          refreshing={refreshing}
          onRefresh={handleRefresh}
          ListEmptyComponent={renderEmptyList}
        />
      </View>

      {hasPermission('create') && (
        <FAB
          style={styles.fab}
          icon="plus"
          onPress={handleAddMovement}
          label="Movimentação"
        />
      )}

      {/* Modal de Nova Movimentação */}
      <Portal>
        <Modal 
          visible={modalVisible} 
          onDismiss={() => setModalVisible(false)}
          contentContainerStyle={styles.modalContainer}
        >
          <Card style={styles.modalCard}>
            <Card.Title title="Nova Movimentação" />
            <Card.Content>
              <ScrollView style={styles.modalContent}>
                <CustomPicker
                  label="Produto *"
                  selectedValue={movementForm.product_id}
                  onValueChange={(value) => handleFormChange('product_id', value)}
                  items={[
                    { value: '', label: 'Selecione um produto' },
                    ...productItems
                  ]}
                  style={styles.movementFormInput}
                />

                <CustomPicker
                  label="Tipo de Movimentação *"
                  selectedValue={movementForm.type}
                  onValueChange={(value) => handleFormChange('type', value)}
                  items={movementTypeItems}
                  style={styles.movementFormInput}
                />

                <TextInput
                  label={movementForm.type === MOVEMENT_TYPES.AJUSTE ? "Novo Estoque *" : "Quantidade *"}
                  value={movementForm.quantity}
                  onChangeText={(value) => handleFormChange('quantity', value)}
                  style={styles.movementFormInput}
                  mode="outlined"
                  keyboardType="numeric"
                />

                <TextInput
                  label="Preço Unitário"
                  value={movementForm.unit_cost}
                  onChangeText={(value) => handleFormChange('unit_cost', value)}
                  style={styles.movementFormInput}
                  mode="outlined"
                  keyboardType="decimal-pad"
                  left={<TextInput.Icon icon="currency-usd" />}
                />

                <TextInput
                  label="Fornecedor"
                  value={movementForm.supplier}
                  onChangeText={(value) => handleFormChange('supplier', value)}
                  style={styles.movementFormInput}
                  mode="outlined"
                />

                <TextInput
                  label="Número da Nota"
                  value={movementForm.invoice_number}
                  onChangeText={(value) => handleFormChange('invoice_number', value)}
                  style={styles.movementFormInput}
                  mode="outlined"
                />

                <TextInput
                  label="Observações"
                  value={movementForm.notes}
                  onChangeText={(value) => handleFormChange('notes', value)}
                  style={styles.movementFormInput}
                  mode="outlined"
                  multiline
                  numberOfLines={3}
                />
              </ScrollView>
            </Card.Content>
            <Card.Actions style={styles.modalActions}>
              <Button onPress={() => setModalVisible(false)}>Cancelar</Button>
              <Button 
                mode="contained" 
                onPress={handleSubmitMovement}
                loading={modalLoading}
                disabled={modalLoading}
              >
                {modalLoading ? 'Salvando...' : 'Salvar'}
              </Button>
            </Card.Actions>
          </Card>
        </Modal>
      </Portal>
    </View>
  );
};