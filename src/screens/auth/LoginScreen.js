import React, { useState, useEffect } from 'react';
import { View, Text, Alert, KeyboardAvoidingView, Platform, Image, ScrollView, Dimensions } from 'react-native';
import { TextInput, Button, Card, ActivityIndicator } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../../context/AppContext';
import { theme } from '../../constants/theme';
import { styles } from '../../styles/styles';

const { width, height } = Dimensions.get('window');

export const LoginScreen = ({ navigation }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [error, setError] = useState('');

  const { login, loading } = useApp();

  // Limpar erro quando usuário digita
  useEffect(() => {
    if (error) {
      setError('');
    }
  }, [username, password]);

  const handleLogin = async () => {
    const trimmedUsername = username?.trim();
    const trimmedPassword = password?.trim();
    
    // Validações básicas
    if (!trimmedUsername || !trimmedPassword) {
      setError('Por favor, preencha todos os campos');
      return;
    }
    
    if (trimmedUsername.length < 3) {
      setError('Usuário deve ter pelo menos 3 caracteres');
      return;
    }
    
    if (trimmedPassword.length < 6) {
      setError('Senha deve ter pelo menos 6 caracteres');
      return;
    }

    try {
      setLoginLoading(true);
      setError('');
      
      // Verificar se a função de login existe
      if (!login || typeof login !== 'function') {
        throw new Error('Serviço de autenticação indisponível');
      }

      const result = await login(trimmedUsername, trimmedPassword);
      
      if (result?.success) {
        // Navegação será tratada automaticamente pelo AppNavigator
        console.log('Login realizado com sucesso');
      } else {
        const errorMessage = result?.error || 'Credenciais inválidas';
        console.error('Erro no login:', errorMessage);
        setError(errorMessage);
      }
    } catch (err) {
      console.error('Erro interno no login:', err);
      const errorMessage = err?.message || 'Erro interno do sistema';
      setError(errorMessage);
    } finally {
      setLoginLoading(false);
    }
  };

  const handleDemoLogin = () => {
    if (loginLoading) return;
    
    Alert.alert(
      '🎆 Login de Demonstração',
      'Use as credenciais abaixo para testar o sistema:\n\n👤 Usuário: rebecaluize@gmail.com\n🔒 Senha: Restpedacinhodoceu@2025\n\nEssas credenciais são apenas para demonstração.',
      [
        { 
          text: 'Cancelar', 
          style: 'cancel'
        },
        {
          text: 'Preencher Campos',
          onPress: () => {
            setError(''); // Limpa erros anteriores
            setUsername('rebecaluize@gmail.com');
            setPassword('Restpedacinhodoceu@2025');
          }
        },
        {
          text: 'Preencher e Entrar',
          onPress: async () => {
            setError('');
            setUsername('rebecaluize@gmail.com');
            setPassword('Restpedacinhodoceu@2025');
            
            // Aguarda um momento para os campos serem preenchidos
            setTimeout(() => {
              handleLogin();
            }, 500);
          }
        }
      ]
    );
  };

  if (loading) {
    return (
      <LinearGradient
        colors={['#667eea', '#764ba2', '#f093fb']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.loadingContainer}
      >
        <View style={{
          alignItems: 'center',
          justifyContent: 'center',
          flex: 1
        }}>
          {/* Logo durante loading */}
          <View style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 25,
            padding: 12,
            marginBottom: 24,
            elevation: 8,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 10
          }}>
            <Image
              source={require('../../../assets/logo.jpeg')}
              style={{
                width: 80,
                height: 80,
                borderRadius: 16,
                resizeMode: 'cover'
              }}
            />
          </View>
          
          <ActivityIndicator 
            size="large" 
            color="#FFFFFF" 
            style={{ marginBottom: 16 }}
          />
          
          <Text style={[
            styles.loadingText,
            {
              fontSize: 18,
              fontWeight: '600',
              color: '#FFFFFF',
              textShadowColor: 'rgba(0, 0, 0, 0.3)',
              textShadowOffset: { width: 0, height: 2 },
              textShadowRadius: 4
            }
          ]}>
            Carregando...
          </Text>
          
          <Text style={{
            fontSize: 14,
            color: 'rgba(255, 255, 255, 0.8)',
            textAlign: 'center',
            marginTop: 8,
            textShadowColor: 'rgba(0, 0, 0, 0.2)',
            textShadowOffset: { width: 0, height: 1 },
            textShadowRadius: 2
          }}>
            Inicializando sistema...
          </Text>
        </View>
      </LinearGradient>
    );
  }

  return (
    <KeyboardAvoidingView 
      style={[
        styles.loginContainer,
        {
          flex: 1,
          backgroundColor: '#F8FAFC'
        }
      ]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* Background com gradiente moderno */}
      <LinearGradient
        colors={['#667eea', '#764ba2', '#f093fb']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[
          styles.loginGradient,
          {
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0
          }
        ]}
      />
      
      {/* Overlay para suavizar o gradiente */}
      <View style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.1)'
      }} />
      
      <ScrollView 
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: 'center',
          paddingHorizontal: 20,
          paddingVertical: 40
        }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header com logo */}
        <View style={[
          styles.loginLogoContainer,
          {
            alignItems: 'center',
            marginBottom: 40,
            paddingTop: Platform.OS === 'ios' ? 20 : 0
          }
        ]}>
          {/* Logo da empresa */}
          <View style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 25,
            padding: 8,
            marginBottom: 20,
            elevation: 8,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 10,
            borderWidth: 3,
            borderColor: 'rgba(255, 255, 255, 0.3)'
          }}>
            <Image
              source={require('../../../assets/logo.jpeg')}
              style={{
                width: 100,
                height: 100,
                borderRadius: 20,
                resizeMode: 'cover'
              }}
            />
          </View>
          
          {/* Título principal */}
          <Text style={[
            styles.loginTitle,
            {
              fontSize: 32,
              fontWeight: '700',
              color: '#FFFFFF',
              textAlign: 'center',
              marginBottom: 8,
              textShadowColor: 'rgba(0, 0, 0, 0.3)',
              textShadowOffset: { width: 0, height: 2 },
              textShadowRadius: 4
            }
          ]}>
            GestaoZe
          </Text>
          
          {/* Subtítulo */}
          <Text style={[
            styles.loginSubtitle,
            {
              fontSize: 16,
              fontWeight: '400',
              color: 'rgba(255, 255, 255, 0.9)',
              textAlign: 'center',
              marginBottom: 8,
              textShadowColor: 'rgba(0, 0, 0, 0.2)',
              textShadowOffset: { width: 0, height: 1 },
              textShadowRadius: 2
            }
          ]}>
            Sistema de Gestão de Estoque
          </Text>
          
          {/* Linha decorativa */}
          <View style={{
            width: 60,
            height: 3,
            backgroundColor: 'rgba(255, 255, 255, 0.8)',
            borderRadius: 2,
            marginTop: 8
          }} />
        </View>

        {/* Card de login modernizado */}
        <Card style={[
          styles.loginCard,
          {
            borderRadius: 20,
            elevation: 12,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 6 },
            shadowOpacity: 0.3,
            shadowRadius: 15,
            backgroundColor: '#FFFFFF',
            marginHorizontal: 0,
            overflow: 'hidden'
          }
        ]}>
          {/* Header do card com gradiente sutil */}
          <View style={{
            backgroundColor: 'rgba(102, 126, 234, 0.05)',
            paddingVertical: 20,
            paddingHorizontal: 20,
            borderBottomWidth: 1,
            borderBottomColor: 'rgba(102, 126, 234, 0.1)'
          }}>
            <Text style={[
              styles.loginCardTitle,
              {
                fontSize: 24,
                fontWeight: '700',
                color: '#1E293B',
                textAlign: 'center',
                marginBottom: 4
              }
            ]}>
              Entrar no Sistema
            </Text>
            <Text style={{
              fontSize: 14,
              color: '#64748B',
              textAlign: 'center'
            }}>
              Faça login para acessar o sistema
            </Text>
          </View>
          
          <Card.Content style={{ padding: 24 }}>
            
            {/* Campo de usuário */}
            <TextInput
              label="Usuário"
              value={username}
              onChangeText={setUsername}
              style={[
                styles.loginInput,
                {
                  marginBottom: 16,
                  backgroundColor: '#F8FAFC'
                }
              ]}
              mode="outlined"
              autoCapitalize="none"
              autoCorrect={false}
              outlineStyle={{
                borderColor: error ? '#EF4444' : '#E2E8F0',
                borderWidth: 2,
                borderRadius: 12
              }}
              contentStyle={{
                fontSize: 16,
                color: '#1E293B'
              }}
              left={
                <TextInput.Icon 
                  icon={() => (
                    <Ionicons 
                      name="person" 
                      size={20} 
                      color={error ? '#EF4444' : theme.colors.primary} 
                    />
                  )}
                />
              }
              disabled={loginLoading}
              placeholder="Digite seu usuário"
              placeholderTextColor="#94A3B8"
            />

            {/* Campo de senha */}
            <TextInput
              label="Senha"
              value={password}
              onChangeText={setPassword}
              style={[
                styles.loginInput,
                {
                  marginBottom: 8,
                  backgroundColor: '#F8FAFC'
                }
              ]}
              mode="outlined"
              secureTextEntry={!showPassword}
              outlineStyle={{
                borderColor: error ? '#EF4444' : '#E2E8F0',
                borderWidth: 2,
                borderRadius: 12
              }}
              contentStyle={{
                fontSize: 16,
                color: '#1E293B'
              }}
              left={
                <TextInput.Icon 
                  icon={() => (
                    <Ionicons 
                      name="lock-closed" 
                      size={20} 
                      color={error ? '#EF4444' : theme.colors.primary} 
                    />
                  )}
                />
              }
              right={
                <TextInput.Icon
                  icon={() => (
                    <Ionicons 
                      name={showPassword ? 'eye-off' : 'eye'} 
                      size={20} 
                      color="#64748B" 
                    />
                  )}
                  onPress={() => setShowPassword(!showPassword)}
                />
              }
              disabled={loginLoading}
              onSubmitEditing={handleLogin}
              placeholder="Digite sua senha"
              placeholderTextColor="#94A3B8"
            />

            {/* Mensagem de erro */}
            {error ? (
              <View style={{
                backgroundColor: '#FEF2F2',
                borderColor: '#FECACA',
                borderWidth: 1,
                borderRadius: 8,
                padding: 12,
                marginBottom: 16,
                flexDirection: 'row',
                alignItems: 'center'
              }}>
                <Ionicons 
                  name="alert-circle" 
                  size={16} 
                  color="#EF4444" 
                  style={{ marginRight: 8 }}
                />
                <Text style={[
                  styles.loginError,
                  {
                    color: '#DC2626',
                    fontSize: 14,
                    flex: 1
                  }
                ]}>
                  {error}
                </Text>
              </View>
            ) : null}

            {/* Botão de login */}
            <Button
              mode="contained"
              onPress={handleLogin}
              loading={loginLoading}
              disabled={loginLoading}
              style={[
                styles.loginButton,
                {
                  borderRadius: 12,
                  marginTop: 8,
                  marginBottom: 16,
                  elevation: 4,
                  shadowColor: theme.colors.primary,
                  shadowOffset: { width: 0, height: 4 },
                  shadowOpacity: 0.3,
                  shadowRadius: 8
                }
              ]}
              contentStyle={{ 
                paddingVertical: 12,
                flexDirection: 'row',
                alignItems: 'center'
              }}
              labelStyle={{
                fontSize: 18,
                fontWeight: '600',
                color: '#FFFFFF'
              }}
              buttonColor={loginLoading ? '#94A3B8' : theme.colors.primary}
            >
              {loginLoading ? (
                <>
                  <ActivityIndicator size="small" color="#FFFFFF" style={{ marginRight: 8 }} />
                  Entrando...
                </>
              ) : (
                <>
                  <Ionicons name="log-in" size={20} color="#FFFFFF" style={{ marginRight: 8 }} />
                  Entrar
                </>
              )}
            </Button>

            {/* Botão de demonstração */}
            <View style={[
              styles.loginHelpContainer,
              {
                alignItems: 'center',
                paddingTop: 8
              }
            ]}>
              <Button
                mode="text"
                onPress={handleDemoLogin}
                style={{
                  borderRadius: 8
                }}
                labelStyle={{
                  fontSize: 14,
                  fontWeight: '500',
                  color: theme.colors.primary
                }}
                icon={() => (
                  <Ionicons name="help-circle-outline" size={16} color={theme.colors.primary} />
                )}
                disabled={loginLoading}
              >
                Credenciais de Demonstração
              </Button>
            </View>
          </Card.Content>
        </Card>

        {/* Footer */}
        <View style={[
          styles.loginFooter,
          {
            alignItems: 'center',
            marginTop: 40,
            paddingVertical: 20
          }
        ]}>
          <View style={{
            flexDirection: 'row',
            alignItems: 'center',
            marginBottom: 8
          }}>
            <View style={{
              width: 8,
              height: 8,
              borderRadius: 4,
              backgroundColor: '#10B981',
              marginRight: 8
            }} />
            <Text style={[
              styles.loginFooterText,
              {
                fontSize: 14,
                color: 'rgba(255, 255, 255, 0.9)',
                fontWeight: '500',
                textShadowColor: 'rgba(0, 0, 0, 0.3)',
                textShadowOffset: { width: 0, height: 1 },
                textShadowRadius: 2
              }
            ]}>
              Conectado ao Supabase
            </Text>
          </View>
          <Text style={{
            fontSize: 12,
            color: 'rgba(255, 255, 255, 0.7)',
            textAlign: 'center',
            textShadowColor: 'rgba(0, 0, 0, 0.3)',
            textShadowOffset: { width: 0, height: 1 },
            textShadowRadius: 2
          }}>
            Versão 1.0.0 • Sistema de Gestão de Estoque
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};