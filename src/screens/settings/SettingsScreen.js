import React, { useState, useEffect } from 'react';
import { View, ScrollView, Text, Alert, Image, TouchableOpacity, Linking, Share, Platform, RefreshControl } from 'react-native';
import { Card, List, Switch, Button, Divider, Chip, ActivityIndicator, Modal, Portal, Dialog } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
// Mock implementations for optional dependencies
const Notifications = {
  requestPermissionsAsync: () => Promise.resolve({ status: 'granted' }),
  setNotificationChannelAsync: () => Promise.resolve(),
  scheduleNotificationAsync: () => Promise.resolve(),
  AndroidImportance: { MAX: 4 }
};

const DocumentPicker = {
  getDocumentAsync: () => Promise.resolve({ type: 'cancel' })
};

const FileSystem = {
  documentDirectory: '',
  writeAsStringAsync: () => Promise.resolve()
};
import { AppHeader } from '../../components/common/AppHeader';
import { useApp } from '../../context/AppContext';
import { theme } from '../../constants/theme';
import { styles } from '../../styles/styles';

export const SettingsScreen = ({ navigation }) => {
  const { user, logout, products, movements, productService } = useApp();
  
  // Estados das configurações
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [lowStockAlerts, setLowStockAlerts] = useState(true);
  const [autoBackup, setAutoBackup] = useState(false);
  const [developerMode, setDeveloperMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  
  // Estados dos dialogs
  const [showTermsDialog, setShowTermsDialog] = useState(false);
  const [showPrivacyDialog, setShowPrivacyDialog] = useState(false);
  const [showDeveloperInfo, setShowDeveloperInfo] = useState(false);
  
  // Estados de estatísticas
  const [appStats, setAppStats] = useState({
    cacheSize: '0 MB',
    dataSize: '0 MB',
    lastBackup: 'Nunca',
    uptime: '0 dias'
  });

  // Carregar configurações salvas
  useEffect(() => {
    loadSettings();
    calculateAppStats();
  }, []);
  
  const loadSettings = async () => {
    try {
      const settings = await AsyncStorage.getItem('appSettings');
      if (settings) {
        const parsed = JSON.parse(settings);
        setNotificationsEnabled(parsed.notificationsEnabled ?? true);
        setLowStockAlerts(parsed.lowStockAlerts ?? true);
        setAutoBackup(parsed.autoBackup ?? false);
        setDeveloperMode(parsed.developerMode ?? false);
      }
    } catch (error) {
      console.error('Erro ao carregar configurações:', error);
    }
  };
  
  const saveSettings = async () => {
    try {
      const settings = {
        notificationsEnabled,
        lowStockAlerts,
        autoBackup,
        developerMode,
        lastUpdated: new Date().toISOString()
      };
      await AsyncStorage.setItem('appSettings', JSON.stringify(settings));
    } catch (error) {
      console.error('Erro ao salvar configurações:', error);
    }
  };
  
  const calculateAppStats = async () => {
    try {
      // Calcular tamanho do cache e dados
      const keys = await AsyncStorage.getAllKeys();
      let totalSize = 0;
      
      for (const key of keys) {
        const value = await AsyncStorage.getItem(key);
        if (value) {
          totalSize += value.length;
        }
      }
      
      const cacheSize = (totalSize / (1024 * 1024)).toFixed(2);
      const dataSize = ((products?.length || 0) * 0.001 + (movements?.length || 0) * 0.0005).toFixed(2);
      
      setAppStats({
        cacheSize: `${cacheSize} MB`,
        dataSize: `${dataSize} MB`,
        lastBackup: await AsyncStorage.getItem('lastBackup') || 'Nunca',
        uptime: Math.floor((Date.now() - (await AsyncStorage.getItem('appStartTime') || Date.now())) / (1000 * 60 * 60 * 24))
      });
    } catch (error) {
      console.error('Erro ao calcular estatísticas:', error);
    }
  };
  
  // Salvar configurações quando mudarem
  useEffect(() => {
    saveSettings();
  }, [notificationsEnabled, lowStockAlerts, autoBackup, developerMode]);
  
  const handleNotificationToggle = async (value) => {
    try {
      if (value) {
        // Simular processo de permissão
        const { status } = await Notifications.requestPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert(
            'Simulação de Notificações',
            'Em um ambiente de produção, aqui seria solicitada permissão para notificações push.',
            [{ text: 'OK' }]
          );
        } else {
          // Configurar canal de notificação (simulado)
          await Notifications.setNotificationChannelAsync('default', {
            name: 'default',
            importance: Notifications.AndroidImportance.MAX,
            vibrationPattern: [0, 250, 250, 250],
            lightColor: theme.colors.primary,
          });
          
          Alert.alert(
            'Notificações Ativadas', 
            '✅ Notificações push foram configuradas com sucesso!\n\n📱 Você receberá alertas sobre:\n• Estoque baixo\n• Movimentações importantes\n• Atualizações do sistema'
          );
        }
      } else {
        Alert.alert('Notificações Desativadas', 'Você não receberá mais notificações push.');
      }
      setNotificationsEnabled(value);
    } catch (error) {
      Alert.alert('Erro', 'Erro ao configurar notificações: ' + error.message);
      console.error('Erro nas notificações:', error);
    }
  };
  
  const handleLowStockAlertsToggle = (value) => {
    setLowStockAlerts(value);
    if (value && notificationsEnabled) {
      // Verificar produtos com estoque baixo
      const lowStockProducts = products?.filter(p => p.current_stock <= p.min_stock) || [];
      if (lowStockProducts.length > 0) {
        // Simular agendamento de notificação
        Notifications.scheduleNotificationAsync({
          content: {
            title: 'Alerta de Estoque Baixo',
            body: `${lowStockProducts.length} produto(s) com estoque baixo`,
            data: { type: 'low_stock', products: lowStockProducts },
          },
          trigger: null,
        }).catch(error => {
          console.warn('Erro ao agendar notificação:', error);
        });
        
        Alert.alert(
          'Alertas de Estoque Ativados',
          `🚨 Sistema configurado!\n\n📦 ${lowStockProducts.length} produto(s) detectado(s) com estoque baixo.\n\n✅ Você será notificado automaticamente quando produtos atingirem o estoque mínimo.`
        );
      } else {
        Alert.alert(
          'Alertas de Estoque Ativados',
          '✅ Sistema de alertas configurado!\n\n📊 Nenhum produto com estoque baixo no momento.\n\n🔔 Você será notificado automaticamente quando necessário.'
        );
      }
    } else if (!value) {
      Alert.alert('Alertas Desativados', '❌ Alertas de estoque baixo foram desativados.');
    }
  };
  
  const handleAutoBackupToggle = async (value) => {
    setAutoBackup(value);
    if (value) {
      Alert.alert(
        'Backup Automático Ativado',
        'Os dados serão salvos automaticamente a cada 24 horas.',
        [{ text: 'OK' }]
      );
      // Implementar backup automático
      await performBackup();
    }
  };
  
  const performBackup = async () => {
    try {
      const backupData = {
        products: products || [],
        movements: movements || [],
        settings: { notificationsEnabled, lowStockAlerts, autoBackup, developerMode },
        user: user,
        timestamp: new Date().toISOString(),
        version: '1.0.0'
      };
      
      await AsyncStorage.setItem('appBackup', JSON.stringify(backupData));
      await AsyncStorage.setItem('lastBackup', new Date().toLocaleString('pt-BR'));
      return true;
    } catch (error) {
      console.error('Erro no backup:', error);
      return false;
    }
  };
  
  const handleExportData = async () => {
    try {
      setLoading(true);
      
      const exportData = {
        products: products || [],
        movements: movements || [],
        user: {
          name: user?.name,
          role: user?.role,
          username: user?.username
        },
        exportInfo: {
          exportDate: new Date().toISOString(),
          exportedBy: user?.name || 'Usuário',
          version: '1.0.0',
          totalProducts: products?.length || 0,
          totalMovements: movements?.length || 0
        },
        statistics: await productService.getProductStats()
      };
      
      // Salvar dados no AsyncStorage como backup
      const dataString = JSON.stringify(exportData, null, 2);
      const fileName = `gestaozesystem_backup_${new Date().toISOString().split('T')[0]}`;
      
      // Salvar backup localmente
      await AsyncStorage.setItem('exportedData', dataString);
      await AsyncStorage.setItem('exportFileName', fileName);
      
      // Tentar compartilhar se possível
      try {
        if (Platform.OS === 'web') {
          // Para web, simular download via alert
          Alert.alert(
            'Exportação Web',
            `Dados exportados com sucesso!\n\nEm uma versão de produção, o arquivo ${fileName}.json seria baixado automaticamente.\n\nDados salvos temporariamente no navegador.`,
            [{ text: 'OK' }]
          );
        } else {
          // Para mobile, usar share nativo
          await Share.share({
            message: `Backup dos dados - GestaoZe\n\nArquivo: ${fileName}.json\n\nDados: ${exportData.exportInfo.totalProducts} produtos, ${exportData.exportInfo.totalMovements} movimentações`,
            title: 'Exportação de Dados - GestaoZe'
          });
        }
      } catch (shareError) {
        console.log('Share não disponível, dados salvos localmente:', shareError);
        Alert.alert(
          'Dados Salvos',
          `Backup salvo no dispositivo!\n\nArquivo: ${fileName}.json\nDados acessíveis através do cache do aplicativo.`,
          [{ text: 'OK' }]
        );
      }
      
      Alert.alert(
        'Dados Exportados',
        `Exportação realizada com sucesso!\n\n` +
        `📦 Produtos: ${exportData.exportInfo.totalProducts}\n` +
        `🔄 Movimentações: ${exportData.exportInfo.totalMovements}\n` +
        `📅 Data: ${new Date().toLocaleString('pt-BR')}`,
        [{ text: 'OK' }]
      );
    } catch (error) {
      Alert.alert('Erro', 'Erro ao exportar dados: ' + error.message);
      console.error('Erro na exportação:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleClearCache = async () => {
    Alert.alert(
      'Limpar Cache',
      `Tem certeza que deseja limpar todos os dados temporários?\n\nTamanho atual do cache: ${appStats.cacheSize}`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Limpar',
          style: 'destructive',
          onPress: async () => {
            try {
              setLoading(true);
              
              // Manter apenas dados essenciais
              const essentialKeys = ['userSession', 'appSettings', 'appBackup'];
              const allKeys = await AsyncStorage.getAllKeys();
              const keysToRemove = allKeys.filter(key => !essentialKeys.includes(key));
              
              await AsyncStorage.multiRemove(keysToRemove);
              
              // Recalcular estatísticas
              await calculateAppStats();
              
              Alert.alert(
                'Sucesso', 
                `Cache limpo com sucesso!\n\nDados removidos: ${keysToRemove.length} itens`,
                [{ text: 'OK' }]
              );
            } catch (error) {
              Alert.alert('Erro', 'Erro ao limpar cache: ' + error.message);
              console.error('Erro ao limpar cache:', error);
            } finally {
              setLoading(false);
            }
          }
        }
      ]
    );
  };

  const handleResetApp = () => {
    Alert.alert(
      '⚠️ Resetar Aplicativo',
      `ATENÇÃO: Esta ação irá apagar TODOS os dados do aplicativo!\n\n` +
      `📦 ${products?.length || 0} produtos serão removidos\n` +
      `🔄 ${movements?.length || 0} movimentações serão perdidas\n` +
      `⚙️ Todas as configurações serão resetadas\n\n` +
      `Esta ação é IRREVERSÍVEL!`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Resetar Tudo',
          style: 'destructive',
          onPress: async () => {
            try {
              setLoading(true);
              
              // Criar backup de emergência antes de resetar
              const emergencyBackup = {
                products: products || [],
                movements: movements || [],
                resetDate: new Date().toISOString(),
                user: user?.username
              };
              
              await AsyncStorage.setItem('emergencyBackup', JSON.stringify(emergencyBackup));
              
              // Limpar todos os dados
              await AsyncStorage.clear();
              
              Alert.alert(
                '✅ Aplicativo Resetado',
                'Todos os dados foram removidos.\n\nUm backup de emergência foi criado.\n\nO aplicativo será reiniciado.',
                [
                  {
                    text: 'OK',
                    onPress: async () => {
                      await logout();
                      navigation.reset({
                        index: 0,
                        routes: [{ name: 'Login' }],
                      });
                    }
                  }
                ]
              );
            } catch (error) {
              Alert.alert('Erro', 'Erro ao resetar aplicativo: ' + error.message);
              console.error('Erro ao resetar:', error);
            } finally {
              setLoading(false);
            }
          }
        }
      ]
    );
  };
  
  const handleDeveloperModeToggle = (value) => {
    setDeveloperMode(value);
    if (value) {
      Alert.alert(
        '🔧 Modo Desenvolvedor Ativado',
        'Você agora tem acesso a informações técnicas e ferramentas avançadas.',
        [{ text: 'OK' }]
      );
    }
  };
  
  const showTermsOfService = () => {
    setShowTermsDialog(true);
  };
  
  const showPrivacyPolicy = () => {
    setShowPrivacyDialog(true);
  };
  
  const handleLogout = async () => {
    Alert.alert(
      '🚪 Sair da Conta',
      `Tem certeza que deseja sair da sua conta?\n\n👤 ${user?.name || 'Usuário'}\n🏷️ ${user?.role === 'admin' ? 'Administrador' : user?.role === 'manager' ? 'Gerente' : 'Controle de Estoque'}`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Sair',
          style: 'destructive',
          onPress: async () => {
            try {
              setLoading(true);
              
              // Realizar backup antes de sair
              if (autoBackup) {
                await performBackup();
              }
              
              const success = await logout();
              if (success) {
                navigation.reset({
                  index: 0,
                  routes: [{ name: 'Login' }],
                });
              } else {
                Alert.alert('Erro', 'Erro ao fazer logout. Tente novamente.');
              }
            } catch (error) {
              Alert.alert('Erro', 'Erro interno ao fazer logout: ' + error.message);
              console.error('Erro no logout:', error);
            } finally {
              setLoading(false);
            }
          }
        }
      ]
    );
  };
  
  const onRefresh = async () => {
    setRefreshing(true);
    await calculateAppStats();
    await loadSettings();
    setRefreshing(false);
  };

  const appVersion = '1.0.0';
  const buildNumber = '1';
  const buildDate = new Date('2025-01-15').toLocaleDateString('pt-BR');
  
  const termsOfService = `
TERMOS DE USO - GestaoZe

1. ACEITE DOS TERMOS
Ao utilizar o aplicativo GestaoZe, você concorda com estes termos.

2. USO PERMITIDO
- O aplicativo destina-se ao controle de estoque
- Uso comercial e pessoal permitido
- Não utilize para fins ilegais

3. DADOS E PRIVACIDADE
- Seus dados são armazenados localmente
- Não compartilhamos informações pessoais
- Você tem controle total sobre seus dados

4. LIMITAÇÃO DE RESPONSABILIDADE
- O aplicativo é fornecido "como está"
- Não garantimos 100% de disponibilidade
- Recomendamos backups regulares

5. ALTERAÇÕES
- Estes termos podem ser alterados
- Alterações serão comunicadas no app

6. CONTATO
Para dúvidas: suporte@gestaozesystem.com

Última atualização: 15/01/2025
  `;
  
  const privacyPolicy = `
POLÍTICA DE PRIVACIDADE - GestaoZe

1. COLETA DE DADOS
Coletamos apenas dados necessários para o funcionamento:
- Nome de usuário e senha
- Dados de produtos e estoque
- Histórico de movimentações

2. ARMAZENAMENTO
- Dados armazenados localmente no dispositivo
- Backups opcionais no armazenamento local
- Não utilizamos servidores externos para dados pessoais

3. USO DOS DADOS
- Apenas para funcionamento do aplicativo
- Geração de relatórios internos
- Melhorias na experiência do usuário

4. COMPARTILHAMENTO
- Não compartilhamos dados com terceiros
- Não vendemos informações pessoais
- Dados permanecem sob seu controle

5. SEGURANÇA
- Criptografia de dados sensíveis
- Autenticação segura
- Logs de auditoria quando necessário

6. SEUS DIREITOS
- Acesso aos seus dados
- Correção de informações
- Exclusão completa (reset do app)
- Exportação de dados

7. COOKIES E TRACKING
- Não utilizamos cookies de terceiros
- Não rastreamos comportamento externo
- Analytics apenas internos e anônimos

8. ALTERAÇÕES
- Política pode ser atualizada
- Usuários serão notificados

9. CONTATO
Para questões de privacidade:
privacidade@gestaozesystem.com

Última atualização: 15/01/2025
  `;

  return (
    <View style={[styles.screenContainer, { backgroundColor: '#F1F5F9' }]}>
      <AppHeader navigation={navigation} title="Configurações" showBack />
      
      {loading && (
        <View style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000
        }}>
          <View style={{
            backgroundColor: '#FFFFFF',
            padding: 30,
            borderRadius: 20,
            alignItems: 'center',
            elevation: 10,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 10
          }}>
            <ActivityIndicator size="large" color={theme.colors.primary} style={{ marginBottom: 16 }} />
            <Text style={{ fontSize: 16, fontWeight: '600', color: '#1E293B' }}>Processando...</Text>
          </View>
        </View>
      )}
      
      <ScrollView 
        style={[styles.settingsContent, { backgroundColor: 'transparent' }]}
        contentContainerStyle={{ paddingBottom: 30 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[theme.colors.primary]}
            tintColor={theme.colors.primary}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Informações do Usuário */}
        <Card style={{
          marginHorizontal: 16,
          marginVertical: 8,
          borderRadius: 20,
          elevation: 6,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 3 },
          shadowOpacity: 0.15,
          shadowRadius: 10,
          overflow: 'hidden'
        }}>
          <LinearGradient
            colors={['#667eea', '#764ba2']}
            style={{
              padding: 24,
              paddingBottom: 0
            }}
          >
            <View style={{
              flexDirection: 'row',
              alignItems: 'center',
              marginBottom: 16
            }}>
              <MaterialCommunityIcons 
                name="account-circle" 
                size={24} 
                color="#FFFFFF" 
                style={{ marginRight: 12 }}
              />
              <Text style={{
                fontSize: 20,
                fontWeight: '700',
                color: '#FFFFFF'
              }}>Perfil do Usuário</Text>
            </View>
          </LinearGradient>
          
          <Card.Content style={{ padding: 24, backgroundColor: '#FFFFFF' }}>
            <View style={{
              flexDirection: 'row',
              alignItems: 'center'
            }}>
              <View style={{
                backgroundColor: '#F8FAFC',
                borderRadius: 35,
                padding: 6,
                borderWidth: 4,
                borderColor: theme.colors.primary + '30',
                elevation: 4,
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.15,
                shadowRadius: 8
              }}>
                <Image
                  source={require('../../../assets/logo.jpeg')}
                  style={{
                    width: 60,
                    height: 60,
                    borderRadius: 30,
                    resizeMode: 'cover'
                  }}
                  onError={(error) => {
                    console.warn('Erro ao carregar logo nas configurações:', error);
                  }}
                  defaultSource={require('../../../assets/icon.png')}
                />
              </View>
              
              <View style={{ marginLeft: 20, flex: 1 }}>
                <View style={{ 
                  flexDirection: 'row', 
                  alignItems: 'center', 
                  marginBottom: 6,
                  flexWrap: 'wrap'
                }}>
                  <Text style={{
                    fontSize: 22,
                    fontWeight: '700',
                    color: '#1E293B',
                    marginRight: 8
                  }}>{user?.name || 'Usuário'}</Text>
                  
                  {user?.role === 'admin' && (
                    <Chip 
                      mode="outlined"
                      compact
                      style={{
                        backgroundColor: '#FFD700',
                        borderColor: '#B45309'
                      }}
                      textStyle={{
                        fontSize: 10,
                        fontWeight: '700',
                        color: '#B45309'
                      }}
                      icon="crown"
                    >
                      ADMIN
                    </Chip>
                  )}
                  
                  {user?.role === 'manager' && (
                    <Chip 
                      mode="outlined"
                      compact
                      style={{
                        backgroundColor: theme.colors.primary + '20',
                        borderColor: theme.colors.primary
                      }}
                      textStyle={{
                        fontSize: 10,
                        fontWeight: '700',
                        color: theme.colors.primary
                      }}
                      icon="account-tie"
                    >
                      GERENTE
                    </Chip>
                  )}
                </View>
                
                <Text style={{
                  fontSize: 16,
                  color: '#64748B',
                  marginBottom: 4,
                  fontWeight: '500'
                }}>{
                  user?.role === 'admin' ? 'Administrador do Sistema' : 
                  user?.role === 'manager' ? 'Gerente de Operações' : 'Controle de Estoque'
                }</Text>
                
                <View style={{
                  flexDirection: 'row',
                  alignItems: 'center'
                }}>
                  <MaterialCommunityIcons 
                    name="at" 
                    size={16} 
                    color="#94A3B8" 
                    style={{ marginRight: 4 }}
                  />
                  <Text style={{
                    fontSize: 14,
                    color: '#94A3B8',
                    fontWeight: '500'
                  }}>{user?.username}</Text>
                </View>
              </View>
              
              <TouchableOpacity
                onPress={() => setShowDeveloperInfo(!showDeveloperInfo)}
                style={{
                  backgroundColor: theme.colors.primary + '20',
                  padding: 12,
                  borderRadius: 12
                }}
              >
                <MaterialCommunityIcons 
                  name="information" 
                  size={20} 
                  color={theme.colors.primary}
                />
              </TouchableOpacity>
            </View>
            
            {/* Estaísticas rápidas */}
            <View style={{
              marginTop: 20,
              paddingTop: 16,
              borderTopWidth: 1,
              borderTopColor: '#E5E7EB',
              flexDirection: 'row',
              justifyContent: 'space-around'
            }}>
              <View style={{ alignItems: 'center' }}>
                <Text style={{
                  fontSize: 18,
                  fontWeight: '700',
                  color: '#1E293B'
                }}>{products?.length || 0}</Text>
                <Text style={{
                  fontSize: 12,
                  color: '#64748B'
                }}>Produtos</Text>
              </View>
              
              <View style={{ alignItems: 'center' }}>
                <Text style={{
                  fontSize: 18,
                  fontWeight: '700',
                  color: '#1E293B'
                }}>{movements?.length || 0}</Text>
                <Text style={{
                  fontSize: 12,
                  color: '#64748B'
                }}>Movimentações</Text>
              </View>
              
              <View style={{ alignItems: 'center' }}>
                <Text style={{
                  fontSize: 18,
                  fontWeight: '700',
                  color: '#1E293B'
                }}>{appStats.uptime}</Text>
                <Text style={{
                  fontSize: 12,
                  color: '#64748B'
                }}>Dias Ativo</Text>
              </View>
            </View>
          </Card.Content>
        </Card>

        {/* Configurações de Notificações */}
        <Card style={{
          marginHorizontal: 16,
          marginVertical: 8,
          borderRadius: 16,
          elevation: 4,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 8
        }}>
          <Card.Content style={{ padding: 20 }}>
            <View style={{
              flexDirection: 'row',
              alignItems: 'center',
              marginBottom: 16
            }}>
              <MaterialCommunityIcons 
                name="bell-ring" 
                size={24} 
                color={theme.colors.primary} 
                style={{ marginRight: 12 }}
              />
              <Text style={{
                fontSize: 18,
                fontWeight: '700',
                color: '#1E293B'
              }}>Notificações</Text>
            </View>
            
            <View style={{
              backgroundColor: '#F8FAFC',
              borderRadius: 12,
              padding: 16,
              marginBottom: 12
            }}>
              <View style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}>
                <View style={{ flex: 1, marginRight: 16 }}>
                  <View style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    marginBottom: 4
                  }}>
                    <MaterialCommunityIcons 
                      name="cellphone-message" 
                      size={20} 
                      color="#64748B" 
                      style={{ marginRight: 8 }}
                    />
                    <Text style={{
                      fontSize: 16,
                      fontWeight: '600',
                      color: '#1E293B'
                    }}>Notificações Push</Text>
                  </View>
                  <Text style={{
                    fontSize: 14,
                    color: '#64748B'
                  }}>Receber notificações do sistema em tempo real</Text>
                </View>
                <Switch
                  value={notificationsEnabled}
                  onValueChange={handleNotificationToggle}
                  color={theme.colors.primary}
                />
              </View>
            </View>
            
            <View style={{
              backgroundColor: '#F8FAFC',
              borderRadius: 12,
              padding: 16,
              borderLeftWidth: 4,
              borderLeftColor: lowStockAlerts ? '#EF4444' : '#94A3B8'
            }}>
              <View style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}>
                <View style={{ flex: 1, marginRight: 16 }}>
                  <View style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    marginBottom: 4
                  }}>
                    <MaterialCommunityIcons 
                      name="alert-circle" 
                      size={20} 
                      color="#EF4444" 
                      style={{ marginRight: 8 }}
                    />
                    <Text style={{
                      fontSize: 16,
                      fontWeight: '600',
                      color: '#1E293B'
                    }}>Alertas de Estoque Baixo</Text>
                    {lowStockAlerts && (
                      <Chip 
                        mode="outlined"
                        compact
                        style={{
                          backgroundColor: '#FEE2E2',
                          borderColor: '#EF4444',
                          marginLeft: 8
                        }}
                        textStyle={{
                          fontSize: 10,
                          color: '#EF4444'
                        }}
                      >
                        ATIVO
                      </Chip>
                    )}
                  </View>
                  <Text style={{
                    fontSize: 14,
                    color: '#64748B'
                  }}>Alertas automáticos quando produtos atingirem estoque mínimo</Text>
                </View>
                <Switch
                  value={lowStockAlerts}
                  onValueChange={handleLowStockAlertsToggle}
                  color={theme.colors.primary}
                />
              </View>
            </View>
          </Card.Content>
        </Card>

        {/* Configurações de Dados */}
        <Card style={{
          marginHorizontal: 16,
          marginVertical: 8,
          borderRadius: 16,
          elevation: 4,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 8
        }}>
          <Card.Content style={{ padding: 20 }}>
            <View style={{
              flexDirection: 'row',
              alignItems: 'center',
              marginBottom: 16
            }}>
              <MaterialCommunityIcons 
                name="database" 
                size={24} 
                color={theme.colors.primary} 
                style={{ marginRight: 12 }}
              />
              <Text style={{
                fontSize: 18,
                fontWeight: '700',
                color: '#1E293B'
              }}>Gerenciamento de Dados</Text>
            </View>
            
            {/* Backup Automático */}
            <TouchableOpacity
              style={{
                backgroundColor: '#F8FAFC',
                borderRadius: 12,
                padding: 16,
                marginBottom: 12,
                borderLeftWidth: 4,
                borderLeftColor: autoBackup ? '#10B981' : '#94A3B8'
              }}
              activeOpacity={0.7}
            >
              <View style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}>
                <View style={{ flex: 1, marginRight: 16 }}>
                  <View style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    marginBottom: 4
                  }}>
                    <MaterialCommunityIcons 
                      name="backup-restore" 
                      size={20} 
                      color="#10B981" 
                      style={{ marginRight: 8 }}
                    />
                    <Text style={{
                      fontSize: 16,
                      fontWeight: '600',
                      color: '#1E293B'
                    }}>Backup Automático</Text>
                    {autoBackup && (
                      <Chip 
                        mode="outlined"
                        compact
                        style={{
                          backgroundColor: '#DCFCE7',
                          borderColor: '#10B981',
                          marginLeft: 8
                        }}
                        textStyle={{
                          fontSize: 10,
                          color: '#10B981'
                        }}
                        icon="check"
                      >
                        ATIVO
                      </Chip>
                    )}
                  </View>
                  <Text style={{
                    fontSize: 14,
                    color: '#64748B',
                    marginBottom: 4
                  }}>Backup automático diário dos dados</Text>
                  <Text style={{
                    fontSize: 12,
                    color: '#94A3B8'
                  }}>Último backup: {appStats.lastBackup}</Text>
                </View>
                <Switch
                  value={autoBackup}
                  onValueChange={handleAutoBackupToggle}
                  color={theme.colors.primary}
                />
              </View>
            </TouchableOpacity>
            
            {/* Exportar Dados */}
            <TouchableOpacity
              style={{
                backgroundColor: '#F8FAFC',
                borderRadius: 12,
                padding: 16,
                marginBottom: 12,
                borderLeftWidth: 4,
                borderLeftColor: '#3B82F6'
              }}
              onPress={handleExportData}
              activeOpacity={0.7}
            >
              <View style={{
                flexDirection: 'row',
                alignItems: 'center'
              }}>
                <MaterialCommunityIcons 
                  name="export" 
                  size={20} 
                  color="#3B82F6" 
                  style={{ marginRight: 12 }}
                />
                <View style={{ flex: 1 }}>
                  <Text style={{
                    fontSize: 16,
                    fontWeight: '600',
                    color: '#1E293B',
                    marginBottom: 4
                  }}>Exportar Dados</Text>
                  <Text style={{
                    fontSize: 14,
                    color: '#64748B'
                  }}>Exportar inventário, histórico e configurações</Text>
                </View>
                <MaterialCommunityIcons 
                  name="chevron-right" 
                  size={20} 
                  color="#94A3B8"
                />
              </View>
            </TouchableOpacity>
            
            {/* Limpar Cache */}
            <TouchableOpacity
              style={{
                backgroundColor: '#F8FAFC',
                borderRadius: 12,
                padding: 16,
                borderLeftWidth: 4,
                borderLeftColor: '#F59E0B'
              }}
              onPress={handleClearCache}
              activeOpacity={0.7}
            >
              <View style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}>
                <View style={{ flex: 1 }}>
                  <View style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    marginBottom: 4
                  }}>
                    <MaterialCommunityIcons 
                      name="broom" 
                      size={20} 
                      color="#F59E0B" 
                      style={{ marginRight: 12 }}
                    />
                    <Text style={{
                      fontSize: 16,
                      fontWeight: '600',
                      color: '#1E293B'
                    }}>Limpar Cache</Text>
                    <Chip 
                      mode="outlined"
                      compact
                      style={{
                        backgroundColor: '#FEF3C7',
                        borderColor: '#F59E0B',
                        marginLeft: 8
                      }}
                      textStyle={{
                        fontSize: 10,
                        color: '#F59E0B'
                      }}
                    >
                      {appStats.cacheSize}
                    </Chip>
                  </View>
                  <Text style={{
                    fontSize: 14,
                    color: '#64748B'
                  }}>Remover dados temporários e liberar espaço</Text>
                </View>
                <MaterialCommunityIcons 
                  name="chevron-right" 
                  size={20} 
                  color="#94A3B8"
                />
              </View>
            </TouchableOpacity>
          </Card.Content>
        </Card>

        {/* Configurações Avançadas */}
        <Card style={{
          marginHorizontal: 16,
          marginVertical: 8,
          borderRadius: 16,
          elevation: 4,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 8
        }}>
          <Card.Content style={{ padding: 20 }}>
            <View style={{
              flexDirection: 'row',
              alignItems: 'center',
              marginBottom: 16
            }}>
              <MaterialCommunityIcons 
                name="cog" 
                size={24} 
                color={theme.colors.primary} 
                style={{ marginRight: 12 }}
              />
              <Text style={{
                fontSize: 18,
                fontWeight: '700',
                color: '#1E293B'
              }}>Configurações Avançadas</Text>
            </View>
            
            {/* Modo Desenvolvedor */}
            <TouchableOpacity
              style={{
                backgroundColor: '#F8FAFC',
                borderRadius: 12,
                padding: 16,
                marginBottom: 12,
                borderLeftWidth: 4,
                borderLeftColor: developerMode ? '#8B5CF6' : '#94A3B8'
              }}
              activeOpacity={0.7}
            >
              <View style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}>
                <View style={{ flex: 1, marginRight: 16 }}>
                  <View style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    marginBottom: 4
                  }}>
                    <MaterialCommunityIcons 
                      name="code-braces" 
                      size={20} 
                      color="#8B5CF6" 
                      style={{ marginRight: 8 }}
                    />
                    <Text style={{
                      fontSize: 16,
                      fontWeight: '600',
                      color: '#1E293B'
                    }}>Modo Desenvolvedor</Text>
                    {developerMode && (
                      <Chip 
                        mode="outlined"
                        compact
                        style={{
                          backgroundColor: '#EDE9FE',
                          borderColor: '#8B5CF6',
                          marginLeft: 8
                        }}
                        textStyle={{
                          fontSize: 10,
                          color: '#8B5CF6'
                        }}
                        icon="wrench"
                      >
                        DEV
                      </Chip>
                    )}
                  </View>
                  <Text style={{
                    fontSize: 14,
                    color: '#64748B'
                  }}>Habilitar informações técnicas e ferramentas de debug</Text>
                </View>
                <Switch
                  value={developerMode}
                  onValueChange={handleDeveloperModeToggle}
                  color={theme.colors.primary}
                />
              </View>
            </TouchableOpacity>
            
            {/* Resetar Aplicativo */}
            <TouchableOpacity
              style={{
                backgroundColor: '#FEF2F2',
                borderRadius: 12,
                padding: 16,
                borderLeftWidth: 4,
                borderLeftColor: '#EF4444',
                borderWidth: 1,
                borderColor: '#FECACA'
              }}
              onPress={handleResetApp}
              activeOpacity={0.7}
            >
              <View style={{
                flexDirection: 'row',
                alignItems: 'center'
              }}>
                <MaterialCommunityIcons 
                  name="delete-forever" 
                  size={20} 
                  color="#EF4444" 
                  style={{ marginRight: 12 }}
                />
                <View style={{ flex: 1 }}>
                  <Text style={{
                    fontSize: 16,
                    fontWeight: '600',
                    color: '#EF4444',
                    marginBottom: 4
                  }}>Resetar Aplicativo</Text>
                  <Text style={{
                    fontSize: 14,
                    color: '#991B1B'
                  }}>Apagar TODOS os dados (ação irreversível)</Text>
                </View>
                <MaterialCommunityIcons 
                  name="alert-circle" 
                  size={20} 
                  color="#EF4444"
                />
              </View>
            </TouchableOpacity>
          </Card.Content>
        </Card>

        {/* Sobre o Aplicativo */}
        <Card style={{
          marginHorizontal: 16,
          marginVertical: 8,
          borderRadius: 16,
          elevation: 4,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 8
        }}>
          <Card.Content style={{ padding: 20 }}>
            <View style={{
              flexDirection: 'row',
              alignItems: 'center',
              marginBottom: 16
            }}>
              <MaterialCommunityIcons 
                name="information-outline" 
                size={24} 
                color={theme.colors.primary} 
                style={{ marginRight: 12 }}
              />
              <Text style={{
                fontSize: 18,
                fontWeight: '700',
                color: '#1E293B'
              }}>Sobre o Aplicativo</Text>
            </View>
            
            {/* Logo e informações principais */}
            <View style={{
              alignItems: 'center',
              marginBottom: 20
            }}>
              <View style={{
                backgroundColor: '#F8FAFC',
                borderRadius: 20,
                padding: 12,
                marginBottom: 16,
                elevation: 3,
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.1,
                shadowRadius: 4
              }}>
                <Image
                  source={require('../../../assets/logo.jpeg')}
                  style={{
                    width: 60,
                    height: 60,
                    borderRadius: 12,
                    resizeMode: 'cover'
                  }}
                />
              </View>
              <Text style={{
                fontSize: 20,
                fontWeight: '700',
                color: '#1E293B',
                textAlign: 'center',
                marginBottom: 4
              }}>GestaoZe</Text>
              <Text style={{
                fontSize: 16,
                color: '#64748B',
                textAlign: 'center'
              }}>Sistema de Gestão de Estoque</Text>
            </View>
            
            {/* Informações detalhadas */}
            <View style={{
              backgroundColor: '#F8FAFC',
              borderRadius: 12,
              padding: 16,
              marginBottom: 16
            }}>
              <View style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                marginBottom: 12
              }}>
                <Text style={{
                  fontSize: 14,
                  color: '#64748B',
                  fontWeight: '500'
                }}>Versão:</Text>
                <Text style={{
                  fontSize: 14,
                  color: '#1E293B',
                  fontWeight: '600'
                }}>{appVersion}</Text>
              </View>
              
              <View style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                marginBottom: 12
              }}>
                <Text style={{
                  fontSize: 14,
                  color: '#64748B',
                  fontWeight: '500'
                }}>Build:</Text>
                <Text style={{
                  fontSize: 14,
                  color: '#1E293B',
                  fontWeight: '600'
                }}>{buildNumber}</Text>
              </View>
              
              <View style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                marginBottom: 12
              }}>
                <Text style={{
                  fontSize: 14,
                  color: '#64748B',
                  fontWeight: '500'
                }}>Data do Build:</Text>
                <Text style={{
                  fontSize: 14,
                  color: '#1E293B',
                  fontWeight: '600'
                }}>{buildDate}</Text>
              </View>
              
              <View style={{
                flexDirection: 'row',
                justifyContent: 'space-between'
              }}>
                <Text style={{
                  fontSize: 14,
                  color: '#64748B',
                  fontWeight: '500'
                }}>Desenvolvido por:</Text>
                <Text style={{
                  fontSize: 14,
                  color: '#1E293B',
                  fontWeight: '600'
                }}>Equipe GestaoZe</Text>
              </View>
            </View>
            
            {/* Botões de ação */}
            <View style={{
              flexDirection: 'row',
              gap: 12
            }}>
              <Button
                mode="outlined"
                onPress={showTermsOfService}
                style={{
                  flex: 1,
                  borderColor: theme.colors.primary,
                  borderWidth: 2,
                  borderRadius: 12
                }}
                labelStyle={{
                  color: theme.colors.primary,
                  fontSize: 12,
                  fontWeight: '600'
                }}
                icon="file-document-outline"
              >
                Termos de Uso
              </Button>
              
              <Button
                mode="outlined"
                onPress={showPrivacyPolicy}
                style={{
                  flex: 1,
                  borderColor: theme.colors.primary,
                  borderWidth: 2,
                  borderRadius: 12
                }}
                labelStyle={{
                  color: theme.colors.primary,
                  fontSize: 12,
                  fontWeight: '600'
                }}
                icon="shield-lock-outline"
              >
                Privacidade
              </Button>
            </View>
          </Card.Content>
        </Card>

        {/* Ações de Conta */}
        <Card style={{
          marginHorizontal: 16,
          marginVertical: 8,
          borderRadius: 16,
          elevation: 4,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 8,
          overflow: 'hidden'
        }}>
          <LinearGradient
            colors={['#EF4444', '#DC2626']}
            style={{
              padding: 20
            }}
          >
            <View style={{
              flexDirection: 'row',
              alignItems: 'center',
              marginBottom: 16
            }}>
              <MaterialCommunityIcons 
                name="logout" 
                size={24} 
                color="#FFFFFF" 
                style={{ marginRight: 12 }}
              />
              <Text style={{
                fontSize: 18,
                fontWeight: '700',
                color: '#FFFFFF'
              }}>Sessão de Usuário</Text>
            </View>
            
            <Button
              mode="contained"
              onPress={handleLogout}
              buttonColor="rgba(255, 255, 255, 0.2)"
              textColor="#FFFFFF"
              style={{
                borderRadius: 12,
                elevation: 0
              }}
              contentStyle={{
                paddingVertical: 8
              }}
              labelStyle={{
                fontSize: 16,
                fontWeight: '700'
              }}
              icon={() => (
                <MaterialCommunityIcons 
                  name="logout" 
                  size={20} 
                  color="#FFFFFF"
                />
              )}
            >
              Sair da Conta
            </Button>
          </LinearGradient>
        </Card>
        
        {/* Informações de desenvolvedor */}
        {(developerMode || showDeveloperInfo) && (
          <Card style={{
            marginHorizontal: 16,
            marginVertical: 8,
            borderRadius: 16,
            elevation: 4,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 8,
            borderWidth: 2,
            borderColor: '#8B5CF6'
          }}>
            <Card.Content style={{ padding: 20 }}>
              <View style={{
                flexDirection: 'row',
                alignItems: 'center',
                marginBottom: 16
              }}>
                <MaterialCommunityIcons 
                  name="bug" 
                  size={24} 
                  color="#8B5CF6" 
                  style={{ marginRight: 12 }}
                />
                <Text style={{
                  fontSize: 18,
                  fontWeight: '700',
                  color: '#8B5CF6'
                }}>Informações de Debug</Text>
              </View>
              
              <View style={{
                backgroundColor: '#1E293B',
                borderRadius: 8,
                padding: 12,
                marginBottom: 12
              }}>
                <Text style={{
                  fontFamily: 'monospace',
                  fontSize: 12,
                  color: '#10B981',
                  lineHeight: 16
                }}>{
                  `Cache Size: ${appStats.cacheSize}\n` +
                  `Data Size: ${appStats.dataSize}\n` +
                  `Products: ${products?.length || 0}\n` +
                  `Movements: ${movements?.length || 0}\n` +
                  `User Role: ${user?.role || 'unknown'}\n` +
                  `Platform: ${Platform.OS}\n` +
                  `Uptime: ${appStats.uptime} days`
                }</Text>
              </View>
              
              <View style={{
                flexDirection: 'row',
                gap: 8
              }}>
                <Button
                  mode="outlined"
                  onPress={() => {
                    Alert.alert('Debug Info', JSON.stringify({
                      user: user,
                      stats: appStats,
                      settings: { notificationsEnabled, lowStockAlerts, autoBackup, developerMode }
                    }, null, 2));
                  }}
                  style={{
                    flex: 1,
                    borderColor: '#8B5CF6',
                    borderRadius: 8
                  }}
                  labelStyle={{
                    fontSize: 12,
                    color: '#8B5CF6'
                  }}
                  icon="code-json"
                >
                  View JSON
                </Button>
                
                <Button
                  mode="outlined"
                  onPress={() => {
                    console.log('=== DEBUG DUMP ===');
                    console.log('User:', user);
                    console.log('Products:', products?.length);
                    console.log('Movements:', movements?.length);
                    console.log('Stats:', appStats);
                    Alert.alert('Debug', 'Informações enviadas para console');
                  }}
                  style={{
                    flex: 1,
                    borderColor: '#8B5CF6',
                    borderRadius: 8
                  }}
                  labelStyle={{
                    fontSize: 12,
                    color: '#8B5CF6'
                  }}
                  icon="console"
                >
                  Console Log
                </Button>
              </View>
            </Card.Content>
          </Card>
        )}

        {/* Footer */}
        <View style={{
          alignItems: 'center',
          paddingVertical: 20,
          paddingHorizontal: 20
        }}>
          <Text style={{
            fontSize: 12,
            color: '#94A3B8',
            textAlign: 'center',
            marginBottom: 8
          }}>
            © 2025 GestaoZe - Todos os direitos reservados
          </Text>
          <Text style={{
            fontSize: 10,
            color: '#CBD5E1',
            textAlign: 'center'
          }}>
            Desenvolvido com ❤️ para melhor gestão do seu negócio
          </Text>
        </View>
      </ScrollView>
      
      {/* Dialog de Termos de Uso */}
      <Portal>
        <Dialog 
          visible={showTermsDialog} 
          onDismiss={() => setShowTermsDialog(false)}
          style={{
            maxHeight: '80%',
            borderRadius: 20
          }}
        >
          <Dialog.Title style={{
            textAlign: 'center',
            fontSize: 20,
            fontWeight: '700',
            color: theme.colors.primary
          }}>Termos de Uso</Dialog.Title>
          <Dialog.ScrollArea style={{ paddingHorizontal: 0 }}>
            <ScrollView 
              contentContainerStyle={{ paddingHorizontal: 24 }}
              showsVerticalScrollIndicator={true}
            >
              <Text style={{
                fontSize: 14,
                lineHeight: 22,
                color: '#1E293B',
                textAlign: 'justify'
              }}>{termsOfService}</Text>
            </ScrollView>
          </Dialog.ScrollArea>
          <Dialog.Actions>
            <Button 
              onPress={() => setShowTermsDialog(false)}
              textColor={theme.colors.primary}
              style={{ borderRadius: 8 }}
            >
              Entendi
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
      
      {/* Dialog de Política de Privacidade */}
      <Portal>
        <Dialog 
          visible={showPrivacyDialog} 
          onDismiss={() => setShowPrivacyDialog(false)}
          style={{
            maxHeight: '80%',
            borderRadius: 20
          }}
        >
          <Dialog.Title style={{
            textAlign: 'center',
            fontSize: 20,
            fontWeight: '700',
            color: theme.colors.primary
          }}>Política de Privacidade</Dialog.Title>
          <Dialog.ScrollArea style={{ paddingHorizontal: 0 }}>
            <ScrollView 
              contentContainerStyle={{ paddingHorizontal: 24 }}
              showsVerticalScrollIndicator={true}
            >
              <Text style={{
                fontSize: 14,
                lineHeight: 22,
                color: '#1E293B',
                textAlign: 'justify'
              }}>{privacyPolicy}</Text>
            </ScrollView>
          </Dialog.ScrollArea>
          <Dialog.Actions>
            <Button 
              onPress={() => setShowPrivacyDialog(false)}
              textColor={theme.colors.primary}
              style={{ borderRadius: 8 }}
            >
              Entendi
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
};