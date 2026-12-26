import React, { useState } from 'react';
import { View, ScrollView, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { TextInput, Button, Card, Text, Snackbar } from 'react-native-paper';
import { AppHeader } from '../../components/common/AppHeader';
import { CustomPicker } from '../../components/common/CustomPicker';
import { useApp } from '../../context/AppContext';
import { CATEGORY_LABELS, PRODUCT_CATEGORIES } from '../../config/supabase';
import { theme } from '../../constants/theme';
import { styles } from '../../styles/styles';

export const AddProductScreen = ({ navigation }) => {
  const { addProduct } = useApp();
  const [loading, setLoading] = useState(false);
  const [showSuccessSnackbar, setShowSuccessSnackbar] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: PRODUCT_CATEGORIES.ALMOCO_JANTA,
    unit: 'unidade',
    current_stock: '',
    min_stock: '',
    max_stock: '',
    cost_price: '',
    sale_price: '',
    supplier: '',
    barcode: '',
    location: ''
  });

  const units = [
    'unidade', 'kg', 'g', 'litro', 'ml', 'caixa', 'pacote', 'dúzia', 'metro', 'cm'
  ];

  // Preparar dados para os pickers
  const categoryItems = Object.entries(CATEGORY_LABELS).map(([key, label]) => ({
    value: key,
    label: label
  }));

  const unitItems = units.map(unit => ({
    value: unit,
    label: unit
  }));

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const validateForm = () => {
    if (!formData.name.trim()) {
      Alert.alert('Erro', 'Nome do produto é obrigatório');
      return false;
    }

    if (!formData.category) {
      Alert.alert('Erro', 'Categoria é obrigatória');
      return false;
    }

    if (!formData.current_stock.trim() || isNaN(formData.current_stock) || parseInt(formData.current_stock) < 0) {
      Alert.alert('Erro', 'Estoque atual é obrigatório e deve ser um número válido');
      return false;
    }

    if (!formData.min_stock.trim() || isNaN(formData.min_stock) || parseInt(formData.min_stock) < 0) {
      Alert.alert('Erro', 'Estoque mínimo é obrigatório e deve ser um número válido');
      return false;
    }

    if (formData.cost_price && (isNaN(formData.cost_price) || formData.cost_price < 0)) {
      Alert.alert('Erro', 'Preço de custo deve ser um número válido');
      return false;
    }

    if (formData.sale_price && (isNaN(formData.sale_price) || formData.sale_price < 0)) {
      Alert.alert('Erro', 'Preço de venda deve ser um número válido');
      return false;
    }

    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      setLoading(true);

      const productData = {
        name: formData.name.trim(),
        description: formData.description.trim() || null,
        category: formData.category,
        unit: formData.unit,
        current_stock: parseInt(formData.current_stock),
        min_stock: parseInt(formData.min_stock),
        max_stock: formData.max_stock ? parseInt(formData.max_stock) : null,
        cost_price: formData.cost_price ? parseFloat(formData.cost_price) : null,
        sale_price: formData.sale_price ? parseFloat(formData.sale_price) : null,
        supplier: formData.supplier.trim() || null,
        barcode: formData.barcode.trim() || null,
        location: formData.location.trim() || null
      };

      const result = await addProduct(productData);

      if (result.success) {
        // Mostrar mensagem de sucesso com Snackbar
        setSuccessMessage(`✅ Produto "${productData.name}" adicionado com sucesso!`);
        setShowSuccessSnackbar(true);
        
        // Resetar o formulário
        setFormData({
          name: '',
          description: '',
          category: PRODUCT_CATEGORIES.ALMOCO_JANTA,
          unit: 'unidade',
          current_stock: '',
          min_stock: '',
          max_stock: '',
          cost_price: '',
          sale_price: '',
          supplier: '',
          barcode: '',
          location: ''
        });

        // Voltar para a tela anterior após 2 segundos
        setTimeout(() => {
          navigation.goBack();
        }, 2000);
      } else {
        Alert.alert('❌ Erro', result.error || 'Erro ao adicionar produto');
      }
    } catch (error) {
      console.error('Erro ao adicionar produto:', error);
      Alert.alert('Erro', 'Erro interno do sistema');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.screenContainer}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}
    >
      <AppHeader navigation={navigation} title="Novo Produto" showBack />
      
      <ScrollView 
        style={styles.addProductContent}
        contentContainerStyle={{
          paddingBottom: 30,
          flexGrow: 1
        }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        nestedScrollEnabled={true}
      >
        <Card style={styles.addProductCard}>
          <Card.Title title="Informações Básicas" />
          <Card.Content>
            <TextInput
              label="Nome do Produto *"
              value={formData.name}
              onChangeText={(value) => handleInputChange('name', value)}
              style={styles.addProductInput}
              mode="outlined"
            />

            <TextInput
              label="Descrição"
              value={formData.description}
              onChangeText={(value) => handleInputChange('description', value)}
              style={styles.addProductInput}
              mode="outlined"
              multiline
              numberOfLines={3}
            />

            <CustomPicker
              label="Categoria *"
              selectedValue={formData.category}
              onValueChange={(value) => handleInputChange('category', value)}
              items={categoryItems}
              style={styles.addProductInput}
            />

            <CustomPicker
              label="Unidade de Medida"
              selectedValue={formData.unit}
              onValueChange={(value) => handleInputChange('unit', value)}
              items={unitItems}
              style={styles.addProductInput}
            />
          </Card.Content>
        </Card>

        <Card style={styles.addProductCard}>
          <Card.Title title="Controle de Estoque" />
          <Card.Content>
            <View style={styles.addProductRow}>
              <TextInput
                label="Estoque Atual *"
                value={formData.current_stock}
                onChangeText={(value) => handleInputChange('current_stock', value)}
                style={[styles.addProductInput, styles.addProductInputHalf]}
                mode="outlined"
                keyboardType="numeric"
              />

              <TextInput
                label="Estoque Mínimo *"
                value={formData.min_stock}
                onChangeText={(value) => handleInputChange('min_stock', value)}
                style={[styles.addProductInput, styles.addProductInputHalf]}
                mode="outlined"
                keyboardType="numeric"
              />
            </View>

            <TextInput
              label="Estoque Máximo"
              value={formData.max_stock}
              onChangeText={(value) => handleInputChange('max_stock', value)}
              style={styles.addProductInput}
              mode="outlined"
              keyboardType="numeric"
            />

            <TextInput
              label="Localização no Estoque"
              value={formData.location}
              onChangeText={(value) => handleInputChange('location', value)}
              style={styles.addProductInput}
              mode="outlined"
              placeholder="Ex: Prateleira A, Setor 1"
            />
          </Card.Content>
        </Card>

        <Card style={styles.addProductCard}>
          <Card.Title title="Preços e Fornecimento" />
          <Card.Content>
            <View style={styles.addProductRow}>
              <TextInput
                label="Preço de Custo"
                value={formData.cost_price}
                onChangeText={(value) => handleInputChange('cost_price', value)}
                style={[styles.addProductInput, styles.addProductInputHalf]}
                mode="outlined"
                keyboardType="decimal-pad"
                left={<TextInput.Icon icon="currency-usd" />}
              />

              <TextInput
                label="Preço de Venda"
                value={formData.sale_price}
                onChangeText={(value) => handleInputChange('sale_price', value)}
                style={[styles.addProductInput, styles.addProductInputHalf]}
                mode="outlined"
                keyboardType="decimal-pad"
                left={<TextInput.Icon icon="currency-usd" />}
              />
            </View>

            <TextInput
              label="Fornecedor"
              value={formData.supplier}
              onChangeText={(value) => handleInputChange('supplier', value)}
              style={styles.addProductInput}
              mode="outlined"
            />

            <TextInput
              label="Código de Barras"
              value={formData.barcode}
              onChangeText={(value) => handleInputChange('barcode', value)}
              style={styles.addProductInput}
              mode="outlined"
              keyboardType="numeric"
            />
          </Card.Content>
        </Card>

        <Button
          mode="contained"
          onPress={handleSubmit}
          loading={loading}
          disabled={loading}
          style={styles.addProductButton}
          contentStyle={{ paddingVertical: 8 }}
        >
          {loading ? 'Adicionando...' : 'Adicionar Produto'}
        </Button>
      </ScrollView>
      
      <Snackbar
        visible={showSuccessSnackbar}
        onDismiss={() => setShowSuccessSnackbar(false)}
        duration={2000}
        style={{
          backgroundColor: theme.colors.primary,
          marginBottom: 80,
        }}
        action={{
          label: 'Ver Estoque',
          onPress: () => {
            setShowSuccessSnackbar(false);
            navigation.goBack();
          },
        }}
      >
        {successMessage}
      </Snackbar>
    </KeyboardAvoidingView>
  );
};