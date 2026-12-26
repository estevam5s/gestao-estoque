import React, { useEffect, useState } from 'react';
import { View, ScrollView, Alert } from 'react-native';
import { Card, Text, Button, ActivityIndicator } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { AppHeader } from '../../components/common/AppHeader';
import { supplierService } from '../../services/supplierService';
import { theme } from '../../constants/theme';
import { styles } from '../../styles/styles';

export const SupplierDetailsScreen = ({ navigation, route }) => {
  const { supplierId } = route.params || {};
  const [supplier, setSupplier] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!supplierId) {
      Alert.alert('Erro', 'Fornecedor não especificado');
      navigation.goBack();
      return;
    }

    const load = async () => {
      setLoading(true);
      const res = await supplierService.getSuppliers();
      if (res.success) {
        const found = (res.suppliers || []).find(s => String(s.id) === String(supplierId));
        if (found) setSupplier(found);
        else {
          Alert.alert('Não encontrado', 'Fornecedor não encontrado');
          navigation.goBack();
        }
      } else {
        Alert.alert('Erro', 'Não foi possível carregar o fornecedor');
        navigation.goBack();
      }
      setLoading(false);
    };

    load();
  }, [supplierId]);

  const handleDelete = () => {
    Alert.alert(
      'Confirmar',
      'Deseja excluir este fornecedor?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              setLoading(true);
              const res = await supplierService.deleteSupplier(supplierId);
              if (res.success) {
                // Navegar para a lista e solicitar refresh
                navigation.navigate('Main', { screen: 'Suppliers', params: { refresh: Date.now() } });
                Alert.alert('Sucesso', 'Fornecedor excluído');
              } else {
                Alert.alert('Erro', res.error || 'Não foi possível excluir');
              }
            } catch (e) {
              Alert.alert('Erro', 'Erro ao excluir fornecedor');
            } finally {
              setLoading(false);
            }
          }
        }
      ]
    );
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <AppHeader title="Fornecedor" showBackButton navigation={navigation} />
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  if (!supplier) {
    return null;
  }

  return (
    <View style={styles.container}>
      <AppHeader title="Fornecedor" showBackButton navigation={navigation} />
      <ScrollView style={styles.content}>
        <Card style={styles.card}>
          <Card.Content>
            <View style={styles.supplierHeader}>
              <View style={styles.supplierInfo}>
                <Text style={styles.supplierName}>{supplier.name}</Text>
                <Text style={styles.supplierContact}>{supplier.contact}</Text>
              </View>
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
                <Text style={styles.supplierText}>{supplier.address}</Text>
              </View>

              <View style={styles.supplierFooter}>
                <Text style={styles.supplierMeta}>
                  {supplier.productsCount || 0} produtos • Último pedido: {supplier.lastOrder ? new Date(supplier.lastOrder).toLocaleDateString('pt-BR') : '—'}
                </Text>
              </View>
            </View>
          </Card.Content>
        </Card>

        <View style={{ padding: 16 }}>
          <Button mode="contained" onPress={() => navigation.navigate('AddSupplier', { prefill: supplier })} style={{ marginBottom: 12 }}>
            Editar Fornecedor
          </Button>

          <Button mode="outlined" onPress={handleDelete} color="#EF4444">
            Excluir Fornecedor
          </Button>
        </View>
      </ScrollView>
    </View>
  );
};
