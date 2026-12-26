import React, { useState, useEffect } from 'react';
import { View, Alert } from 'react-native';
import { Card, TextInput, Button } from 'react-native-paper';
import { AppHeader } from '../../components/common/AppHeader';
import { supplierService } from '../../services/supplierService';
import { styles } from '../../styles/styles';

export const AddSupplierScreen = ({ navigation, route }) => {
  const prefill = route.params?.prefill || {};
  const [form, setForm] = useState({
    name: prefill.name || '',
    contact: prefill.contact || '',
    phone: prefill.phone || '',
    email: prefill.email || '',
    address: prefill.address || '',
    category: prefill.category || '',
    status: prefill.status || 'active'
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  const handleSave = async () => {
    // Validações básicas
    if (!form.name.trim()) {
      Alert.alert('Erro', 'Nome é obrigatório');
      return;
    }

    // Valida email simples se preenchido
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) {
      Alert.alert('Erro', 'Email inválido');
      return;
    }

    // Valida telefone simples (apenas dígitos e alguns caracteres comuns)
    if (form.phone && !/^[0-9\s()+-]{6,20}$/.test(form.phone)) {
      Alert.alert('Erro', 'Telefone inválido');
      return;
    }

    setLoading(true);
    try {
      if (prefill.id) {
        const res = await supplierService.updateSupplier(prefill.id, form);
        if (res.success) {
          // Navegar para a lista e solicitar refresh
          navigation.navigate('Main', { screen: 'Suppliers', params: { refresh: Date.now() } });
          Alert.alert('Sucesso', 'Fornecedor atualizado');
        } else {
          Alert.alert('Erro', res.error || 'Erro ao atualizar');
        }
      } else {
        const res = await supplierService.createSupplier(form);
        if (res.success) {
          // Navegar para a lista e solicitar refresh
          navigation.navigate('Main', { screen: 'Suppliers', params: { refresh: Date.now() } });
          Alert.alert('Sucesso', 'Fornecedor criado');
        } else {
          Alert.alert('Erro', res.error || 'Erro ao criar fornecedor');
        }
      }
    } catch (e) {
      Alert.alert('Erro', 'Erro ao salvar fornecedor');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <AppHeader title={prefill.id ? 'Editar Fornecedor' : 'Adicionar Fornecedor'} showBackButton navigation={navigation} />
      <Card style={styles.card}>
        <Card.Content>
          <TextInput label="Nome" value={form.name} onChangeText={(t) => handleChange('name', t)} style={styles.input} />
          <TextInput label="Contato" value={form.contact} onChangeText={(t) => handleChange('contact', t)} style={styles.input} />
          <TextInput label="Telefone" value={form.phone} onChangeText={(t) => handleChange('phone', t)} style={styles.input} />
          <TextInput label="Email" value={form.email} onChangeText={(t) => handleChange('email', t)} style={styles.input} />
          <TextInput label="Endereço" value={form.address} onChangeText={(t) => handleChange('address', t)} style={styles.input} />
          <TextInput label="Categoria" value={form.category} onChangeText={(t) => handleChange('category', t)} style={styles.input} />
          <View style={{ marginTop: 12 }}>
            <Button mode="contained" onPress={handleSave} loading={loading}>{prefill.id ? 'Salvar' : 'Criar'}</Button>
          </View>
        </Card.Content>
      </Card>
    </View>
  );
};
