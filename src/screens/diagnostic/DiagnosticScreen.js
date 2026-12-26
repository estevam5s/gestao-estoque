import React, { useState } from 'react';
import { View, ScrollView, Alert } from 'react-native';
import { Card, Text, Button, ActivityIndicator, Chip } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { AppHeader } from '../../components/common/AppHeader';
import { theme } from '../../constants/theme';
import { diagnosticService } from '../../services/diagnosticService';

export const DiagnosticScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);

  const runDiagnostic = async () => {
    setLoading(true);
    try {
      const diagnosticResults = await diagnosticService.runFullDiagnostic();
      setResults(diagnosticResults);
    } catch (error) {
      Alert.alert('Erro', 'Falha ao executar diagnóstico: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (success) => {
    return success ? 'check-circle' : 'alert-circle';
  };

  const getStatusColor = (success) => {
    return success ? '#4CAF50' : '#F44336';
  };

  const renderConnectionStatus = () => {
    if (!results?.connection) return null;

    return (
      <Card style={{ marginBottom: 16, elevation: 3 }}>
        <Card.Title 
          title="Conexão com Supabase"
          left={(props) => (
            <MaterialCommunityIcons 
              {...props} 
              name={getStatusIcon(results.connection.success)}
              color={getStatusColor(results.connection.success)}
            />
          )}
        />
        <Card.Content>
          <Text variant="bodyMedium" style={{ color: getStatusColor(results.connection.success) }}>
            {results.connection.success ? results.connection.message : results.connection.error}
          </Text>
        </Card.Content>
      </Card>
    );
  };

  const renderTablesStatus = () => {
    if (!results?.tables) return null;

    return (
      <Card style={{ marginBottom: 16, elevation: 3 }}>
        <Card.Title 
          title="Status das Tabelas"
          left={(props) => <MaterialCommunityIcons {...props} name="table" />}
        />
        <Card.Content>
          {Object.entries(results.tables).map(([tableName, tableInfo]) => (
            <View key={tableName} style={{ 
              flexDirection: 'row', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              marginBottom: 8 
            }}>
              <Text variant="bodyMedium">{tableName}</Text>
              <Chip 
                mode="flat"
                style={{ backgroundColor: getStatusColor(tableInfo.exists) }}
                textStyle={{ color: '#fff' }}
              >
                {tableInfo.exists ? 'Existe' : 'Não encontrada'}
              </Chip>
            </View>
          ))}
        </Card.Content>
      </Card>
    );
  };

  const renderDataStatus = () => {
    if (!results?.data) return null;

    return (
      <Card style={{ marginBottom: 16, elevation: 3 }}>
        <Card.Title 
          title="Dados nas Tabelas"
          left={(props) => <MaterialCommunityIcons {...props} name="database" />}
        />
        <Card.Content>
          {Object.entries(results.data)
            .filter(([key]) => key !== 'error')
            .map(([tableName, tableData]) => (
            <View key={tableName} style={{ marginBottom: 12 }}>
              <View style={{ 
                flexDirection: 'row', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                marginBottom: 4 
              }}>
                <Text variant="bodyMedium" style={{ fontWeight: '600' }}>{tableName}</Text>
                <Text variant="bodyMedium" style={{ color: theme.colors.primary }}>
                  {tableData.count} registros
                </Text>
              </View>
              
              {tableData.error && (
                <Text variant="bodySmall" style={{ color: '#F44336' }}>
                  Erro: {tableData.error}
                </Text>
              )}
              
              {tableData.data && tableData.data.length > 0 && (
                <View style={{ marginTop: 4 }}>
                  <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                    Exemplos: {tableData.data.slice(0, 2).map(item => 
                      item.nome || item.email || item.id
                    ).join(', ')}
                  </Text>
                </View>
              )}
            </View>
          ))}
        </Card.Content>
      </Card>
    );
  };

  const renderInsertTest = () => {
    if (!results?.insertTest) return null;

    return (
      <Card style={{ marginBottom: 16, elevation: 3 }}>
        <Card.Title 
          title="Teste de Inserção"
          left={(props) => (
            <MaterialCommunityIcons 
              {...props} 
              name={getStatusIcon(results.insertTest.success)}
              color={getStatusColor(results.insertTest.success)}
            />
          )}
        />
        <Card.Content>
          <Text variant="bodyMedium" style={{ color: getStatusColor(results.insertTest.success) }}>
            {results.insertTest.success ? results.insertTest.message : results.insertTest.error}
          </Text>
        </Card.Content>
      </Card>
    );
  };

  const renderSummary = () => {
    if (!results) return null;

    const issues = [];
    
    if (!results.connection?.success) {
      issues.push('Falha na conexão com Supabase');
    }
    
    const missingTables = Object.entries(results.tables || {})
      .filter(([_, info]) => !info.exists)
      .map(([name]) => name);
    
    if (missingTables.length > 0) {
      issues.push(`Tabelas não encontradas: ${missingTables.join(', ')}`);
    }
    
    if (!results.insertTest?.success) {
      issues.push('Falha no teste de inserção');
    }

    return (
      <Card style={{ marginBottom: 16, elevation: 3 }}>
        <Card.Title 
          title="Resumo do Diagnóstico"
          left={(props) => (
            <MaterialCommunityIcons 
              {...props} 
              name={issues.length === 0 ? 'check-circle' : 'alert-circle'}
              color={issues.length === 0 ? '#4CAF50' : '#FF9800'}
            />
          )}
        />
        <Card.Content>
          {issues.length === 0 ? (
            <Text variant="bodyMedium" style={{ color: '#4CAF50' }}>
              ✅ Todos os testes passaram! O banco está funcionando corretamente.
            </Text>
          ) : (
            <View>
              <Text variant="bodyMedium" style={{ color: '#FF9800', marginBottom: 8 }}>
                ⚠️ Problemas encontrados:
              </Text>
              {issues.map((issue, index) => (
                <Text key={index} variant="bodySmall" style={{ marginLeft: 16, marginBottom: 4 }}>
                  • {issue}
                </Text>
              ))}
            </View>
          )}
        </Card.Content>
      </Card>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <AppHeader 
        title="Diagnóstico do Banco" 
        subtitle="Verificar conexão e estrutura"
      />

      <ScrollView style={{ flex: 1, padding: 16 }}>
        <Card style={{ marginBottom: 16, elevation: 3 }}>
          <Card.Content style={{ padding: 24, alignItems: 'center' }}>
            <MaterialCommunityIcons 
              name="stethoscope" 
              size={48} 
              color={theme.colors.primary} 
              style={{ marginBottom: 16 }}
            />
            <Text variant="titleMedium" style={{ textAlign: 'center', marginBottom: 8 }}>
              Diagnóstico do Sistema
            </Text>
            <Text variant="bodyMedium" style={{ textAlign: 'center', color: theme.colors.onSurfaceVariant }}>
              Execute um teste completo da conexão com o banco de dados
            </Text>
            
            <Button
              mode="contained"
              onPress={runDiagnostic}
              disabled={loading}
              style={{ marginTop: 24, minWidth: 200 }}
              contentStyle={{ paddingVertical: 8 }}
            >
              {loading ? 'Executando...' : 'Executar Diagnóstico'}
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
            {renderConnectionStatus()}
            {renderTablesStatus()}
            {renderDataStatus()}
            {renderInsertTest()}
            
            <Card style={{ marginBottom: 24, elevation: 2 }}>
              <Card.Content>
                <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                  Diagnóstico executado em: {new Date(results.timestamp).toLocaleString('pt-BR')}
                </Text>
              </Card.Content>
            </Card>
          </>
        )}
      </ScrollView>
    </View>
  );
};