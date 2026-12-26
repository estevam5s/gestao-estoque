import React, { useState, useEffect } from 'react';
import { View, ScrollView, Alert } from 'react-native';
import { Card, Button, TextInput, ActivityIndicator, Text } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { AppHeader } from '../../components/common/AppHeader';
import { MarkdownText } from '../../components/common/MarkdownText';
import { useApp } from '../../context/AppContext';
import { consultAI } from '../../services/aiService';
import { theme } from '../../constants/theme';
import { styles } from '../../styles/styles';

export const AIAnalysisScreen = ({ navigation }) => {
  const { products, getAIRecommendations } = useApp();
  const [analysisResult, setAnalysisResult] = useState('');
  const [customPrompt, setCustomPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  
  useEffect(() => {
    loadInitialAnalysis();
  }, []);
  
  const loadInitialAnalysis = async () => {
    if (loading) return; // Evita múltiplas chamadas simultâneas
    
    setLoading(true);
    try {
      if (!getAIRecommendations || typeof getAIRecommendations !== 'function') {
        throw new Error('Serviço de IA não disponível');
      }
      
      const result = await getAIRecommendations();
      if (result && typeof result === 'string') {
        setAnalysisResult(result);
      } else {
        throw new Error('Resposta inválida da IA');
      }
    } catch (error) {
      console.error('Erro ao carregar análise:', error);
      const errorMessage = error?.message || 'Não foi possível carregar a análise inicial';
      Alert.alert('Erro', errorMessage);
      setAnalysisResult('# ❌ Erro\n\nNão foi possível carregar a análise inicial. Tente novamente em alguns minutos.');
    } finally {
      setLoading(false);
    }
  };
  
  const handleCustomAnalysis = async () => {
    const trimmedPrompt = customPrompt?.trim();
    if (!trimmedPrompt) {
      Alert.alert('Erro', 'Por favor, digite sua pergunta');
      return;
    }
    
    if (loading) return; // Evita múltiplas chamadas simultâneas
    
    setLoading(true);
    try {
      if (!consultAI || typeof consultAI !== 'function') {
        throw new Error('Serviço de IA não disponível');
      }
      
      const inventoryContext = (products || []).map(item => {
        if (!item || !item.name) return null;
        return `${item.name}: ${item.current_stock || 0} ${item.unit || 'un'} (categoria: ${item.category || 'N/A'}, preço: R$ ${item.sale_price || 0})`;
      }).filter(Boolean).join('\n');
      
      if (!inventoryContext) {
        throw new Error('Nenhum produto encontrado no estoque');
      }
      
      const fullPrompt = `
Contexto do estoque atual do estabelecimento "GestaoZe":
${inventoryContext}

Pergunta do usuário: ${trimmedPrompt}

Por favor, responda considerando o contexto do estoque acima e forneça sugestões práticas e específicas.
`;
      
      const result = await consultAI(fullPrompt);
      if (result && typeof result === 'string') {
        setAnalysisResult(result);
      } else {
        throw new Error('Resposta inválida da IA');
      }
    } catch (error) {
      console.error('Erro na análise personalizada:', error);
      const errorMessage = error?.message || 'Não foi possível obter resposta da IA';
      Alert.alert('Erro', errorMessage);
      setAnalysisResult(`# ❌ Erro na Análise\n\nNão foi possível processar sua pergunta: "${trimmedPrompt}"\n\nTente reformular a pergunta ou tente novamente em alguns minutos.`);
    } finally {
      setLoading(false);
    }
  };
  
  const predefinedQuestions = [
    "Quais produtos devo reabastecer urgentemente?",
    "Como posso otimizar meus custos de estoque?",
    "Qual categoria consome mais recursos?",
    "Sugira um plano de compras para a próxima semana",
    "Como melhorar a rotatividade do estoque?",
    "Quais produtos têm melhor margem de lucro?",
    "Como reduzir desperdícios no estoque?",
    "Estratégias para aumentar a eficiência operacional"
  ];
  
  return (
    <View style={[styles.screenContainer, { backgroundColor: '#F1F5F9' }]}>
      <AppHeader navigation={navigation} title="Análise Inteligente" showBack />
      
      <ScrollView 
        style={[styles.aiAnalysisContent, { backgroundColor: 'transparent' }]}
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingVertical: 16,
          paddingBottom: 32
        }}
        showsVerticalScrollIndicator={false}
      >
        <Card style={[
          styles.aiPromptCard,
          {
            borderRadius: 16,
            elevation: 3,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 8,
            backgroundColor: '#FFFFFF',
            marginBottom: 16
          }
        ]}>
          <Card.Title 
            title="💬 Faça uma pergunta personalizada"
            titleStyle={{
              fontSize: 18,
              fontWeight: '700',
              color: '#1E293B'
            }}
            left={(props) => (
              <View style={{
                backgroundColor: theme.colors.primary + '15',
                borderRadius: 10,
                width: 40,
                height: 40,
                justifyContent: 'center',
                alignItems: 'center'
              }}>
                <Ionicons name="chatbubble-ellipses" size={20} color={theme.colors.primary} />
              </View>
            )}
          />
          <Card.Content style={{ paddingTop: 0 }}>
            <TextInput
              mode="outlined"
              label="Sua pergunta sobre o estoque..."
              value={customPrompt}
              onChangeText={setCustomPrompt}
              multiline
              numberOfLines={3}
              style={[
                styles.aiPromptInput,
                {
                  backgroundColor: '#FFFFFF',
                  borderRadius: 12,
                  marginBottom: 16
                }
              ]}
              placeholder="Ex: Como melhorar meu controle de estoque?"
              placeholderTextColor="#94A3B8"
            />
            <Button
              mode="contained"
              onPress={handleCustomAnalysis}
              loading={loading}
              disabled={loading}
              style={[
                styles.aiPromptButton,
                {
                  backgroundColor: theme.colors.primary,
                  borderRadius: 12,
                  paddingVertical: 6
                }
              ]}
              labelStyle={{
                fontSize: 16,
                fontWeight: '600',
                color: '#FFFFFF'
              }}
              icon={({ color, size }) => (
                <Ionicons 
                  name={loading ? "hourglass" : "send"} 
                  size={18} 
                  color="#FFFFFF" 
                />
              )}
            >
              {loading ? 'Analisando...' : 'Analisar com IA'}
            </Button>
          </Card.Content>
        </Card>
        
        <Card style={[
          styles.aiSuggestionsCard,
          {
            borderRadius: 16,
            elevation: 3,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 8,
            backgroundColor: '#FFFFFF',
            marginBottom: 16
          }
        ]}>
          <Card.Title 
            title="💡 Perguntas Sugeridas" 
            titleStyle={{
              fontSize: 18,
              fontWeight: '700',
              color: '#1E293B'
            }}
            left={(props) => (
              <View style={{
                backgroundColor: '#F59E0B15',
                borderRadius: 10,
                width: 40,
                height: 40,
                justifyContent: 'center',
                alignItems: 'center'
              }}>
                <Ionicons name="bulb" size={20} color="#F59E0B" />
              </View>
            )}
          />
          <Card.Content style={{ paddingTop: 0 }}>
            <View style={{
              flexDirection: 'row',
              flexWrap: 'wrap',
              gap: 8
            }}>
              {predefinedQuestions.map((question, index) => (
                <Button
                  key={index}
                  mode="outlined"
                  onPress={() => {
                    setCustomPrompt(question);
                    setTimeout(() => handleCustomAnalysis(), 100);
                  }}
                  style={[
                    styles.suggestionButton,
                    {
                      borderColor: '#E2E8F0',
                      borderRadius: 20,
                      marginBottom: 8,
                      paddingHorizontal: 4,
                      minWidth: '45%',
                      maxWidth: '100%'
                    }
                  ]}
                  labelStyle={{
                    fontSize: 12,
                    fontWeight: '500',
                    color: '#475569',
                    textAlign: 'left'
                  }}
                  disabled={loading}
                  compact
                >
                  {question}
                </Button>
              ))}
            </View>
          </Card.Content>
        </Card>
        
        <Card style={[
          styles.aiResultCard,
          {
            borderRadius: 16,
            elevation: 4,
            shadowColor: '#4F46E5',
            shadowOffset: { width: 0, height: 3 },
            shadowOpacity: 0.12,
            shadowRadius: 10,
            backgroundColor: '#FAFAFA',
            borderWidth: 1,
            borderColor: '#E0E7FF',
            marginBottom: 16
          }
        ]}>
          <Card.Title 
            title="🤖 Análise e Recomendações"
            titleStyle={{
              fontSize: 18,
              fontWeight: '700',
              color: '#1E293B'
            }}
            left={(props) => (
              <View style={{
                backgroundColor: '#4F46E515',
                borderRadius: 10,
                width: 40,
                height: 40,
                justifyContent: 'center',
                alignItems: 'center',
                borderWidth: 2,
                borderColor: '#4F46E530'
              }}>
                <Ionicons name="analytics" size={20} color="#4F46E5" />
              </View>
            )}
          />
          <Card.Content style={{ paddingTop: 0 }}>
            {loading ? (
              <View style={[
                styles.aiLoadingContainer,
                {
                  alignItems: 'center',
                  justifyContent: 'center',
                  paddingVertical: 40
                }
              ]}>
                <View style={{
                  backgroundColor: '#4F46E510',
                  borderRadius: 20,
                  width: 80,
                  height: 80,
                  justifyContent: 'center',
                  alignItems: 'center',
                  marginBottom: 16
                }}>
                  <ActivityIndicator size="large" color="#4F46E5" />
                </View>
                <Text style={[
                  styles.loadingText,
                  {
                    fontSize: 16,
                    color: '#1E293B',
                    textAlign: 'center',
                    fontWeight: '600',
                    marginBottom: 4
                  }
                ]}>
                  {customPrompt ? 'Consultando IA...' : 'Analisando dados do estoque...'}
                </Text>
                <Text style={{
                  fontSize: 14,
                  color: '#64748B',
                  textAlign: 'center'
                }}>
                  Isso pode levar alguns segundos
                </Text>
              </View>
            ) : analysisResult ? (
              <View style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 12,
                padding: 16,
                marginVertical: 8,
                borderWidth: 1,
                borderColor: '#E2E8F0',
                minHeight: 200
              }}>
                <MarkdownText text={analysisResult} />
              </View>
            ) : (
              <View style={[
                styles.emptyAnalysis,
                {
                  alignItems: 'center',
                  justifyContent: 'center',
                  paddingVertical: 40
                }
              ]}>
                <View style={{
                  backgroundColor: '#F1F5F9',
                  borderRadius: 20,
                  width: 80,
                  height: 80,
                  justifyContent: 'center',
                  alignItems: 'center',
                  marginBottom: 16
                }}>
                  <Ionicons name="bar-chart-outline" size={40} color="#94A3B8" />
                </View>
                <Text style={[
                  styles.emptyAnalysisText,
                  {
                    fontSize: 16,
                    color: '#64748B',
                    textAlign: 'center',
                    fontWeight: '600',
                    marginBottom: 4
                  }
                ]}>
                  Pronto para analisar!
                </Text>
                <Text style={{
                  fontSize: 14,
                  color: '#94A3B8',
                  textAlign: 'center'
                }}>
                  Faça uma pergunta ou carregue a análise inicial
                </Text>
              </View>
            )}
          </Card.Content>
          <Card.Actions style={{
            paddingHorizontal: 16,
            paddingBottom: 16,
            justifyContent: 'space-between'
          }}>
            <Button 
              onPress={loadInitialAnalysis}
              mode="outlined"
              disabled={loading}
              style={{
                borderColor: theme.colors.primary,
                borderRadius: 12,
                paddingVertical: 2
              }}
              labelStyle={{
                fontSize: 13,
                fontWeight: '600',
                color: theme.colors.primary
              }}
              icon={({ color, size }) => (
                <Ionicons name="refresh" size={16} color={theme.colors.primary} />
              )}
            >
              Recarregar Análise
            </Button>
            {analysisResult && !loading && (
              <Button 
                onPress={() => setAnalysisResult('')}
                mode="text"
                style={{ borderRadius: 12 }}
                labelStyle={{
                  fontSize: 13,
                  fontWeight: '600',
                  color: '#EF4444'
                }}
                icon={({ color, size }) => (
                  <Ionicons name="close" size={16} color="#EF4444" />
                )}
              >
                Limpar
              </Button>
            )}
          </Card.Actions>
        </Card>

        {/* Dicas de uso */}
        <Card style={[
          styles.aiTipsCard,
          {
            borderRadius: 16,
            elevation: 2,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.1,
            shadowRadius: 6,
            backgroundColor: '#F0F9FF',
            borderWidth: 1,
            borderColor: '#BAE6FD'
          }
        ]}>
          <Card.Title 
            title="💭 Dicas para melhores resultados"
            titleStyle={{
              fontSize: 16,
              fontWeight: '700',
              color: '#075985'
            }}
            left={(props) => (
              <View style={{
                backgroundColor: '#0EA5E915',
                borderRadius: 10,
                width: 40,
                height: 40,
                justifyContent: 'center',
                alignItems: 'center'
              }}>
                <Ionicons name="information-circle" size={20} color="#0EA5E9" />
              </View>
            )}
          />
          <Card.Content style={{ paddingTop: 0 }}>
            <View style={{ paddingLeft: 8 }}>
              {[
                'Seja específico em suas perguntas',
                'Mencione prazos quando relevante',
                'Pergunte sobre categorias específicas',
                'Solicite sugestões práticas e acionáveis',
                'Use os dados do seu estoque como contexto'
              ].map((tip, index) => (
                <View key={index} style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  marginVertical: 4
                }}>
                  <View style={{
                    backgroundColor: '#0EA5E9',
                    borderRadius: 4,
                    width: 6,
                    height: 6,
                    marginRight: 8
                  }} />
                  <Text style={[
                    styles.tipText,
                    {
                      fontSize: 14,
                      color: '#0C4A6E',
                      flex: 1,
                      lineHeight: 18
                    }
                  ]}>
                    {tip}
                  </Text>
                </View>
              ))}
            </View>
          </Card.Content>
        </Card>
      </ScrollView>
    </View>
  );
};