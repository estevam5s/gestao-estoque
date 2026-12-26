import React, { useState, useEffect, useCallback } from 'react';
import { View, ScrollView, RefreshControl, Alert, Platform } from 'react-native';
import { Card, Text, Button, ActivityIndicator, Divider, ProgressBar } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';
import { useFocusEffect } from '@react-navigation/native';
import { AppHeader } from '../../components/common/AppHeader';
import { useApp } from '../../context/AppContext';
import { theme } from '../../constants/theme';
import { styles } from '../../styles/styles';

export const BackupExportScreen = ({ navigation }) => {
  const { user } = useApp();
  
  // Função temporária para hasPermission até ser implementada
  const hasPermission = (permission) => true;
  const [backups, setBackups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [downloadingId, setDownloadingId] = useState(null);

  const loadData = async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      // Dados mockados de backups
      const mockBackups = [
        {
          id: '1',
          name: 'Backup Automático - 01/09/2024',
          date: '2024-09-01T10:00:00Z',
          size: '2.5 MB',
          type: 'automatic',
          status: 'completed'
        },
        {
          id: '2',
          name: 'Backup Manual - 28/08/2024',
          date: '2024-08-28T15:30:00Z',
          size: '2.3 MB',
          type: 'manual',
          status: 'completed'
        },
        {
          id: '3',
          name: 'Backup Mensal - 01/08/2024',
          date: '2024-08-01T00:00:00Z',
          size: '15.2 MB',
          type: 'monthly',
          status: 'completed'
        }
      ];

      setBackups(mockBackups);

    } catch (error) {
      console.error('Erro ao carregar backups:', error);
      Alert.alert('Erro', 'Não foi possível carregar os backups');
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

  const handleExportData = async (format) => {
    try {
      setIsExporting(true);
      setExportProgress(0);

      // Simular progresso de exportação
      const progressInterval = setInterval(() => {
        setExportProgress(prev => {
          if (prev >= 1) {
            clearInterval(progressInterval);
            return 1;
          }
          return prev + 0.1;
        });
      }, 200);

      // Simular dados para exportação
      const exportData = {
        timestamp: new Date().toISOString(),
        products: [
          { name: 'Arroz Branco', stock: 50, category: 'almoco_janta' },
          { name: 'Feijão Preto', stock: 30, category: 'almoco_janta' },
          { name: 'Coca-Cola 350ml', stock: 100, category: 'bebida' }
        ],
        movements: [
          { product: 'Arroz Branco', type: 'entrada', quantity: 20, date: '2024-09-01' },
          { product: 'Feijão Preto', type: 'saida', quantity: 5, date: '2024-09-02' }
        ],
        suppliers: [
          { name: 'Distribuidora Alimentos', contact: 'João Silva' },
          { name: 'Bebidas & Cia', contact: 'Maria Santos' }
        ]
      };

      // Aguardar conclusão do progresso
      await new Promise(resolve => setTimeout(resolve, 2500));

      let fileContent = '';
      let fileName = '';

      if (format === 'json') {
        fileContent = JSON.stringify(exportData, null, 2);
        fileName = `backup_pedacinho_ceu_${new Date().toISOString().split('T')[0]}.json`;
      } else if (format === 'csv') {
        // Converter para CSV (simplificado)
        const csvProducts = exportData.products.map(p => 
          `${p.name},${p.stock},${p.category}`
        ).join('\n');
        fileContent = `Nome,Estoque,Categoria\n${csvProducts}`;
        fileName = `produtos_pedacinho_ceu_${new Date().toISOString().split('T')[0]}.csv`;
      }

      // Criar arquivo temporário
      const fileUri = `${FileSystem.documentDirectory}${fileName}`;
      await FileSystem.writeAsStringAsync(fileUri, fileContent);

      // Compartilhar arquivo
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(fileUri);
        Alert.alert('Sucesso', 'Dados exportados com sucesso!');
      } else {
        Alert.alert('Erro', 'Não é possível compartilhar arquivos neste dispositivo');
      }

    } catch (error) {
      console.error('Erro ao exportar dados:', error);
      Alert.alert('Erro', 'Não foi possível exportar os dados');
    } finally {
      setIsExporting(false);
      setExportProgress(0);
    }
  };

  const handleImportData = async () => {
    try {
      setIsImporting(true);

      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/json', 'text/csv'],
        copyToCacheDirectory: true
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const file = result.assets[0];
        const content = await FileSystem.readAsStringAsync(file.uri);
        
        // Aqui você processaria o conteúdo do arquivo importado
        console.log('Dados importados:', content.substring(0, 100) + '...');
        
        Alert.alert(
          'Importação Concluída',
          `Arquivo ${file.name} importado com sucesso!`,
          [
            {
              text: 'OK',
              onPress: () => loadData(true)
            }
          ]
        );
      }
    } catch (error) {
      console.error('Erro ao importar dados:', error);
      Alert.alert('Erro', 'Não foi possível importar os dados');
    } finally {
      setIsImporting(false);
    }
  };

  const handleCreateBackup = async () => {
    try {
      setLoading(true);
      
      // Simular criação de backup
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const newBackup = {
        id: Date.now().toString(),
        name: `Backup Manual - ${new Date().toLocaleDateString('pt-BR')}`,
        date: new Date().toISOString(),
        size: '2.1 MB',
        type: 'manual',
        status: 'completed'
      };

      setBackups(prev => [newBackup, ...prev]);
      Alert.alert('Sucesso', 'Backup criado com sucesso!');
    } catch (error) {
      console.error('Erro ao criar backup:', error);
      Alert.alert('Erro', 'Não foi possível criar o backup');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('pt-BR');
  };

  const getBackupIcon = (type) => {
    switch (type) {
      case 'automatic':
        return 'sync';
      case 'manual':
        return 'save';
      case 'monthly':
        return 'calendar';
      default:
        return 'archive';
    }
  };

  const getBackupTypeText = (type) => {
    switch (type) {
      case 'automatic':
        return 'Automático';
      case 'manual':
        return 'Manual';
      case 'monthly':
        return 'Mensal';
      default:
        return 'Backup';
    }
  };

  const handleDownloadBackup = async (backup) => {
    try {
      setDownloadingId(backup.id);

      // Criar conteúdo do backup (aqui usamos o objeto mock; em produção buscar conteúdo real)
      const content = JSON.stringify({
        id: backup.id,
        name: backup.name,
        date: backup.date,
        size: backup.size,
        type: backup.type,
        data: {
          // placeholder - aqui você pode carregar dados reais via services
          message: 'Conteúdo do backup (substitua por dados reais)'
        }
      }, null, 2);

      const fileName = `${backup.name.replace(/\s+/g, '_')}.json`;
      const fileUri = `${FileSystem.documentDirectory}${fileName}`;

      await FileSystem.writeAsStringAsync(fileUri, content);

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(fileUri);
      } else {
        Alert.alert('Erro', 'Compartilhamento não disponível neste dispositivo');
      }
    } catch (error) {
      console.error('Erro ao baixar backup:', error);
      Alert.alert('Erro', 'Não foi possível baixar o backup');
    } finally {
      setDownloadingId(null);
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <AppHeader title="Backup e Exportação" showBackButton navigation={navigation} />
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <AppHeader title="Backup e Exportação" showBackButton navigation={navigation} />
      
      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Exportação de Dados */}
        <Card style={[styles.card, { paddingHorizontal: 0 }]}> 
          <Card.Content>
            <Text style={styles.cardTitle}>Exportar Dados</Text>
            <Text style={styles.cardDescription}>
              Exporte seus dados para backup externo ou análise em outras ferramentas.
            </Text>
            
            {isExporting && (
              <View style={styles.progressContainer}>
                <Text style={styles.progressText}>Exportando dados...</Text>
                <ProgressBar progress={exportProgress} color={theme.colors.primary} />
              </View>
            )}

            <View style={styles.exportButtons}>
              <Button
                mode="contained"
                icon="code-json"
                onPress={() => handleExportData('json')}
                disabled={isExporting}
                style={[styles.exportButton, { marginRight: 8 }]}
              >
                JSON
              </Button>
              
              <Button
                mode="outlined"
                icon="file-delimited"
                onPress={() => handleExportData('csv')}
                disabled={isExporting}
                style={styles.exportButton}
              >
                CSV
              </Button>
            </View>
          </Card.Content>
        </Card>

        {/* Importação de Dados */}
        <Card style={styles.card}>
          <Card.Content>
            <Text style={styles.cardTitle}>Importar Dados</Text>
            <Text style={styles.cardDescription}>
              Importe dados de arquivos JSON ou CSV para restaurar informações.
            </Text>
            
            <Button
              mode="contained"
              icon="upload"
              onPress={handleImportData}
              disabled={isImporting}
              loading={isImporting}
              style={[styles.importButton, { alignSelf: 'flex-start' }]}
            >
              {isImporting ? 'Importando...' : 'Selecionar Arquivo'}
            </Button>
          </Card.Content>
        </Card>

        <Divider style={styles.divider} />

        {/* Criação de Backup */}
        <Card style={styles.card}>
          <Card.Content>
            <Text style={styles.cardTitle}>Criar Backup</Text>
            <Text style={styles.cardDescription}>
              Crie um backup manual de todos os dados do sistema.
            </Text>
            
            <Button
              mode="contained"
              icon="content-save"
              onPress={handleCreateBackup}
              disabled={loading}
              style={styles.backupButton}
            >
              Criar Backup Agora
            </Button>
          </Card.Content>
        </Card>

        {/* Histórico de Backups */}
        <Card style={styles.card}>
          <Card.Content>
            <Text style={styles.cardTitle}>Histórico de Backups</Text>
            {backups.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Ionicons name="archive-outline" size={48} color={theme.colors.disabled} />
                <Text style={styles.emptyText}>Nenhum backup encontrado</Text>
              </View>
            ) : (
              backups.map((backup) => (
                <View key={backup.id} style={styles.backupItem}>
                  <View style={styles.backupIcon}>
                    <Ionicons 
                      name={getBackupIcon(backup.type)} 
                      size={20} 
                      color={theme.colors.primary} 
                    />
                  </View>
                  <View style={styles.backupInfo}>
                    <Text style={styles.backupName}>{backup.name}</Text>
                    <Text style={styles.backupDate}>{formatDate(backup.date)}</Text>
                    <View style={styles.backupMeta}>
                      <Text style={styles.backupSize}>{backup.size}</Text>
                      <Text style={styles.backupType}>{getBackupTypeText(backup.type)}</Text>
                    </View>
                  </View>
                  <View style={styles.backupActions}>
                    <Button
                      mode="outlined"
                      compact
                      icon="download"
                      loading={downloadingId === backup.id}
                      onPress={() => handleDownloadBackup(backup)}
                    >
                      Baixar
                    </Button>
                  </View>
                </View>
              ))
            )}
          </Card.Content>
        </Card>

        {/* Configurações de Backup Automático */}
        <Card style={styles.card}>
          <Card.Content>
            <Text style={styles.cardTitle}>Backup Automático</Text>
            <View style={styles.autoBackupItem}>
              <View style={styles.autoBackupInfo}>
                <Text style={styles.autoBackupLabel}>Backup Diário</Text>
                <Text style={styles.autoBackupDescription}>
                  Backup automático todos os dias às 02:00
                </Text>
              </View>
              <View style={styles.autoBackupStatus}>
                <Ionicons name="checkmark-circle" size={24} color="#4CAF50" />
                <Text style={[styles.statusText, { color: '#4CAF50' }]}>Ativo</Text>
              </View>
            </View>

            <View style={styles.autoBackupItem}>
              <View style={styles.autoBackupInfo}>
                <Text style={styles.autoBackupLabel}>Backup Semanal</Text>
                <Text style={styles.autoBackupDescription}>
                  Backup completo toda segunda-feira
                </Text>
              </View>
              <View style={styles.autoBackupStatus}>
                <Ionicons name="checkmark-circle" size={24} color="#4CAF50" />
                <Text style={[styles.statusText, { color: '#4CAF50' }]}>Ativo</Text>
              </View>
            </View>

            <Button
              mode="outlined"
              icon="cog"
              onPress={() => Alert.alert('Configurações', 'Configurar backup automático')}
              style={styles.configButton}
            >
              Configurar
            </Button>
          </Card.Content>
        </Card>
      </ScrollView>
    </View>
  );
};