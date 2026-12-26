import React, { useState } from 'react';
import { View, ScrollView, Alert } from 'react-native';
import { Card, Text, Button, ActivityIndicator, Chip } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { AppHeader } from '../../components/common/AppHeader';
import { theme } from '../../constants/theme';
import { writeTestService } from '../../services/writeTestService';

export const WriteTestScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);

  const runTests = async () => {
    setLoading(true);
    try {
      const testResults = await writeTestService.runAllTests();
      setResults(testResults);
    } catch (error) {
      Alert.alert('Erro', 'Falha ao executar testes: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (success) => {
    return success ? '#4CAF50' : '#F44336';
  };

  const renderSummary = () => {
    if (!results?.summary) return null;

    const isWorking = results.summary.overallStatus === 'FUNCIONANDO';

    return (
      <Card style={{ marginBottom: 16, elevation: 3 }}>
        <Card.Title 
          title="Resumo dos Testes"
          left={(props) => (
            <MaterialCommunityIcons 
              {...props} 
              name={isWorking ? 'check-circle' : 'alert-circle'}
              color={isWorking ? '#4CAF50' : '#F44336'}
            />
          )}
        />
        <Card.Content>
          <Text variant="titleMedium" style={{ 
            color: isWorking ? '#4CAF50' : '#F44336', 
            fontWeight: '600',
            marginBottom: 16
          }}>
            {results.summary.overallStatus}
          </Text>

          <View style={{ marginBottom: 8 }}>
            <Text variant="bodyMedium">📝 Inserção: {results.summary.insertTests}</Text>
          </View>
          <View style={{ marginBottom: 8 }}>
            <Text variant="bodyMedium">✏️ Atualização: {results.summary.updateTests}</Text>
          </View>
          <View style={{ marginBottom: 8 }}>
            <Text variant="bodyMedium">👁️ Leitura: {results.summary.readPermissions}</Text>
          </View>
          <View style={{ marginBottom: 8 }}>
            <Text variant="bodyMedium">✍️ Escrita: {results.summary.writePermissions}</Text>
          </View>

          {!isWorking && (
            <Text variant="bodySmall" style={{ 
              color: '#F44336', 
              marginTop: 12, 
              fontStyle: 'italic' 
            }}>
              ⚠️ Problemas detectados. Verifique as configurações RLS do Supabase.
            </Text>
          )}
        </Card.Content>
      </Card>
    );
  };

  const renderInsertTests = () => {
    if (!results?.insertTests) return null;

    return (
      <Card style={{ marginBottom: 16, elevation: 3 }}>
        <Card.Title 
          title="Testes de Inserção"
          left={(props) => <MaterialCommunityIcons {...props} name="plus-circle" />}
        />
        <Card.Content>
          {Object.entries(results.insertTests.tests).map(([testName, testResult]) => (
            <View key={testName} style={{ marginBottom: 12 }}>
              <View style={{ 
                flexDirection: 'row', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                marginBottom: 4
              }}>
                <Text variant="bodyMedium" style={{ fontWeight: '600' }}>
                  {testName.charAt(0).toUpperCase() + testName.slice(1)}
                </Text>
                <Chip 
                  mode="flat"
                  compact
                  style={{ backgroundColor: getStatusColor(testResult.success) }}
                  textStyle={{ color: '#fff', fontSize: 12 }}
                >
                  {testResult.success ? '✅ OK' : '❌ ERRO'}
                </Chip>
              </View>
              
              {!testResult.success && (
                <Text variant="bodySmall" style={{ 
                  color: '#F44336', 
                  marginLeft: 8,
                  fontStyle: 'italic' 
                }}>
                  {testResult.error}
                </Text>
              )}
              
              {testResult.success && testResult.data && (
                <Text variant="bodySmall" style={{ 
                  color: theme.colors.onSurfaceVariant,
                  marginLeft: 8
                }}>
                  ✓ ID gerado: {testResult.data.id?.slice(0, 8)}...
                </Text>
              )}
            </View>
          ))}
        </Card.Content>
      </Card>
    );
  };

  const renderPermissionTests = () => {
    if (!results?.permissionTests) return null;

    return (
      <Card style={{ marginBottom: 16, elevation: 3 }}>
        <Card.Title 
          title="Permissões das Tabelas"
          left={(props) => <MaterialCommunityIcons {...props} name="shield-account" />}
        />
        <Card.Content>
          {Object.entries(results.permissionTests.permissions).map(([tableName, permissions]) => (
            <View key={tableName} style={{ 
              marginBottom: 12,
              padding: 8,
              backgroundColor: theme.colors.surfaceVariant,
              borderRadius: 4
            }}>
              <Text variant="bodyMedium" style={{ fontWeight: '600', marginBottom: 4 }}>
                {tableName}
              </Text>
              
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <MaterialCommunityIcons 
                    name="eye" 
                    size={16} 
                    color={getStatusColor(permissions.read)} 
                  />
                  <Text variant="bodySmall" style={{ marginLeft: 4 }}>
                    Ler: {permissions.read ? 'OK' : 'Erro'}
                  </Text>
                </View>
                
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <MaterialCommunityIcons 
                    name="pencil" 
                    size={16} 
                    color={getStatusColor(permissions.write)} 
                  />
                  <Text variant="bodySmall" style={{ marginLeft: 4 }}>
                    Escrever: {permissions.write ? 'OK' : 'Erro'}
                  </Text>
                </View>
              </View>
              
              {(!permissions.read || !permissions.write) && (
                <Text variant="bodySmall" style={{ 
                  color: '#F44336', 
                  marginTop: 4,
                  fontSize: 10
                }}>
                  {permissions.readError || permissions.writeError}
                </Text>
              )}
            </View>
          ))}
        </Card.Content>
      </Card>
    );
  };

  const renderSolutions = () => {
    if (!results || results.summary.overallStatus === 'FUNCIONANDO') return null;

    return (
      <Card style={{ marginBottom: 16, elevation: 3 }}>
        <Card.Title 
          title="🔧 Soluções Recomendadas"
          left={(props) => <MaterialCommunityIcons {...props} name="wrench" />}
        />
        <Card.Content>
          <Text variant="bodyMedium" style={{ marginBottom: 12, fontWeight: '600' }}>
            Para resolver os problemas encontrados:
          </Text>
          
          <Text variant="bodySmall" style={{ marginBottom: 8 }}>
            1. 🌐 <Text style={{ fontWeight: '600' }}>Acesse seu Supabase:</Text>
          </Text>
          <Text variant="bodySmall" style={{ marginLeft: 16, marginBottom: 8 }}>
            https://cxusoclwtixtjwghjlcj.supabase.co
          </Text>
          
          <Text variant="bodySmall" style={{ marginBottom: 8 }}>
            2. 🔒 <Text style={{ fontWeight: '600' }}>Configure as Políticas RLS:</Text>
          </Text>
          <Text variant="bodySmall" style={{ marginLeft: 16, marginBottom: 8 }}>
            Authentication → Policies → Adicionar política para cada tabela
          </Text>
          
          <Text variant="bodySmall" style={{ marginBottom: 8 }}>
            3. ⚙️ <Text style={{ fontWeight: '600' }}>Política recomendada:</Text>
          </Text>
          <Text variant="bodySmall" style={{ 
            marginLeft: 16, 
            marginBottom: 8,
            fontFamily: 'monospace',
            backgroundColor: '#f5f5f5',
            padding: 8,
            borderRadius: 4
          }}>
            Policy name: Enable all for service role{'\n'}
            Allowed operation: All{'\n'}
            Target roles: service_role{'\n'}
            Using expression: true
          </Text>
          
          <Text variant="bodySmall" style={{ marginBottom: 8 }}>
            4. 🗄️ <Text style={{ fontWeight: '600' }}>Execute o script SQL:</Text>
          </Text>
          <Text variant="bodySmall" style={{ marginLeft: 16 }}>
            menu_planning_simplified.sql
          </Text>
        </Card.Content>
      </Card>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <AppHeader 
        title="Teste de Escrita" 
        subtitle="Verificar operações no banco"
      />

      <ScrollView style={{ flex: 1, padding: 16 }}>
        <Card style={{ marginBottom: 16, elevation: 3 }}>
          <Card.Content style={{ padding: 24, alignItems: 'center' }}>
            <MaterialCommunityIcons 
              name="database-edit" 
              size={48} 
              color={theme.colors.primary} 
              style={{ marginBottom: 16 }}
            />
            <Text variant="titleMedium" style={{ textAlign: 'center', marginBottom: 8 }}>
              Testes de Operações de Escrita
            </Text>
            <Text variant="bodyMedium" style={{ textAlign: 'center', color: theme.colors.onSurfaceVariant }}>
              Verifica se o app consegue inserir e atualizar dados no Supabase
            </Text>
            
            <Button
              mode="contained"
              onPress={runTests}
              disabled={loading}
              style={{ marginTop: 24, minWidth: 200 }}
              contentStyle={{ paddingVertical: 8 }}
            >
              {loading ? 'Testando...' : 'Executar Testes'}
            </Button>
            
            {loading && (
              <ActivityIndicator 
                size="large" 
                color={theme.colors.primary}
                style={{ marginTop: 16 }}
              />
            )}
          </Card.Content>
        </Card>

        {results && (
          <>
            {renderSummary()}
            {renderInsertTests()}
            {renderPermissionTests()}
            {renderSolutions()}
            
            <Card style={{ marginBottom: 24, elevation: 2 }}>
              <Card.Content>
                <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                  Testes executados em: {new Date(results.timestamp).toLocaleString('pt-BR')}
                </Text>
              </Card.Content>
            </Card>
          </>
        )}
      </ScrollView>
    </View>
  );
};