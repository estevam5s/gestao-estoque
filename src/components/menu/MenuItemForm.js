import React, { useState, useEffect } from 'react';
import { View, ScrollView } from 'react-native';
import { Portal, Modal, TextInput, Button, Checkbox, Text, HelperText } from 'react-native-paper';
import { styles as appStyles } from '../../styles/styles';

export const MenuItemForm = ({ visible, onDismiss, onSubmit, initialValues, categories = [] }) => {
  // defensive: initialValues may be null when opening form for 'create'
  const safeInitial = initialValues || {};
  const [name, setName] = useState(safeInitial.name || safeInitial.nome || '');
  const [description, setDescription] = useState(safeInitial.description || safeInitial.descricao || '');
  const [sellingPrice, setSellingPrice] = useState(safeInitial.sellingPrice?.toString() ?? (safeInitial.preco_venda?.toString() ?? ''));
  const [estimatedCost, setEstimatedCost] = useState(safeInitial.estimatedCost?.toString() ?? (safeInitial.custo_ingredientes?.toString() ?? ''));
  const [categoryId, setCategoryId] = useState(safeInitial.category_id ?? safeInitial.categoria_id ?? null);
  const [servings, setServings] = useState((safeInitial.servings ?? safeInitial.porcoes ?? 1).toString());
  const [difficulty, setDifficulty] = useState(safeInitial.difficulty ?? safeInitial.dificuldade ?? 'easy');
  const [tagsText, setTagsText] = useState((safeInitial.tags || []).join(', '));
  const [featured, setFeatured] = useState(safeInitial.featured ?? safeInitial.destaque ?? false);
  const [available, setAvailable] = useState(safeInitial.available ?? safeInitial.disponivel ?? true);

  useEffect(() => {
    const iv = initialValues || {};
    setName(iv.name || iv.nome || '');
    setDescription(iv.description || iv.descricao || '');
    setSellingPrice(iv.sellingPrice?.toString() ?? (iv.preco_venda?.toString() ?? ''));
    setEstimatedCost(iv.estimatedCost?.toString() ?? (iv.custo_ingredientes?.toString() ?? ''));
    setCategoryId(iv.category_id ?? iv.categoria_id ?? null);
    setServings((iv.servings ?? iv.porcoes ?? 1).toString());
    setDifficulty(iv.difficulty ?? iv.dificuldade ?? 'easy');
    setTagsText((iv.tags || []).join(', '));
    setFeatured(iv.featured ?? iv.destaque ?? false);
    setAvailable(iv.available ?? iv.disponivel ?? true);
  }, [initialValues, visible]);

  const onSave = () => {
    const payload = {
      name: name.trim(),
      description: description.trim(),
      sellingPrice: parseFloat(sellingPrice) || 0,
      estimatedCost: parseFloat(estimatedCost) || 0,
      category_id: categoryId,
      servings: parseInt(servings, 10) || 1,
      difficulty,
      tags: tagsText.split(',').map(t => t.trim()).filter(Boolean),
      featured,
      available
    };

    if (!payload.name) return;
    onSubmit(payload);
  };

  const containerStyle = { backgroundColor: 'white', margin: 20, borderRadius: 8, padding: 16, maxHeight: '80%' };

  return (
    <Portal>
      <Modal visible={visible} onDismiss={onDismiss} contentContainerStyle={containerStyle}>
        <ScrollView>
          <Text variant="titleLarge" style={{ marginBottom: 8 }}>Item do Cardápio</Text>

          <TextInput label="Nome" value={name} onChangeText={setName} style={{ marginBottom: 8 }} />
          <TextInput label="Descrição" value={description} onChangeText={setDescription} multiline style={{ marginBottom: 8 }} />

          <TextInput label="Preço de Venda" value={sellingPrice} onChangeText={setSellingPrice} keyboardType="numeric" style={{ marginBottom: 8 }} />
          <TextInput label="Custo Estimado" value={estimatedCost} onChangeText={setEstimatedCost} keyboardType="numeric" style={{ marginBottom: 8 }} />

          <TextInput label="Porções" value={servings} onChangeText={setServings} keyboardType="numeric" style={{ marginBottom: 8 }} />

          <TextInput label="Dificuldade (easy/medium/hard)" value={difficulty} onChangeText={setDifficulty} style={{ marginBottom: 8 }} />

          <TextInput label="Tags (separadas por vírgula)" value={tagsText} onChangeText={setTagsText} style={{ marginBottom: 8 }} />

          <Text style={{ marginBottom: 8 }}>Categoria</Text>
          {categories.length === 0 ? (
            <HelperText type="info">Nenhuma categoria disponível</HelperText>
          ) : (
            categories.map(cat => (
              <Button key={cat.id} mode={categoryId === cat.id ? 'contained' : 'outlined'} onPress={() => setCategoryId(cat.id)} style={{ marginBottom: 6 }}>
                {cat.nome || cat.name}
              </Button>
            ))
          )}

          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 }}>
            <Button onPress={onDismiss} mode="outlined">Cancelar</Button>
            <Button onPress={onSave} mode="contained">Salvar</Button>
          </View>
        </ScrollView>
      </Modal>
    </Portal>
  );
};

export default MenuItemForm;
