import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TextInput as RNTextInput, 
  TouchableOpacity, 
  StyleSheet, 
  ScrollView, 
  Image, 
  Alert, 
  StatusBar, 
  Dimensions, 
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Modal,
  FlatList
} from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { 
  Ionicons, 
  MaterialIcons, 
  FontAwesome5, 
  MaterialCommunityIcons, 
  Feather 
} from '@expo/vector-icons';
import { 
  Provider as PaperProvider, 
  DefaultTheme, 
  Appbar, 
  Card, 
  Title, 
  Paragraph, 
  Button, 
  Searchbar,
  FAB,
  Menu,
  Divider,
  List,
  Avatar,
  Badge,
  Chip,
  Switch,
  DataTable,
  Snackbar,
  IconButton,
  TextInput
} from 'react-native-paper';
import { BarChart, LineChart, PieChart } from 'react-native-chart-kit';
import axios from 'axios';

// Dimensões da tela
const { width, height } = Dimensions.get('window');

// Chave da API do Google Gemini
const GEMINI_API_KEY = 'AIzaSyDcaS8YVWu0lRc4Zu4IydLnLrY7NiEutYY';

// Tema personalizado para o aplicativo
const theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: '#0077B6',
    accent: '#00B4D8',
    background: '#F0F7F9',
    surface: '#FFFFFF',
    text: '#333333',
    error: '#CF6679',
    notification: '#F72585',
    placeholder: '#888888',
    backdrop: 'rgba(0, 0, 0, 0.5)',
    onSurface: '#333333',
    disabled: '#CCCCCC',
    success: '#2dc653',
    warning: '#ffaa00',
  },
  roundness: 8,
  animation: {
    scale: 1.0,
  },
};

// Dados mockados para demonstração
const MOCK_USERS = [
  { id: '1', username: 'admin', password: 'admin123', name: 'Administrador', role: 'admin' },
  { id: '2', username: 'gerente', password: 'gerente123', name: 'Gerente do Restaurante', role: 'manager' },
  { id: '3', username: 'estoque', password: 'estoque123', name: 'Controle de Estoque', role: 'inventory' },
];

const MOCK_INVENTORY = [
  { id: '1', name: 'Água Mineral 500ml', category: 'Bebidas', quantity: 120, unit: 'un', minQuantity: 30, price: 2.5, lastUpdated: new Date().toISOString(), image: null },
  { id: '2', name: 'Coca-Cola Lata', category: 'Bebidas', quantity: 85, unit: 'un', minQuantity: 20, price: 5.0, lastUpdated: new Date().toISOString(), image: null },
  { id: '3', name: 'Cerveja Brahma Lata', category: 'Bebidas Alcoólicas', quantity: 150, unit: 'un', minQuantity: 50, price: 5.5, lastUpdated: new Date().toISOString(), image: null },
  { id: '4', name: 'Filé de Peixe', category: 'Alimentos', quantity: 10, unit: 'kg', minQuantity: 5, price: 35.9, lastUpdated: new Date().toISOString(), image: null },
  { id: '5', name: 'Camarão', category: 'Alimentos', quantity: 8, unit: 'kg', minQuantity: 3, price: 59.9, lastUpdated: new Date().toISOString(), image: null },
  { id: '6', name: 'Arroz', category: 'Alimentos', quantity: 25, unit: 'kg', minQuantity: 10, price: 5.8, lastUpdated: new Date().toISOString(), image: null },
  { id: '7', name: 'Feijão', category: 'Alimentos', quantity: 15, unit: 'kg', minQuantity: 8, price: 7.5, lastUpdated: new Date().toISOString(), image: null },
  { id: '8', name: 'Azeite', category: 'Condimentos', quantity: 12, unit: 'l', minQuantity: 4, price: 24.9, lastUpdated: new Date().toISOString(), image: null },
  { id: '9', name: 'Sal', category: 'Condimentos', quantity: 10, unit: 'kg', minQuantity: 3, price: 3.2, lastUpdated: new Date().toISOString(), image: null },
  { id: '10', name: 'Alface', category: 'Vegetais', quantity: 15, unit: 'un', minQuantity: 5, price: 2.5, lastUpdated: new Date().toISOString(), image: null },
  { id: '11', name: 'Tomate', category: 'Vegetais', quantity: 10, unit: 'kg', minQuantity: 3, price: 6.9, lastUpdated: new Date().toISOString(), image: null },
  { id: '12', name: 'Batata', category: 'Vegetais', quantity: 30, unit: 'kg', minQuantity: 10, price: 4.5, lastUpdated: new Date().toISOString(), image: null },
];

const MOCK_INVENTORY_HISTORY = [
  { id: '1', productId: '1', action: 'entrada', quantity: 50, date: '2025-04-25T10:30:00.000Z', userId: '1', notes: 'Recebimento do fornecedor' },
  { id: '2', productId: '1', action: 'saída', quantity: 10, date: '2025-04-26T14:20:00.000Z', userId: '3', notes: 'Consumo do restaurante' },
  { id: '3', productId: '2', action: 'entrada', quantity: 100, date: '2025-04-25T10:35:00.000Z', userId: '1', notes: 'Recebimento do fornecedor' },
  { id: '4', productId: '2', action: 'saída', quantity: 15, date: '2025-04-26T14:25:00.000Z', userId: '3', notes: 'Consumo do restaurante' },
  { id: '5', productId: '3', action: 'entrada', quantity: 200, date: '2025-04-25T10:40:00.000Z', userId: '1', notes: 'Recebimento do fornecedor' },
  { id: '6', productId: '3', action: 'saída', quantity: 50, date: '2025-04-26T14:30:00.000Z', userId: '3', notes: 'Consumo do restaurante' },
  { id: '7', productId: '4', action: 'entrada', quantity: 15, date: '2025-04-25T11:00:00.000Z', userId: '1', notes: 'Recebimento do fornecedor' },
  { id: '8', productId: '4', action: 'saída', quantity: 5, date: '2025-04-26T12:15:00.000Z', userId: '3', notes: 'Consumo do restaurante' },
  { id: '9', productId: '5', action: 'entrada', quantity: 10, date: '2025-04-25T11:10:00.000Z', userId: '1', notes: 'Recebimento do fornecedor' },
  { id: '10', productId: '5', action: 'saída', quantity: 2, date: '2025-04-26T12:20:00.000Z', userId: '3', notes: 'Consumo do restaurante' },
];

// Componente de Loading
const LoadingScreen = () => (
  <View style={styles.loadingContainer}>
    <ActivityIndicator size="large" color={theme.colors.primary} />
    <Text style={styles.loadingText}>Carregando...</Text>
  </View>
);

// Componente de Alerta
const AlertCard = ({ title, message, type = 'warning', onPress }) => {
  const colors = {
    warning: '#FFCC80',
    error: '#EF9A9A',
    success: '#A5D6A7',
    info: '#81D4FA',
  };
  
  const icons = {
    warning: 'alert-circle',
    error: 'close-circle',
    success: 'check-circle',
    info: 'information',
  };
  
  return (
    <TouchableOpacity onPress={onPress}>
      <Card style={[styles.alertCard, { backgroundColor: colors[type] }]}>
        <Card.Content style={styles.alertCardContent}>
          <MaterialCommunityIcons name={icons[type]} size={24} color="#333" style={styles.alertIcon} />
          <View style={styles.alertTextContainer}>
            <Text style={styles.alertTitle}>{title}</Text>
            <Text style={styles.alertMessage}>{message}</Text>
          </View>
        </Card.Content>
      </Card>
    </TouchableOpacity>
  );
};

// Componente de Estatística
const StatCard = ({ title, value, icon, color, suffix = '', onPress }) => (
  <TouchableOpacity style={[styles.statCard, { borderLeftColor: color }]} onPress={onPress}>
    <View style={styles.statIconContainer}>
      <View style={[styles.statIconCircle, { backgroundColor: color + '20' }]}>
        <MaterialCommunityIcons name={icon} size={20} color={color} />
      </View>
    </View>
    <View style={styles.statContent}>
      <Text style={styles.statTitle}>{title}</Text>
      <Text style={styles.statValue}>{value}{suffix}</Text>
    </View>
  </TouchableOpacity>
);

// Componente de Item de Estoque
const InventoryItem = ({ item, onPress }) => {
  const isLow = item.quantity <= item.minQuantity;
  
  return (
    <TouchableOpacity onPress={() => onPress(item)}>
      <Card style={styles.inventoryCard}>
        <Card.Content style={styles.inventoryCardContent}>
          <View style={styles.inventoryImageContainer}>
            {item.image ? (
              <Image source={{ uri: item.image }} style={styles.inventoryImage} />
            ) : (
              <View style={styles.inventoryImagePlaceholder}>
                <MaterialCommunityIcons name="food-variant" size={24} color="#999" />
              </View>
            )}
          </View>
          <View style={styles.inventoryInfo}>
            <Text style={styles.inventoryName}>{item.name}</Text>
            <Text style={styles.inventoryCategory}>{item.category}</Text>
            <View style={styles.inventoryStockRow}>
              <Text style={[
                styles.inventoryQuantity, 
                isLow ? styles.inventoryQuantityLow : null
              ]}>
                {item.quantity} {item.unit}
              </Text>
              {isLow && (
                <Badge size={16} style={styles.inventoryBadge}>!</Badge>
              )}
            </View>
          </View>
          <View style={styles.inventoryPrice}>
            <Text style={styles.inventoryPriceValue}>R$ {item.price.toFixed(2)}</Text>
            <MaterialIcons name="chevron-right" size={24} color="#999" />
          </View>
        </Card.Content>
      </Card>
    </TouchableOpacity>
  );
};

// Context para gerenciar o estado global da aplicação
const AppContext = React.createContext();

const AppProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [inventory, setInventory] = useState(MOCK_INVENTORY);
  const [inventoryHistory, setInventoryHistory] = useState(MOCK_INVENTORY_HISTORY);
  const [loading, setLoading] = useState(false);
  const [notifications, setNotifications] = useState([]);
  
  // Inicializar dados na primeira execução
  useEffect(() => {
    const initializeApp = async () => {
      try {
        // Verifica se já existem dados salvos
        const savedInventory = await AsyncStorage.getItem('inventory');
        if (savedInventory) {
          setInventory(JSON.parse(savedInventory));
        } else {
          // Se não houver dados salvos, salva os dados mockados
          await AsyncStorage.setItem('inventory', JSON.stringify(MOCK_INVENTORY));
        }
        
        const savedHistory = await AsyncStorage.getItem('inventoryHistory');
        if (savedHistory) {
          setInventoryHistory(JSON.parse(savedHistory));
        } else {
          await AsyncStorage.setItem('inventoryHistory', JSON.stringify(MOCK_INVENTORY_HISTORY));
        }
        
        // Verifica se há produtos com estoque baixo e cria notificações
        checkLowStock();
      } catch (error) {
        console.error('Erro ao inicializar dados:', error);
      }
    };
    
    initializeApp();
  }, []);
  
  // Verifica produtos com estoque baixo
  const checkLowStock = () => {
    const lowStockItems = inventory.filter(item => item.quantity <= item.minQuantity);
    
    if (lowStockItems.length > 0) {
      const newNotifications = lowStockItems.map(item => ({
        id: 'low_' + item.id,
        title: 'Estoque Baixo',
        message: `${item.name} está com estoque baixo (${item.quantity} ${item.unit})`,
        type: 'warning',
        date: new Date().toISOString(),
        read: false
      }));
      
      setNotifications(prev => {
        // Filtra notificações existentes para evitar duplicatas
        const existingIds = new Set(prev.map(n => n.id));
        const uniqueNew = newNotifications.filter(n => !existingIds.has(n.id));
        return [...prev, ...uniqueNew];
      });
    }
  };
  
  // Função para adicionar um produto ao estoque
  const addProduct = async (product) => {
    try {
      setLoading(true);
      
      // Gera um ID único
      const newProduct = {
        ...product,
        id: Date.now().toString(),
        lastUpdated: new Date().toISOString()
      };
      
      const updatedInventory = [...inventory, newProduct];
      setInventory(updatedInventory);
      await AsyncStorage.setItem('inventory', JSON.stringify(updatedInventory));
      
      // Registra a entrada no histórico
      addInventoryRecord({
        productId: newProduct.id,
        action: 'entrada',
        quantity: newProduct.quantity,
        date: new Date().toISOString(),
        userId: user.id,
        notes: 'Cadastro inicial do produto'
      });
      
      return true;
    } catch (error) {
      console.error('Erro ao adicionar produto:', error);
      return false;
    } finally {
      setLoading(false);
    }
  };
  
  // Função para atualizar um produto
  const updateProduct = async (productId, updatedData) => {
    try {
      setLoading(true);
      
      const productIndex = inventory.findIndex(p => p.id === productId);
      
      if (productIndex === -1) {
        throw new Error('Produto não encontrado');
      }
      
      // Verifica se houve alteração na quantidade
      const oldQuantity = inventory[productIndex].quantity;
      const newQuantity = updatedData.quantity;
      
      // Atualiza o produto
      const updatedProduct = {
        ...inventory[productIndex],
        ...updatedData,
        lastUpdated: new Date().toISOString()
      };
      
      const updatedInventory = [...inventory];
      updatedInventory[productIndex] = updatedProduct;
      
      setInventory(updatedInventory);
      await AsyncStorage.setItem('inventory', JSON.stringify(updatedInventory));
      
      // Se houve alteração na quantidade, registra no histórico
      if (oldQuantity !== newQuantity) {
        const action = newQuantity > oldQuantity ? 'entrada' : 'saída';
        const quantityDiff = Math.abs(newQuantity - oldQuantity);
        
        addInventoryRecord({
          productId,
          action,
          quantity: quantityDiff,
          date: new Date().toISOString(),
          userId: user.id,
          notes: `Ajuste manual no produto`
        });
      }
      
      // Verifica estoque baixo
      checkLowStock();
      
      return true;
    } catch (error) {
      console.error('Erro ao atualizar produto:', error);
      return false;
    } finally {
      setLoading(false);
    }
  };
  
  // Função para remover um produto
  const removeProduct = async (productId) => {
    try {
      setLoading(true);
      
      const updatedInventory = inventory.filter(p => p.id !== productId);
      setInventory(updatedInventory);
      await AsyncStorage.setItem('inventory', JSON.stringify(updatedInventory));
      
      // Remove registros do histórico relacionados a este produto
      const updatedHistory = inventoryHistory.filter(h => h.productId !== productId);
      setInventoryHistory(updatedHistory);
      await AsyncStorage.setItem('inventoryHistory', JSON.stringify(updatedHistory));
      
      return true;
    } catch (error) {
      console.error('Erro ao remover produto:', error);
      return false;
    } finally {
      setLoading(false);
    }
  };
  
  // Função para adicionar registro ao histórico
  const addInventoryRecord = async (record) => {
    try {
      const newRecord = {
        ...record,
        id: Date.now().toString()
      };
      
      const updatedHistory = [...inventoryHistory, newRecord];
      setInventoryHistory(updatedHistory);
      await AsyncStorage.setItem('inventoryHistory', JSON.stringify(updatedHistory));
      
      return true;
    } catch (error) {
      console.error('Erro ao adicionar registro:', error);
      return false;
    }
  };
  
  // Função para consultar a API do Google Gemini
  const consultAI = async (prompt) => {
  try {
    setLoading(true);
    
    // URL corrigida para a API do Google Gemini
    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${GEMINI_API_KEY}`,
      {
        contents: [
          {
            parts: [
              {
                text: prompt
              }
            ]
          }
        ],
        generationConfig: {
          temperature: 0.7,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 2048,
        },
        safetySettings: [
          {
            category: "HARM_CATEGORY_HARASSMENT",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          },
          {
            category: "HARM_CATEGORY_HATE_SPEECH",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          },
          {
            category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          },
          {
            category: "HARM_CATEGORY_DANGEROUS_CONTENT",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          }
        ]
      },
      {
        headers: {
          'Content-Type': 'application/json',
        }
      }
    );
    
    if (response.data && response.data.candidates && response.data.candidates.length > 0) {
      const aiResponse = response.data.candidates[0].content.parts[0].text;
      return aiResponse;
    } else {
      console.log('Resposta da API:', response.data);
      return 'A IA não conseguiu gerar uma resposta adequada para sua consulta.';
    }
  } catch (error) {
    console.error('Erro ao consultar IA:', error);
    console.error('Status:', error.response?.status);
    console.error('Data:', error.response?.data);
    
    // Mensagens de erro mais específicas
    if (error.response?.status === 400) {
      return 'Erro na solicitação. Por favor, tente novamente com uma pergunta diferente.';
    } else if (error.response?.status === 403) {
      return 'Chave da API inválida ou sem permissão. Verifique a configuração da API.';
    } else if (error.response?.status === 429) {
      return 'Limite de requisições excedido. Tente novamente em alguns minutos.';
    } else {
      return 'Não foi possível obter uma resposta da IA neste momento. Verifique sua conexão com a internet.';
    }
  } finally {
    setLoading(false);
  }
};
  
  // Função para obter recomendações da IA
  const getAIRecommendations = async () => {
    // Cria um prompt detalhado com os dados do estoque
    const lowStockItems = inventory.filter(item => item.quantity <= item.minQuantity);
    
    let prompt = `Como gerente de estoque do restaurante de praia 'Pedacinho do Céu', preciso de sua análise.
    
Nosso estoque atual é:
`;

    // Adiciona informações de estoque ao prompt
    inventory.forEach(item => {
      prompt += `- ${item.name}: ${item.quantity} ${item.unit} (mínimo: ${item.minQuantity} ${item.unit}) - Categoria: ${item.category}\n`;
    });
    
    prompt += `
Temos ${lowStockItems.length} itens com estoque baixo.

Por favor, analise estas informações e forneça:
1. Sugestões para reposição prioritária
2. Recomendações de gestão de estoque
3. Possíveis tendências de consumo a observar
4. Dicas para minimizar desperdício e otimizar compras

Formate sua resposta em tópicos claros e objetivos.`;
    
    return await consultAI(prompt);
  };
  
  // Função para login
  const login = async (username, password) => {
    try {
      setLoading(true);
      
      // Simulação de verificação de login com dados mockados
      const foundUser = MOCK_USERS.find(
        u => u.username === username && u.password === password
      );
      
      if (foundUser) {
        // Remove a senha antes de armazenar
        const { password, ...userWithoutPassword } = foundUser;
        setUser(userWithoutPassword);
        await AsyncStorage.setItem('user', JSON.stringify(userWithoutPassword));
        
        return { success: true, user: userWithoutPassword };
      } else {
        return { success: false, message: 'Usuário ou senha incorretos' };
      }
    } catch (error) {
      console.error('Erro ao fazer login:', error);
      return { success: false, message: 'Erro ao fazer login' };
    } finally {
      setLoading(false);
    }
  };
  
  // Função para logout
  const logout = async () => {
    try {
      setUser(null);
      await AsyncStorage.removeItem('user');
      return true;
    } catch (error) {
      console.error('Erro ao fazer logout:', error);
      return false;
    }
  };
  
  // Verifica se há um usuário logado ao iniciar o app
  useEffect(() => {
    const checkLoggedUser = async () => {
      try {
        const savedUser = await AsyncStorage.getItem('user');
        if (savedUser) {
          setUser(JSON.parse(savedUser));
        }
      } catch (error) {
        console.error('Erro ao verificar usuário:', error);
      }
    };
    
    checkLoggedUser();
  }, []);
  
  return (
    <AppContext.Provider
      value={{
        user,
        inventory,
        inventoryHistory,
        loading,
        notifications,
        login,
        logout,
        addProduct,
        updateProduct,
        removeProduct,
        addInventoryRecord,
        consultAI,
        getAIRecommendations,
        setNotifications
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

// Custom Hook para usar o contexto
const useApp = () => {
  const context = React.useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp deve ser usado dentro de um AppProvider');
  }
  return context;
};

// Tela de Login
const LoginScreen = ({ navigation }) => {
  const { login, loading } = useApp();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [secureTextEntry, setSecureTextEntry] = useState(true);
  
  const handleLogin = async () => {
    if (!username || !password) {
      setError('Por favor, preencha todos os campos');
      return;
    }
    
    const result = await login(username, password);
    
    if (result.success) {
      navigation.reset({
        index: 0,
        routes: [{ name: 'Main' }],
      });
    } else {
      setError(result.message);
    }
  };
  
  return (
    <View style={styles.loginContainer}>
      <StatusBar barStyle="light-content" backgroundColor={theme.colors.primary} />
      
      <LinearGradient
        colors={['#0077B6', '#00B4D8']}
        style={styles.loginGradient}
      />
      
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.loginContent}
      >
        <View style={styles.loginLogoContainer}>
          <View style={styles.loginLogo}>
            <MaterialCommunityIcons name="food-fork-drink" size={60} color="#FFF" />
          </View>
          <Text style={styles.loginTitle}>Pedacinho do Céu</Text>
          <Text style={styles.loginSubtitle}>Sistema de Gestão de Estoque</Text>
        </View>
        
        <View style={styles.loginCard}>
          <Text style={styles.loginCardTitle}>Acesso ao Sistema</Text>
          
          {/* Use TextInput do react-native-paper */}
          <TextInput
            mode="outlined"
            style={styles.loginInput}
            label="Nome de usuário"
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
            left={<TextInput.Icon icon="account" />}
          />
          
          <View style={styles.passwordContainer}>
            <TextInput
              mode="outlined"
              style={styles.loginInput}
              label="Senha"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={secureTextEntry}
              left={<TextInput.Icon icon="lock" />}
              right={
                <TextInput.Icon 
                  icon={secureTextEntry ? "eye" : "eye-off"} 
                  onPress={() => setSecureTextEntry(!secureTextEntry)}
                />
              }
            />
          </View>
          
          {error ? <Text style={styles.loginError}>{error}</Text> : null}
          
          <TouchableOpacity
            style={styles.loginButton}
            onPress={handleLogin}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFF" size="small" />
            ) : (
              <Text style={styles.loginButtonText}>Entrar</Text>
            )}
          </TouchableOpacity>
          
          <View style={styles.loginHelpContainer}>
            <TouchableOpacity>
              <Text style={styles.loginHelpText}>Esqueceu a senha?</Text>
            </TouchableOpacity>
          </View>
        </View>
        
        <View style={styles.loginFooter}>
          <Text style={styles.loginFooterText}>© 2025 Pedacinho do Céu</Text>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
};

// Componente do Drawer de Navegação
const CustomDrawerContent = ({ navigation }) => {
  const { user, logout } = useApp();
  
  const handleLogout = async () => {
    const success = await logout();
    if (success) {
      navigation.reset({
        index: 0,
        routes: [{ name: 'Login' }],
      });
    }
  };
  
  return (
    <View style={styles.drawerContainer}>
      <LinearGradient
        colors={['#0077B6', '#00B4D8']}
        style={styles.drawerHeader}
      >
        <View style={styles.drawerUserInfo}>
          <View style={styles.drawerAvatar}>
            <MaterialCommunityIcons name="account" size={40} color="#FFF" />
          </View>
          <View style={styles.drawerUserTexts}>
            <Text style={styles.drawerUserName}>{user?.name || 'Usuário'}</Text>
            <Text style={styles.drawerUserRole}>
              {user?.role === 'admin' ? 'Administrador' : 
               user?.role === 'manager' ? 'Gerente' : 'Controle de Estoque'}
            </Text>
          </View>
        </View>
      </LinearGradient>
      
      <ScrollView style={styles.drawerMenu}>
        <TouchableOpacity 
          style={styles.drawerMenuItem}
          onPress={() => navigation.navigate('Dashboard')}
        >
          <MaterialCommunityIcons name="view-dashboard" size={24} color={theme.colors.primary} />
          <Text style={styles.drawerMenuItemText}>Dashboard</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.drawerMenuItem}
          onPress={() => navigation.navigate('Inventory')}
        >
          <MaterialCommunityIcons name="clipboard-list" size={24} color={theme.colors.primary} />
          <Text style={styles.drawerMenuItemText}>Estoque</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.drawerMenuItem}
          onPress={() => navigation.navigate('InventoryMovement')}
        >
          <MaterialCommunityIcons name="transfer" size={24} color={theme.colors.primary} />
          <Text style={styles.drawerMenuItemText}>Movimentações</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.drawerMenuItem}
          onPress={() => navigation.navigate('Reports')}
        >
          <MaterialCommunityIcons name="chart-bar" size={24} color={theme.colors.primary} />
          <Text style={styles.drawerMenuItemText}>Relatórios</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.drawerMenuItem}
          onPress={() => navigation.navigate('AIAnalysis')}
        >
          <MaterialCommunityIcons name="robot" size={24} color={theme.colors.primary} />
          <Text style={styles.drawerMenuItemText}>Análise Inteligente</Text>
        </TouchableOpacity>
        
        <Divider style={styles.drawerDivider} />
        
        <TouchableOpacity 
          style={styles.drawerMenuItem}
          onPress={() => navigation.navigate('Notifications')}
        >
          <MaterialCommunityIcons name="bell" size={24} color={theme.colors.primary} />
          <Text style={styles.drawerMenuItemText}>Notificações</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.drawerMenuItem}
          onPress={() => navigation.navigate('Settings')}
        >
          <MaterialCommunityIcons name="cog" size={24} color={theme.colors.primary} />
          <Text style={styles.drawerMenuItemText}>Configurações</Text>
        </TouchableOpacity>
      </ScrollView>
      
      <View style={styles.drawerFooter}>
        <TouchableOpacity 
          style={styles.drawerLogoutButton}
          onPress={handleLogout}
        >
          <MaterialCommunityIcons name="logout" size={24} color={theme.colors.error} />
          <Text style={styles.drawerLogoutText}>Sair</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

// Componente de Header Padrão do App
const AppHeader = ({ navigation, title, showBack = false, showMenu = true }) => {
  const { notifications } = useApp();
  const unreadCount = notifications.filter(n => !n.read).length;
  
  return (
    <Appbar.Header style={styles.appHeader}>
      {showBack ? (
        <Appbar.BackAction onPress={() => navigation.goBack()} />
      ) : showMenu ? (
        <Appbar.Action icon="menu" onPress={() => navigation.openDrawer()} />
      ) : null}
      
      <Appbar.Content title={title} titleStyle={styles.appHeaderTitle} />
      
      <Appbar.Action 
        icon="bell" 
        onPress={() => navigation.navigate('Notifications')} 
        style={styles.notificationIcon}
      />
      {unreadCount > 0 && (
        <Badge style={styles.notificationBadge}>{unreadCount}</Badge>
      )}
    </Appbar.Header>
  );
};

// Tela de Dashboard
const DashboardScreen = ({ navigation }) => {
  const { inventory, inventoryHistory, getAIRecommendations, loading } = useApp();
  const [aiRecommendation, setAiRecommendation] = useState(null);
  const [loadingAI, setLoadingAI] = useState(false);
  
  useEffect(() => {
    // Carrega recomendações da IA ao montar a tela
    const loadRecommendations = async () => {
      setLoadingAI(true);
      try {
        const recommendation = await getAIRecommendations();
        setAiRecommendation(recommendation);
      } catch (error) {
        console.error('Erro ao carregar recomendações:', error);
      } finally {
        setLoadingAI(false);
      }
    };
    
    loadRecommendations();
  }, []);
  
  // Calcula estatísticas
  const totalProducts = inventory.length;
  const lowStockProducts = inventory.filter(item => item.quantity <= item.minQuantity).length;
  const totalValue = inventory.reduce((sum, item) => sum + (item.quantity * item.price), 0);
  
  // Dados para o gráfico de categorias
  const categories = {};
  inventory.forEach(item => {
    if (!categories[item.category]) {
      categories[item.category] = 0;
    }
    categories[item.category]++;
  });
  
  const categoryData = Object.keys(categories).map(category => ({
    name: category,
    count: categories[category],
    color: getRandomColor(category),
    legendFontColor: "#7F7F7F",
    legendFontSize: 12
  }));
  
  // Função para gerar cores consistentes com base na categoria
  function getRandomColor(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    
    const colors = [
      '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF',
      '#FF9F40', '#8AC249', '#EA7E53', '#73C0DE', '#3BA272'
    ];
    
    return colors[Math.abs(hash) % colors.length];
  }
  
  return (
    <View style={styles.screenContainer}>
      <AppHeader navigation={navigation} title="Dashboard" />
      
      <ScrollView style={styles.dashboardContent}>
        {/* Cards de Estatísticas */}
        <View style={styles.statsContainer}>
          <StatCard 
            title="Total de Produtos" 
            value={totalProducts} 
            icon="package-variant" 
            color="#3498db" 
            onPress={() => navigation.navigate('Inventory')}
          />
          <StatCard 
            title="Estoque Baixo" 
            value={lowStockProducts} 
            icon="alert-circle" 
            color="#e74c3c" 
            onPress={() => navigation.navigate('LowStock')}
          />
          <StatCard 
            title="Valor Total" 
            value={totalValue.toFixed(2)} 
            icon="cash" 
            color="#2ecc71" 
            suffix="R$"
            onPress={() => navigation.navigate('Reports')}
          />
        </View>
        
        {/* Alertas */}
        {lowStockProducts > 0 && (
          <AlertCard 
            title="Alerta de Estoque" 
            message={`${lowStockProducts} produtos com estoque baixo`}
            type="warning"
            onPress={() => navigation.navigate('LowStock')}
          />
        )}
        
        {/* Gráfico de Categorias de Produtos */}
        <Card style={styles.chartCard}>
          <Card.Title title="Produtos por Categoria" />
          <Card.Content>
            {categoryData.length > 0 ? (
              <PieChart
                data={categoryData}
                width={width - 60}
                height={220}
                chartConfig={{
                  backgroundColor: '#FFFFFF',
                  backgroundGradientFrom: '#FFFFFF',
                  backgroundGradientTo: '#FFFFFF',
                  color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                }}
                accessor="count"
                backgroundColor="transparent"
                paddingLeft="15"
                absolute
              />
            ) : (
              <Text style={styles.noDataText}>Nenhum dado disponível</Text>
            )}
          </Card.Content>
        </Card>
        
        {/* Recomendações da IA */}
        <Card style={styles.aiCard}>
          <Card.Title 
            title="Recomendações do Assistente IA" 
            left={(props) => <Avatar.Icon {...props} icon="robot" />}
          />
          <Card.Content>
            {loadingAI ? (
              <ActivityIndicator size="small" color={theme.colors.primary} />
            ) : aiRecommendation ? (
              <Text style={styles.aiText}>{aiRecommendation}</Text>
            ) : (
              <Text style={styles.noDataText}>
                Não foi possível obter recomendações no momento.
              </Text>
            )}
          </Card.Content>
          <Card.Actions>
            <Button 
              onPress={() => navigation.navigate('AIAnalysis')}
              mode="contained" 
              style={styles.aiButton}
            >
              Ver Análise Completa
            </Button>
          </Card.Actions>
        </Card>
        
        {/* Últimas Movimentações */}
        <Card style={styles.recentMovementsCard}>
          <Card.Title title="Últimas Movimentações" />
          <Card.Content>
            {inventoryHistory.length > 0 ? (
              <View>
                {inventoryHistory
                  .sort((a, b) => new Date(b.date) - new Date(a.date))
                  .slice(0, 5)
                  .map(record => {
                    const product = inventory.find(p => p.id === record.productId);
                    return (
                      <View key={record.id} style={styles.movementItem}>
                        <View style={styles.movementLeftContent}>
                          <View style={[
                            styles.movementTypeIndicator, 
                            { backgroundColor: record.action === 'entrada' ? theme.colors.success : theme.colors.error }
                          ]} />
                          <View>
                            <Text style={styles.movementProductName}>
                              {product ? product.name : 'Produto não encontrado'}
                            </Text>
                            <Text style={styles.movementDetails}>
                              {record.action === 'entrada' ? '+' : '-'}{record.quantity} {product?.unit || 'un'}
                            </Text>
                          </View>
                        </View>
                        <Text style={styles.movementDate}>
                          {new Date(record.date).toLocaleDateString('pt-BR')}
                        </Text>
                      </View>
                    );
                  })
                }
                <TouchableOpacity 
                  style={styles.viewAllButton}
                  onPress={() => navigation.navigate('InventoryMovement')}
                >
                  <Text style={styles.viewAllButtonText}>Ver todas as movimentações</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <Text style={styles.noDataText}>Nenhuma movimentação registrada</Text>
            )}
          </Card.Content>
        </Card>
      </ScrollView>
    </View>
  );
};

// Tela de Estoque
const InventoryScreen = ({ navigation }) => {
  const { inventory, loading } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredInventory, setFilteredInventory] = useState(inventory);
  const [selectedCategory, setSelectedCategory] = useState('Todas');
  
  // Extrai categorias únicas
  const categories = ['Todas', ...new Set(inventory.map(item => item.category))];
  
  // Filtra inventário com base na busca e categoria
  useEffect(() => {
    let filtered = inventory;
    
    // Filtra por categoria
    if (selectedCategory !== 'Todas') {
      filtered = filtered.filter(item => item.category === selectedCategory);
    }
    
    // Filtra por termo de busca
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(item => 
        item.name.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query)
      );
    }
    
    setFilteredInventory(filtered);
  }, [inventory, searchQuery, selectedCategory]);
  
  const handleItemPress = (item) => {
    navigation.navigate('ProductDetails', { productId: item.id });
  };
  
  return (
    <View style={styles.screenContainer}>
      <AppHeader navigation={navigation} title="Estoque" />
      
      <View style={styles.inventoryContent}>
        <Searchbar
          placeholder="Buscar produto..."
          onChangeText={setSearchQuery}
          value={searchQuery}
          style={styles.searchBar}
        />
        
        <ScrollView 
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.categoryFilters}
        >
          {categories.map(category => (
            <Chip
              key={category}
              selected={selectedCategory === category}
              onPress={() => setSelectedCategory(category)}
              style={[
                styles.categoryChip,
                selectedCategory === category && styles.categoryChipSelected
              ]}
              textStyle={[
                styles.categoryChipText,
                selectedCategory === category && styles.categoryChipTextSelected
              ]}
            >
              {category}
            </Chip>
          ))}
        </ScrollView>
        
        {loading ? (
          <LoadingScreen />
        ) : (
          <FlatList
            data={filteredInventory}
            keyExtractor={item => item.id}
            renderItem={({ item }) => (
              <InventoryItem item={item} onPress={handleItemPress} />
            )}
            contentContainerStyle={styles.inventoryList}
            ListEmptyComponent={
              <View style={styles.emptyListContainer}>
                <MaterialCommunityIcons name="clipboard-text-off" size={60} color="#999" />
                <Text style={styles.emptyListText}>Nenhum produto encontrado</Text>
              </View>
            }
          />
        )}
      </View>
      
      <FAB
        style={styles.fab}
        icon="plus"
        onPress={() => navigation.navigate('AddProduct')}
      />
    </View>
  );
};

// Tela de Detalhes do Produto
const ProductDetailsScreen = ({ route, navigation }) => {
  const { productId } = route.params;
  const { inventory, updateProduct, removeProduct, addInventoryRecord } = useApp();
  const [product, setProduct] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showMovementModal, setShowMovementModal] = useState(false);
  const [quantity, setQuantity] = useState('0');
  const [movementType, setMovementType] = useState('entrada');
  const [notes, setNotes] = useState('');
  
  // Carrega o produto
  useEffect(() => {
    const foundProduct = inventory.find(p => p.id === productId);
    setProduct(foundProduct);
  }, [productId, inventory]);
  
  const handleDeleteProduct = () => {
    Alert.alert(
      'Confirmar Exclusão',
      `Tem certeza que deseja excluir ${product.name}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Excluir', 
          style: 'destructive',
          onPress: async () => {
            const success = await removeProduct(productId);
            if (success) {
              navigation.goBack();
            }
          }
        }
      ]
    );
  };
  
  const handleMovement = async () => {
    if (!quantity || parseInt(quantity) <= 0) {
      Alert.alert('Erro', 'A quantidade deve ser maior que zero');
      return;
    }
    
    try {
      // Atualiza a quantidade do produto
      const currentQuantity = product.quantity;
      const qtyNum = parseInt(quantity);
      
      let newQuantity;
      if (movementType === 'entrada') {
        newQuantity = currentQuantity + qtyNum;
      } else {
        newQuantity = currentQuantity - qtyNum;
        if (newQuantity < 0) {
          Alert.alert('Erro', 'A quantidade retirada não pode ser maior que o estoque atual');
          return;
        }
      }
      
      // Atualiza o produto
      await updateProduct(productId, { quantity: newQuantity });
      
      // Adiciona registro ao histórico
      await addInventoryRecord({
        productId,
        action: movementType,
        quantity: qtyNum,
        date: new Date().toISOString(),
        userId: '1', // Usar ID do usuário logado
        notes
      });
      
      setShowMovementModal(false);
      setQuantity('0');
      setNotes('');
      
      // Atualiza o produto na tela
      const updatedProduct = inventory.find(p => p.id === productId);
      setProduct(updatedProduct);
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível registrar a movimentação');
    }
  };
  
  if (!product) {
    return <LoadingScreen />;
  }
  
  return (
    <View style={styles.screenContainer}>
      <AppHeader navigation={navigation} title="Detalhes do Produto" showBack={true} />
      
      <ScrollView style={styles.productDetailsContent}>
        <Card style={styles.productDetailsCard}>
          <Card.Content>
            <View style={styles.productDetailsHeader}>
              <View style={styles.productImageContainer}>
                {product.image ? (
                  <Image source={{ uri: product.image }} style={styles.productImage} />
                ) : (
                  <View style={styles.productImagePlaceholder}>
                    <MaterialCommunityIcons name="food-variant" size={40} color="#999" />
                  </View>
                )}
              </View>
              
              <View style={styles.productMainInfo}>
                <Text style={styles.productName}>{product.name}</Text>
                <View style={styles.productCategoryContainer}>
                  <Chip style={styles.productCategoryChip}>{product.category}</Chip>
                </View>
                <Text style={styles.productPrice}>R$ {product.price.toFixed(2)}</Text>
              </View>
            </View>
            
            <Divider style={styles.productDivider} />
            
            <View style={styles.stockStatusContainer}>
              <View style={styles.stockStatusItem}>
                <Text style={styles.stockStatusLabel}>Estoque Atual</Text>
                <Text style={[
                  styles.stockStatusValue,
                  product.quantity <= product.minQuantity ? styles.stockStatusLow : null
                ]}>
                  {product.quantity} {product.unit}
                </Text>
              </View>
              
              <View style={styles.stockStatusItem}>
                <Text style={styles.stockStatusLabel}>Estoque Mínimo</Text>
                <Text style={styles.stockStatusValue}>{product.minQuantity} {product.unit}</Text>
              </View>
              
              <View style={styles.stockStatusItem}>
                <Text style={styles.stockStatusLabel}>Status</Text>
                <View style={styles.stockStatusBadgeContainer}>
                  <Badge
                    style={[
                      styles.stockStatusBadge,
                      product.quantity <= product.minQuantity ? styles.stockStatusBadgeLow : styles.stockStatusBadgeOk
                    ]}
                  >
                    {product.quantity <= product.minQuantity ? 'BAIXO' : 'OK'}
                  </Badge>
                </View>
              </View>
            </View>
            
            <Divider style={styles.productDivider} />
            
            <View style={styles.productInfoSection}>
              <Text style={styles.productInfoSectionTitle}>Informações Adicionais</Text>
              <View style={styles.productInfoRow}>
                <Text style={styles.productInfoLabel}>Código</Text>
                <Text style={styles.productInfoValue}>{product.id}</Text>
              </View>
              <View style={styles.productInfoRow}>
                <Text style={styles.productInfoLabel}>Última Atualização</Text>
                <Text style={styles.productInfoValue}>
                  {new Date(product.lastUpdated).toLocaleString('pt-BR')}
                </Text>
              </View>
            </View>
            
            <View style={styles.productActions}>
              <Button 
                mode="contained" 
                icon="pencil" 
                style={[styles.productActionButton, styles.editButton]}
                onPress={() => setShowEditModal(true)}
              >
                Editar
              </Button>
              <Button 
                mode="outlined" 
                icon="delete" 
                style={[styles.productActionButton, styles.deleteButton]}
                onPress={handleDeleteProduct}
              >
                Excluir
              </Button>
            </View>
            
            <Button 
              mode="contained" 
              icon="transfer" 
              style={styles.movementButton}
              onPress={() => setShowMovementModal(true)}
            >
              Registrar Movimentação
            </Button>
          </Card.Content>
        </Card>
      </ScrollView>
      
      {/* Modal de Movimentação */}
      <Modal
        visible={showMovementModal}
        transparent={true}
        animationType="slide"
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Registrar Movimentação</Text>
              <IconButton
                icon="close"
                size={24}
                onPress={() => setShowMovementModal(false)}
              />
            </View>
            
            <View style={styles.modalContent}>
              <Text style={styles.modalProductName}>{product.name}</Text>
              
              <View style={styles.movementTypeContainer}>
                <TouchableOpacity 
                  style={[
                    styles.movementTypeButton,
                    movementType === 'entrada' && styles.movementTypeButtonSelected
                  ]}
                  onPress={() => setMovementType('entrada')}
                >
                  <MaterialCommunityIcons 
                    name="arrow-down-bold-circle" 
                    size={24} 
                    color={movementType === 'entrada' ? '#fff' : theme.colors.success} 
                  />
                  <Text 
                    style={[
                      styles.movementTypeText,
                      movementType === 'entrada' && styles.movementTypeTextSelected
                    ]}
                  >
                    Entrada
                  </Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={[
                    styles.movementTypeButton,
                    movementType === 'saída' && styles.movementTypeButtonSelected,
                    movementType === 'saída' && styles.movementTypeButtonOut
                  ]}
                  onPress={() => setMovementType('saída')}
                >
                  <MaterialCommunityIcons 
                    name="arrow-up-bold-circle" 
                    size={24} 
                    color={movementType === 'saída' ? '#fff' : theme.colors.error} 
                  />
                  <Text 
                    style={[
                      styles.movementTypeText,
                      movementType === 'saída' && styles.movementTypeTextSelected
                    ]}
                  >
                    Saída
                  </Text>
                </TouchableOpacity>
              </View>
              
              <TextInput
                mode="outlined"
                style={styles.modalInput}
                keyboardType="numeric"
                label="Quantidade"
                value={quantity}
                onChangeText={setQuantity}
              />
              
              <TextInput
                mode="outlined"
                style={styles.modalInput}
                label="Observações"
                value={notes}
                onChangeText={setNotes}
                multiline
              />
              
              <View style={styles.modalActions}>
                <Button 
                  mode="outlined" 
                  onPress={() => setShowMovementModal(false)}
                  style={styles.modalCancelButton}
                >
                  Cancelar
                </Button>
                <Button 
                  mode="contained" 
                  onPress={handleMovement}
                  style={styles.modalConfirmButton}
                >
                  Confirmar
                </Button>
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

// Tela de Movimentações de Estoque
const InventoryMovementScreen = ({ navigation }) => {
  const { inventoryHistory, inventory } = useApp();
  const [filteredHistory, setFilteredHistory] = useState(inventoryHistory);
  const [filterType, setFilterType] = useState('all'); // 'all', 'in', 'out'
  
  // Filtra o histórico com base no tipo de movimentação
  useEffect(() => {
    let filtered = inventoryHistory;
    
    if (filterType === 'in') {
      filtered = filtered.filter(item => item.action === 'entrada');
    } else if (filterType === 'out') {
      filtered = filtered.filter(item => item.action === 'saída');
    }
    
    // Ordena por data, mais recente primeiro
    filtered = filtered.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    setFilteredHistory(filtered);
  }, [inventoryHistory, filterType]);
  
  // Busca o nome do produto pelo ID
  const getProductName = (productId) => {
    const product = inventory.find(p => p.id === productId);
    return product ? product.name : 'Produto não encontrado';
  };
  
  // Formata a data
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('pt-BR');
  };
  
  return (
    <View style={styles.screenContainer}>
      <AppHeader navigation={navigation} title="Movimentações de Estoque" />
      
      <View style={styles.movementFilters}>
        <TouchableOpacity 
          style={[
            styles.movementFilterButton,
            filterType === 'all' && styles.movementFilterButtonActive
          ]}
          onPress={() => setFilterType('all')}
        >
          <Text 
            style={[
              styles.movementFilterText,
              filterType === 'all' && styles.movementFilterTextActive
            ]}
          >
            Todas
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[
            styles.movementFilterButton,
            filterType === 'in' && styles.movementFilterButtonActive
          ]}
          onPress={() => setFilterType('in')}
        >
          <Text 
            style={[
              styles.movementFilterText,
              filterType === 'in' && styles.movementFilterTextActive
            ]}
          >
            Entradas
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[
            styles.movementFilterButton,
            filterType === 'out' && styles.movementFilterButtonActive
          ]}
          onPress={() => setFilterType('out')}
        >
          <Text 
            style={[
              styles.movementFilterText,
              filterType === 'out' && styles.movementFilterTextActive
            ]}
          >
            Saídas
          </Text>
        </TouchableOpacity>
      </View>
      
      <FlatList
        data={filteredHistory}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <Card style={styles.movementHistoryCard}>
            <Card.Content>
              <View style={styles.movementHistoryHeader}>
                <View style={styles.movementHistoryHeaderLeft}>
                  <View style={[
                    styles.movementHistoryIndicator,
                    item.action === 'entrada' ? styles.movementHistoryIndicatorIn : styles.movementHistoryIndicatorOut
                  ]} />
                  <View>
                    <Text style={styles.movementHistoryProductName}>
                      {getProductName(item.productId)}
                    </Text>
                    <View style={styles.movementHistoryTypeContainer}>
                      <Text style={[
                        styles.movementHistoryType,
                        item.action === 'entrada' ? styles.movementHistoryTypeIn : styles.movementHistoryTypeOut
                      ]}>
                        {item.action === 'entrada' ? 'ENTRADA' : 'SAÍDA'}
                      </Text>
                    </View>
                  </View>
                </View>
                <Text style={styles.movementHistoryQuantity}>
                  {item.action === 'entrada' ? '+' : '-'}{item.quantity}
                </Text>
              </View>
              
              <View style={styles.movementHistoryDetails}>
                <Text style={styles.movementHistoryDate}>
                  <MaterialCommunityIcons name="clock-outline" size={14} color="#666" /> {formatDate(item.date)}
                </Text>
                {item.notes && (
                  <Text style={styles.movementHistoryNotes}>
                    <MaterialCommunityIcons name="note-text-outline" size={14} color="#666" /> {item.notes}
                  </Text>
                )}
              </View>
            </Card.Content>
          </Card>
        )}
        contentContainerStyle={styles.movementHistoryList}
        ListEmptyComponent={
          <View style={styles.emptyListContainer}>
            <MaterialCommunityIcons name="history" size={60} color="#999" />
            <Text style={styles.emptyListText}>Nenhuma movimentação encontrada</Text>
          </View>
        }
      />
    </View>
  );
};

// Tela de Análise de IA
const AIAnalysisScreen = ({ navigation }) => {
  const { inventory, consultAI, loading } = useApp();
  const [analysisResult, setAnalysisResult] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [selectedAnalysis, setSelectedAnalysis] = useState(null);
  
  const analysisOptions = [
    {
      id: 'demand-forecast',
      title: 'Previsão de Demanda',
      description: 'Analisa o histórico de consumo para prever a demanda futura',
      icon: 'chart-line',
      prompt: `Como especialista em gestão de estoque para restaurante, analise os seguintes dados do meu restaurante de praia "Pedacinho do Céu" e faça uma previsão detalhada da demanda dos próximos 30 dias. Considere sazonalidade e padrões de consumo.

Dados do Estoque Atual:
${inventory.map(item => `- ${item.name}: ${item.quantity} ${item.unit} (mínimo: ${item.minQuantity} ${item.unit})`).join('\n')}

Por favor, formate a resposta com:
1. Análise geral da situação do estoque
2. Previsão de demanda para os itens mais críticos
3. Recomendações de quantidades a comprar
4. Calendário sugerido de compras
5. Dicas especiais considerando que somos um restaurante de praia`
    },
    {
      id: 'waste-reduction',
      title: 'Redução de Desperdício',
      description: 'Sugere estratégias para minimizar perdas e desperdícios',
      icon: 'recycle',
      prompt: `Como especialista em gestão de desperdício em restaurantes, analise os dados do estoque do restaurante de praia "Pedacinho do Céu" e forneça estratégias detalhadas para reduzir desperdícios.

Dados do Estoque Atual:
${inventory.map(item => `- ${item.name}: ${item.quantity} ${item.unit} (mínimo: ${item.minQuantity} ${item.unit})`).join('\n')}

Por favor, elabore:
1. Análise de itens perecíveis e potenciais fontes de desperdício
2. Estratégias de gerenciamento de inventário para minimizar perdas
3. Técnicas de armazenamento ideais para cada categoria de produto
4. Propostas de receitas para aproveitamento integral dos alimentos
5. Sistema de monitoramento de prazo de validade
6. Treinamento da equipe para redução de desperdício`
    },
    {
      id: 'menu-optimization',
      title: 'Otimização de Cardápio',
      description: 'Analisa o estoque para sugerir pratos rentáveis e viáveis',
      icon: 'silverware-fork-knife',
      prompt: `Como chef especialista em desenvolvimento de cardápios e gestão de custos, analise o estoque atual do restaurante de praia "Pedacinho do Céu" e sugira um cardápio otimizado que maximize o uso dos ingredientes disponíveis, reduza desperdícios e aumente a lucratividade.

Dados do Estoque Atual:
${inventory.map(item => `- ${item.name}: ${item.quantity} ${item.unit} (mínimo: ${item.minQuantity} ${item.unit})`).join('\n')}

Por favor, elabore:
1. Análise dos ingredientes disponíveis e suas combinações possíveis
2. Sugestão de 5-10 pratos principais que otimizem o uso dos ingredientes em estoque
3. Estratégia de precificação para cada prato sugerido
4. Pratos especiais para aproveitar itens com maior quantidade em estoque
5. Rotação sugerida de cardápio para os próximos 14 dias
6. Dicas para cross-selling e upselling com base nos itens disponíveis`
    },
    {
      id: 'cost-optimization',
      title: 'Otimização de Custos',
      description: 'Identifica oportunidades para reduzir custos de estoque',
      icon: 'cash-multiple',
      prompt: `Como consultor financeiro especializado em restaurantes, analise o estoque atual do restaurante de praia "Pedacinho do Céu" e forneça um plano detalhado de otimização de custos sem comprometer a qualidade.

Dados do Estoque Atual:
${inventory.map(item => `- ${item.name}: ${item.quantity} ${item.unit} (mínimo: ${item.minQuantity} ${item.unit}) - Preço: R$${item.price.toFixed(2)}/${item.unit}`).join('\n')}

Por favor, elabore:
1. Análise detalhada dos custos atuais de estoque
2. Identificação de itens com alto impacto no custo total
3. Estratégias de compra mais eficientes para cada categoria
4. Sugestões de fornecedores alternativos ou compras em maior volume
5. Cálculo do potencial de economia com as mudanças sugeridas
6. Timeline para implementação das mudanças
7. Métricas para acompanhamento dos resultados`
    },
    {
      id: 'supplier-recommendation',
      title: 'Recomendação de Fornecedores',
      description: 'Sugere estratégias de compra e relacionamento com fornecedores',
      icon: 'truck-delivery',
      prompt: `Como especialista em gestão de fornecedores para o setor de alimentação, forneça uma análise completa e recomendações para otimizar a cadeia de fornecimento do restaurante de praia "Pedacinho do Céu".

Dados do Estoque Atual:
${inventory.map(item => `- ${item.name}: ${item.quantity} ${item.unit} (mínimo: ${item.minQuantity} ${item.unit})`).join('\n')}

Por favor, elabore:
1. Estratégia de segmentação de fornecedores por categoria de produto
2. Critérios de seleção e avaliação de fornecedores para restaurante de praia
3. Calendário de compras recomendado para cada categoria
4. Políticas de negociação e relacionamento com fornecedores
5. Estratégias para lidar com sazonalidade em produtos de praia
6. Indicadores de desempenho para monitorar a eficiência da cadeia de suprimentos
7. Tecnologias recomendadas para gestão de pedidos e entregas`
    }
  ];
  
  const runAnalysis = async (analysis) => {
    setSelectedAnalysis(analysis);
    setAnalyzing(true);
    
    try {
      const result = await consultAI(analysis.prompt);
      setAnalysisResult(result);
    } catch (error) {
      setAnalysisResult('Ocorreu um erro ao realizar a análise. Por favor, tente novamente.');
    } finally {
      setAnalyzing(false);
    }
  };
  
  return (
    <View style={styles.screenContainer}>
      <AppHeader navigation={navigation} title="Análise Inteligente" />
      
      <View style={styles.aiAnalysisContainer}>
        {!selectedAnalysis ? (
          <>
            <View style={styles.aiAnalysisHeader}>
              <View style={styles.aiAnalysisIconContainer}>
                <MaterialCommunityIcons name="robot" size={32} color="#FFF" />
              </View>
              <View style={styles.aiAnalysisHeaderText}>
                <Text style={styles.aiAnalysisTitle}>Assistente de Análise</Text>
                <Text style={styles.aiAnalysisSubtitle}>
                  Selecione um tipo de análise para começar
                </Text>
              </View>
            </View>
            
            <ScrollView style={styles.aiAnalysisOptions}>
              {analysisOptions.map((option) => (
                <TouchableOpacity
                  key={option.id}
                  style={styles.aiAnalysisOption}
                  onPress={() => runAnalysis(option)}
                >
                  <View style={styles.aiAnalysisOptionIcon}>
                    <MaterialCommunityIcons name={option.icon} size={24} color={theme.colors.primary} />
                  </View>
                  <View style={styles.aiAnalysisOptionContent}>
                    <Text style={styles.aiAnalysisOptionTitle}>{option.title}</Text>
                    <Text style={styles.aiAnalysisOptionDescription}>{option.description}</Text>
                  </View>
                  <MaterialIcons name="chevron-right" size={24} color="#999" />
                </TouchableOpacity>
              ))}
            </ScrollView>
          </>
        ) : (
          <>
            <View style={styles.aiAnalysisResultHeader}>
              <TouchableOpacity 
                style={styles.aiAnalysisBackButton}
                onPress={() => {
                  setSelectedAnalysis(null);
                  setAnalysisResult('');
                }}
              >
                <MaterialIcons name="arrow-back" size={24} color={theme.colors.primary} />
              </TouchableOpacity>
              <Text style={styles.aiAnalysisResultTitle}>{selectedAnalysis.title}</Text>
            </View>
            
            <ScrollView style={styles.aiAnalysisResultContent}>
              {analyzing ? (
                <View style={styles.aiAnalysisLoading}>
                  <ActivityIndicator size="large" color={theme.colors.primary} />
                  <Text style={styles.aiAnalysisLoadingText}>Analisando dados...</Text>
                </View>
              ) : (
                <Text style={styles.aiAnalysisResultText}>{analysisResult}</Text>
              )}
            </ScrollView>
          </>
        )}
      </View>
    </View>
  );
};

// Tela de Relatórios
const ReportsScreen = ({ navigation }) => {
  const { inventory, inventoryHistory } = useApp();
  const [selectedReport, setSelectedReport] = useState('inventory-value');
  
  // Cálculo de dados para relatórios
  const calculateInventoryValue = () => {
    // Valor por categoria
    const valueByCategory = {};
    
    inventory.forEach(item => {
      const value = item.quantity * item.price;
      
      if (!valueByCategory[item.category]) {
        valueByCategory[item.category] = 0;
      }
      
      valueByCategory[item.category] += value;
    });
    
    // Converte para formato de dados do gráfico
    const chartData = Object.keys(valueByCategory).map(category => ({
      category,
      value: valueByCategory[category]
    }));
    
    // Ordena por valor
    chartData.sort((a, b) => b.value - a.value);
    
    return chartData;
  };
  
  const calculateInventoryMovement = () => {
    // Movimentações dos últimos 7 dias
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 7);
    
    // Inicializa array de datas
    const dates = [];
    const entries = [];
    const exits = [];
    
    // Cria array com últimos 7 dias
    for (let i = 0; i < 7; i++) {
      const date = new Date();
      date.setDate(date.getDate() - (6 - i));
      
      const formattedDate = date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
      dates.push(formattedDate);
      entries.push(0);
      exits.push(0);
    }
    
    // Processa histórico de movimentações
    inventoryHistory.forEach(record => {
      const recordDate = new Date(record.date);
      
      // Verifica se a data está no intervalo dos últimos 7 dias
      if (recordDate >= startDate && recordDate <= endDate) {
        const dayIndex = Math.floor((recordDate - startDate) / (24 * 60 * 60 * 1000));
        
        if (dayIndex >= 0 && dayIndex < 7) {
          if (record.action === 'entrada') {
            entries[dayIndex] += record.quantity;
          } else {
            exits[dayIndex] += record.quantity;
          }
        }
      }
    });
    
    return {
      labels: dates,
      datasets: [
        {
          data: entries
        },
        {
          data: exits.map(value => -value) // Valores negativos para saídas
        }
      ]
    };
  };
  
  const calculateLowStockItems = () => {
    // Itens com estoque baixo
    return inventory
      .filter(item => item.quantity <= item.minQuantity)
      .sort((a, b) => (a.quantity / a.minQuantity) - (b.quantity / b.minQuantity));
  };
  
  // Dados dos relatórios
  const inventoryValueData = calculateInventoryValue();
  const inventoryMovementData = calculateInventoryMovement();
  const lowStockItems = calculateLowStockItems();
  
  // Cores para os gráficos
  const chartColors = [
    '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF',
    '#FF9F40', '#8AC249', '#EA7E53', '#73C0DE', '#3BA272'
  ];
  
  return (
    <View style={styles.screenContainer}>
      <AppHeader navigation={navigation} title="Relatórios e Análises" />
      
      <View style={styles.reportsContainer}>
        <ScrollView 
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.reportTabs}
        >
          <TouchableOpacity 
            style={[
              styles.reportTab,
              selectedReport === 'inventory-value' && styles.reportTabSelected
            ]}
            onPress={() => setSelectedReport('inventory-value')}
          >
            <Text 
              style={[
                styles.reportTabText,
                selectedReport === 'inventory-value' && styles.reportTabTextSelected
              ]}
            >
              Valor por Categoria
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[
              styles.reportTab,
              selectedReport === 'inventory-movement' && styles.reportTabSelected
            ]}
            onPress={() => setSelectedReport('inventory-movement')}
          >
            <Text 
              style={[
                styles.reportTabText,
                selectedReport === 'inventory-movement' && styles.reportTabTextSelected
              ]}
            >
              Movimentações Recentes
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[
              styles.reportTab,
              selectedReport === 'low-stock' && styles.reportTabSelected
            ]}
            onPress={() => setSelectedReport('low-stock')}
          >
            <Text 
              style={[
                styles.reportTabText,
                selectedReport === 'low-stock' && styles.reportTabTextSelected
              ]}
            >
              Estoque Baixo
            </Text>
          </TouchableOpacity>
        </ScrollView>
        
        <View style={styles.reportContent}>
          {selectedReport === 'inventory-value' && (
            <ScrollView contentContainerStyle={styles.reportScrollContent}>
              <Card style={styles.reportCard}>
                <Card.Title title="Valor de Estoque por Categoria" />
                <Card.Content>
                  {inventoryValueData.length > 0 ? (
                    <>
                      <View style={styles.chartContainer}>
                        <BarChart
                          data={{
                            labels: inventoryValueData.map(d => d.category),
                            datasets: [{
                              data: inventoryValueData.map(d => d.value)
                            }]
                          }}
                          width={width - 60}
                          height={220}
                          chartConfig={{
                            backgroundColor: '#FFFFFF',
                            backgroundGradientFrom: '#FFFFFF',
                            backgroundGradientTo: '#FFFFFF',
                            decimalPlaces: 2,
                            color: (opacity = 1) => `rgba(0, 119, 182, ${opacity})`,
                            labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                            style: {
                              borderRadius: 16
                            },
                            propsForLabels: {
                              fontSize: 10,
                            }
                          }}
                          style={{
                            marginVertical: 8,
                            borderRadius: 16
                          }}
                          yAxisLabel="R$"
                          yAxisSuffix=""
                        />
                      </View>
                      
                      <DataTable>
                        <DataTable.Header>
                          <DataTable.Title>Categoria</DataTable.Title>
                          <DataTable.Title numeric>Valor (R$)</DataTable.Title>
                          <DataTable.Title numeric>% do Total</DataTable.Title>
                        </DataTable.Header>
                        
                        {inventoryValueData.map((item, index) => {
                          const totalValue = inventoryValueData.reduce((sum, i) => sum + i.value, 0);
                          const percentage = (item.value / totalValue * 100).toFixed(1);
                          
                          return (
                            <DataTable.Row key={index}>
                              <DataTable.Cell>{item.category}</DataTable.Cell>
                              <DataTable.Cell numeric>{item.value.toFixed(2)}</DataTable.Cell>
                              <DataTable.Cell numeric>{percentage}%</DataTable.Cell>
                            </DataTable.Row>
                          );
                        })}
                      </DataTable>
                    </>
                  ) : (
                    <Text style={styles.noDataText}>Nenhum dado disponível</Text>
                  )}
                </Card.Content>
              </Card>
            </ScrollView>
          )}
          
          {selectedReport === 'inventory-movement' && (
            <ScrollView contentContainerStyle={styles.reportScrollContent}>
              <Card style={styles.reportCard}>
                <Card.Title title="Movimentações dos Últimos 7 Dias" />
                <Card.Content>
                  {inventoryMovementData.labels.length > 0 ? (
                    <>
                      <View style={styles.chartContainer}>
                        <LineChart
                          data={{
                            labels: inventoryMovementData.labels,
                            datasets: [
                              {
                                data: inventoryMovementData.datasets[0].data,
                                color: (opacity = 1) => `rgba(46, 204, 113, ${opacity})`, // Verde para entradas
                                strokeWidth: 2
                              },
                              {
                                data: inventoryMovementData.datasets[1].data,
                                color: (opacity = 1) => `rgba(231, 76, 60, ${opacity})`, // Vermelho para saídas
                                strokeWidth: 2
                              }
                            ],
                            legend: ['Entradas', 'Saídas']
                          }}
                          width={width - 60}
                          height={220}
                          chartConfig={{
                            backgroundColor: '#FFFFFF',
                            backgroundGradientFrom: '#FFFFFF',
                            backgroundGradientTo: '#FFFFFF',
                            decimalPlaces: 0,
                            color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                            labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                            style: {
                              borderRadius: 16
                            },
                            propsForLabels: {
                              fontSize: 10,
                            }
                          }}
                          style={{
                            marginVertical: 8,
                            borderRadius: 16
                          }}
                          bezier
                        />
                      </View>
                      
                      <View style={styles.movementSummary}>
                        <View style={styles.movementSummaryItem}>
                          <View style={[styles.movementSummaryIcon, styles.movementSummaryIconIn]}>
                            <MaterialCommunityIcons name="arrow-down" size={20} color="#FFF" />
                          </View>
                          <View>
                            <Text style={styles.movementSummaryTitle}>Total de Entradas</Text>
                            <Text style={styles.movementSummaryValue}>
                              {inventoryMovementData.datasets[0].data.reduce((sum, val) => sum + val, 0)} unidades
                            </Text>
                          </View>
                        </View>
                        
                        <View style={styles.movementSummaryItem}>
                          <View style={[styles.movementSummaryIcon, styles.movementSummaryIconOut]}>
                            <MaterialCommunityIcons name="arrow-up" size={20} color="#FFF" />
                          </View>
                          <View>
                            <Text style={styles.movementSummaryTitle}>Total de Saídas</Text>
                            <Text style={styles.movementSummaryValue}>
                              {Math.abs(inventoryMovementData.datasets[1].data.reduce((sum, val) => sum + val, 0))} unidades
                            </Text>
                          </View>
                        </View>
                      </View>
                    </>
                  ) : (
                    <Text style={styles.noDataText}>Nenhum dado disponível</Text>
                  )}
                </Card.Content>
              </Card>
            </ScrollView>
          )}
          
          {selectedReport === 'low-stock' && (
            <ScrollView contentContainerStyle={styles.reportScrollContent}>
              <Card style={styles.reportCard}>
                <Card.Title title="Produtos com Estoque Baixo" />
                <Card.Content>
                  {lowStockItems.length > 0 ? (
                    <DataTable>
                      <DataTable.Header>
                        <DataTable.Title>Produto</DataTable.Title>
                        <DataTable.Title numeric>Atual</DataTable.Title>
                        <DataTable.Title numeric>Mínimo</DataTable.Title>
                        <DataTable.Title numeric>% Mínimo</DataTable.Title>
                      </DataTable.Header>
                      
                      {lowStockItems.map((item, index) => {
                        const percentage = (item.quantity / item.minQuantity * 100).toFixed(0);
                        
                        return (
                          <DataTable.Row 
                            key={index}
                            onPress={() => navigation.navigate('ProductDetails', { productId: item.id })}
                          >
                            <DataTable.Cell>{item.name}</DataTable.Cell>
                            <DataTable.Cell numeric>{item.quantity}</DataTable.Cell>
                            <DataTable.Cell numeric>{item.minQuantity}</DataTable.Cell>
                            <DataTable.Cell 
                              numeric
                              textStyle={[
                                percentage < 50 ? { color: theme.colors.error } : 
                                percentage < 75 ? { color: theme.colors.warning } : 
                                { color: theme.colors.success }
                              ]}
                            >
                              {percentage}%
                            </DataTable.Cell>
                          </DataTable.Row>
                        );
                      })}
                    </DataTable>
                  ) : (
                    <View style={styles.noLowStockContainer}>
                      <MaterialCommunityIcons name="check-circle" size={60} color={theme.colors.success} />
                      <Text style={styles.noLowStockText}>Não há produtos com estoque baixo</Text>
                    </View>
                  )}
                </Card.Content>
              </Card>
            </ScrollView>
          )}
        </View>
      </View>
    </View>
  );
};

// Tela de Notificações
const NotificationsScreen = ({ navigation }) => {
  const { notifications, setNotifications } = useApp();
  
  // Marca todas as notificações como lidas
  useEffect(() => {
    if (notifications.length > 0) {
      const updatedNotifications = notifications.map(notification => ({
        ...notification,
        read: true
      }));
      
      setNotifications(updatedNotifications);
    }
  }, []);
  
  // Formata a data
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };
  
  return (
    <View style={styles.screenContainer}>
      <AppHeader navigation={navigation} title="Notificações" showBack={true} />
      
      <FlatList
        data={notifications.sort((a, b) => new Date(b.date) - new Date(a.date))}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <Card style={styles.notificationCard}>
            <Card.Content>
              <View style={styles.notificationHeader}>
                <View style={styles.notificationTypeContainer}>
                  <MaterialCommunityIcons 
                    name={
                      item.type === 'warning' ? 'alert-circle' :
                      item.type === 'error' ? 'close-circle' :
                      item.type === 'success' ? 'check-circle' : 'information'
                    }
                    size={24} 
                    color={
                      item.type === 'warning' ? theme.colors.warning :
                      item.type === 'error' ? theme.colors.error :
                      item.type === 'success' ? theme.colors.success : theme.colors.primary
                    }
                  />
                  <Text style={styles.notificationTitle}>{item.title}</Text>
                </View>
                <Text style={styles.notificationDate}>{formatDate(item.date)}</Text>
              </View>
              <Text style={styles.notificationMessage}>{item.message}</Text>
            </Card.Content>
          </Card>
        )}
        contentContainerStyle={styles.notificationsList}
        ListEmptyComponent={
          <View style={styles.emptyListContainer}>
            <MaterialCommunityIcons name="bell-off" size={60} color="#999" />
            <Text style={styles.emptyListText}>Nenhuma notificação</Text>
          </View>
        }
      />
    </View>
  );
};

// Tela de Configurações
const SettingsScreen = ({ navigation }) => {
  const { user, logout } = useApp();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [autoBackup, setAutoBackup] = useState(true);
  const [showUserModal, setShowUserModal] = useState(false);
  
  const handleLogout = () => {
    Alert.alert(
      'Confirmar Logout',
      'Tem certeza que deseja sair do sistema?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Sair', 
          style: 'destructive',
          onPress: async () => {
            const success = await logout();
            if (success) {
              navigation.reset({
                index: 0,
                routes: [{ name: 'Login' }],
              });
            }
          }
        }
      ]
    );
  };
  
  const settingsOptions = [
    {
      title: 'Conta',
      items: [
        {
          icon: 'account',
          label: 'Informações do Usuário',
          onPress: () => setShowUserModal(true),
          hasArrow: true
        },
        {
          icon: 'key',
          label: 'Alterar Senha',
          onPress: () => Alert.alert('Em Desenvolvimento', 'Este recurso será implementado em breve.'),
          hasArrow: true
        }
      ]
    },
    {
      title: 'Notificações',
      items: [
        {
          icon: 'bell',
          label: 'Ativar Notificações',
          hasSwitch: true,
          value: notificationsEnabled,
          onToggle: setNotificationsEnabled
        }
      ]
    },
    {
      title: 'Aparência',
      items: [
        {
          icon: 'theme-light-dark',
          label: 'Modo Escuro',
          hasSwitch: true,
          value: darkMode,
          onToggle: setDarkMode
        }
      ]
    },
    {
      title: 'Dados',
      items: [
        {
          icon: 'backup-restore',
          label: 'Backup Automático',
          hasSwitch: true,
          value: autoBackup,
          onToggle: setAutoBackup
        },
        {
          icon: 'export',
          label: 'Exportar Dados',
          onPress: () => Alert.alert('Em Desenvolvimento', 'Este recurso será implementado em breve.'),
          hasArrow: true
        },
        {
          icon: 'import',
          label: 'Importar Dados',
          onPress: () => Alert.alert('Em Desenvolvimento', 'Este recurso será implementado em breve.'),
          hasArrow: true
        }
      ]
    },
    {
      title: 'Suporte',
      items: [
        {
          icon: 'help-circle',
          label: 'Ajuda',
          onPress: () => Alert.alert('Em Desenvolvimento', 'Este recurso será implementado em breve.'),
          hasArrow: true
        },
        {
          icon: 'information',
          label: 'Sobre o App',
          onPress: () => Alert.alert('Sobre', 'Pedacinho do Céu - Gestão de Estoque\nVersão 1.0.0\n© 2025'),
          hasArrow: true
        }
      ]
    }
  ];
  
  return (
    <View style={styles.screenContainer}>
      <AppHeader navigation={navigation} title="Configurações" showBack={true} />
      
      <ScrollView style={styles.settingsContent}>
        {settingsOptions.map((section, sectionIndex) => (
          <View key={sectionIndex}>
            <Text style={styles.settingsSectionTitle}>{section.title}</Text>
            <Card style={styles.settingsCard}>
              <Card.Content style={styles.settingsCardContent}>
                {section.items.map((item, itemIndex) => (
                  <View key={itemIndex}>
                    <TouchableOpacity 
                      style={styles.settingsItem}
                      onPress={item.onPress}
                      disabled={!item.onPress && !item.onToggle}
                    >
                      <View style={styles.settingsItemLeft}>
                        <MaterialCommunityIcons 
                          name={item.icon} 
                          size={24} 
                          color={theme.colors.primary} 
                        />
                        <Text style={styles.settingsItemLabel}>{item.label}</Text>
                      </View>
                      <View style={styles.settingsItemRight}>
                        {item.hasSwitch && (
                          <Switch
                            value={item.value}
                            onValueChange={item.onToggle}
                            color={theme.colors.primary}
                          />
                        )}
                        {item.hasArrow && (
                          <MaterialIcons name="chevron-right" size={24} color="#999" />
                        )}
                      </View>
                    </TouchableOpacity>
                    {itemIndex < section.items.length - 1 && <Divider />}
                  </View>
                ))}
              </Card.Content>
            </Card>
          </View>
        ))}
        
        <Card style={[styles.settingsCard, styles.logoutCard]}>
          <Card.Content>
            <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
              <MaterialCommunityIcons name="logout" size={24} color={theme.colors.error} />
              <Text style={styles.logoutButtonText}>Sair do Sistema</Text>
            </TouchableOpacity>
          </Card.Content>
        </Card>
      </ScrollView>
      
      {/* Modal de Informações do Usuário */}
      <Modal
        visible={showUserModal}
        transparent={true}
        animationType="slide"
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Informações do Usuário</Text>
              <IconButton
                icon="close"
                size={24}
                onPress={() => setShowUserModal(false)}
              />
            </View>
            
            <View style={styles.modalContent}>
              <View style={styles.userInfoContainer}>
                <View style={styles.userAvatar}>
                  <MaterialCommunityIcons name="account" size={50} color={theme.colors.primary} />
                </View>
                
                <View style={styles.userInfoDetails}>
                  <Text style={styles.userInfoName}>{user?.name}</Text>
                  <Text style={styles.userInfoRole}>
                    {user?.role === 'admin' ? 'Administrador' : 
                     user?.role === 'manager' ? 'Gerente' : 'Controle de Estoque'}
                  </Text>
                  <Text style={styles.userInfoUsername}>Usuário: {user?.username}</Text>
                </View>
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

// Tela de Adicionar Produto
const AddProductScreen = ({ navigation }) => {
  const { addProduct, loading } = useApp();
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    quantity: '',
    unit: 'un',
    minQuantity: '',
    price: ''
  });
  const [errors, setErrors] = useState({});
  const [showCategoryMenu, setShowCategoryMenu] = useState(false);
  const [showUnitMenu, setShowUnitMenu] = useState(false);
  
  const categories = [
    'Bebidas', 'Bebidas Alcoólicas', 'Alimentos', 'Vegetais', 
    'Condimentos', 'Carnes', 'Peixes', 'Laticínios', 'Outros'
  ];
  
  const units = ['un', 'kg', 'g', 'l', 'ml', 'cx', 'pct'];
  
  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'Nome é obrigatório';
    }
    
    if (!formData.category) {
      newErrors.category = 'Categoria é obrigatória';
    }
    
    if (!formData.quantity || parseFloat(formData.quantity) < 0) {
      newErrors.quantity = 'Quantidade deve ser maior ou igual a zero';
    }
    
    if (!formData.minQuantity || parseFloat(formData.minQuantity) < 0) {
      newErrors.minQuantity = 'Quantidade mínima deve ser maior ou igual a zero';
    }
    
    if (!formData.price || parseFloat(formData.price) < 0) {
      newErrors.price = 'Preço deve ser maior ou igual a zero';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }
    
    const productData = {
      ...formData,
      quantity: parseFloat(formData.quantity),
      minQuantity: parseFloat(formData.minQuantity),
      price: parseFloat(formData.price)
    };
    
    const success = await addProduct(productData);
    
    if (success) {
      Alert.alert(
        'Sucesso',
        'Produto adicionado com sucesso!',
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack()
          }
        ]
      );
    } else {
      Alert.alert('Erro', 'Não foi possível adicionar o produto.');
    }
  };
  
  return (
    <View style={styles.screenContainer}>
      <AppHeader navigation={navigation} title="Adicionar Produto" showBack={true} />
      
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.addProductContainer}
      >
        <ScrollView style={styles.addProductForm}>
          <Card style={styles.addProductCard}>
            <Card.Content>
              <Text style={styles.addProductTitle}>Informações do Produto</Text>
              
              <TextInput
                mode="outlined"
                label="Nome do Produto *"
                value={formData.name}
                onChangeText={(text) => setFormData({...formData, name: text})}
                error={!!errors.name}
                style={styles.addProductInput}
              />
              {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}
              
              <View style={styles.addProductRow}>
                <View style={styles.addProductHalfInput}>
                  <Menu
                    visible={showCategoryMenu}
                    onDismiss={() => setShowCategoryMenu(false)}
                    anchor={
                      <TouchableOpacity 
                        style={styles.addProductSelect}
                        onPress={() => setShowCategoryMenu(true)}
                      >
                        <Text style={formData.category ? styles.addProductSelectText : styles.addProductSelectPlaceholder}>
                          {formData.category || 'Selecionar categoria *'}
                        </Text>
                        <MaterialIcons name="keyboard-arrow-down" size={24} color="#999" />
                      </TouchableOpacity>
                    }
                  >
                    {categories.map(category => (
                      <Menu.Item
                        key={category}
                        onPress={() => {
                          setFormData({...formData, category});
                          setShowCategoryMenu(false);
                        }}
                        title={category}
                      />
                    ))}
                  </Menu>
                  {errors.category && <Text style={styles.errorText}>{errors.category}</Text>}
                </View>
                
                <View style={styles.addProductHalfInput}>
                  <Menu
                    visible={showUnitMenu}
                    onDismiss={() => setShowUnitMenu(false)}
                    anchor={
                      <TouchableOpacity 
                        style={styles.addProductSelect}
                        onPress={() => setShowUnitMenu(true)}
                      >
                        <Text style={styles.addProductSelectText}>
                          {formData.unit}
                        </Text>
                        <MaterialIcons name="keyboard-arrow-down" size={24} color="#999" />
                      </TouchableOpacity>
                    }
                  >
                    {units.map(unit => (
                      <Menu.Item
                        key={unit}
                        onPress={() => {
                          setFormData({...formData, unit});
                          setShowUnitMenu(false);
                        }}
                        title={unit}
                      />
                    ))}
                  </Menu>
                </View>
              </View>
              
              <View style={styles.addProductRow}>
                <View style={styles.addProductHalfInput}>
                  <TextInput
                    mode="outlined"
                    label="Quantidade *"
                    value={formData.quantity}
                    onChangeText={(text) => setFormData({...formData, quantity: text})}
                    keyboardType="numeric"
                    error={!!errors.quantity}
                    style={styles.addProductInputHalf}
                  />
                  {errors.quantity && <Text style={styles.errorText}>{errors.quantity}</Text>}
                </View>
                
                <View style={styles.addProductHalfInput}>
                  <TextInput
                    mode="outlined"
                    label="Quantidade Mínima *"
                    value={formData.minQuantity}
                    onChangeText={(text) => setFormData({...formData, minQuantity: text})}
                    keyboardType="numeric"
                    error={!!errors.minQuantity}
                    style={styles.addProductInputHalf}
                  />
                  {errors.minQuantity && <Text style={styles.errorText}>{errors.minQuantity}</Text>}
                </View>
              </View>
              
              <TextInput
                mode="outlined"
                label="Preço Unitário (R$) *"
                value={formData.price}
                onChangeText={(text) => setFormData({...formData, price: text})}
                keyboardType="numeric"
                error={!!errors.price}
                style={styles.addProductInput}
              />
              {errors.price && <Text style={styles.errorText}>{errors.price}</Text>}
            </Card.Content>
          </Card>
        </ScrollView>
        
        <View style={styles.addProductActions}>
          <Button 
            mode="outlined" 
            onPress={() => navigation.goBack()}
            style={styles.addProductCancelButton}
          >
            Cancelar
          </Button>
          <Button 
            mode="contained" 
            onPress={handleSubmit}
            loading={loading}
            disabled={loading}
            style={styles.addProductSaveButton}
          >
            Salvar
          </Button>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
};

// Tela de produtos com estoque baixo
const LowStockScreen = ({ navigation }) => {
  const { inventory } = useApp();
  
  const lowStockItems = inventory
    .filter(item => item.quantity <= item.minQuantity)
    .sort((a, b) => (a.quantity / a.minQuantity) - (b.quantity / b.minQuantity));
  
  return (
    <View style={styles.screenContainer}>
      <AppHeader navigation={navigation} title="Estoque Baixo" showBack={true} />
      
      <FlatList
        data={lowStockItems}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity onPress={() => navigation.navigate('ProductDetails', { productId: item.id })}>
            <Card style={styles.lowStockCard}>
              <Card.Content>
                <View style={styles.lowStockHeader}>
                  <View style={styles.lowStockInfo}>
                    <Text style={styles.lowStockName}>{item.name}</Text>
                    <Text style={styles.lowStockCategory}>{item.category}</Text>
                  </View>
                  <View style={styles.lowStockBadge}>
                    <MaterialCommunityIcons name="alert-circle" size={20} color={theme.colors.error} />
                  </View>
                </View>
                
                <View style={styles.lowStockDetails}>
                  <View style={styles.lowStockDetailItem}>
                    <Text style={styles.lowStockDetailLabel}>Estoque Atual</Text>
                    <Text style={styles.lowStockDetailValue}>{item.quantity} {item.unit}</Text>
                  </View>
                  <View style={styles.lowStockDetailItem}>
                    <Text style={styles.lowStockDetailLabel}>Estoque Mínimo</Text>
                    <Text style={styles.lowStockDetailValue}>{item.minQuantity} {item.unit}</Text>
                  </View>
                  <View style={styles.lowStockDetailItem}>
                    <Text style={styles.lowStockDetailLabel}>% do Mínimo</Text>
                    <Text style={[
                      styles.lowStockDetailValue,
                      { color: theme.colors.error }
                    ]}>
                      {(item.quantity / item.minQuantity * 100).toFixed(0)}%
                    </Text>
                  </View>
                </View>
                
                <View style={styles.lowStockActions}>
                  <Text style={styles.lowStockActionText}>
                    Toque para ver detalhes ou registrar movimentação
                  </Text>
                </View>
              </Card.Content>
            </Card>
          </TouchableOpacity>
        )}
        contentContainerStyle={styles.lowStockList}
        ListEmptyComponent={
          <View style={styles.emptyListContainer}>
            <MaterialCommunityIcons name="check-circle" size={60} color={theme.colors.success} />
            <Text style={styles.emptyListText}>Todos os produtos estão com estoque adequado!</Text>
          </View>
        }
      />
    </View>
  );
};

// Navegação principal
const Stack = createStackNavigator();
const Drawer = createDrawerNavigator();

const MainDrawerNavigator = () => (
  <Drawer.Navigator
    drawerContent={props => <CustomDrawerContent {...props} />}
    screenOptions={{
      headerShown: false,
      drawerType: 'front',
      overlayColor: 'rgba(0, 0, 0, 0.5)',
      drawerStyle: {
        width: 280,
        backgroundColor: '#FFFFFF',
      },
    }}
  >
    <Drawer.Screen name="Dashboard" component={DashboardScreen} />
    <Drawer.Screen name="Inventory" component={InventoryScreen} />
    <Drawer.Screen name="InventoryMovement" component={InventoryMovementScreen} />
    <Drawer.Screen name="Reports" component={ReportsScreen} />
    <Drawer.Screen name="AIAnalysis" component={AIAnalysisScreen} />
    <Drawer.Screen name="Notifications" component={NotificationsScreen} />
    <Drawer.Screen name="Settings" component={SettingsScreen} />
    <Drawer.Screen name="LowStock" component={LowStockScreen} />
  </Drawer.Navigator>
);

const AppNavigator = () => {
  const { user } = useApp();
  
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        gestureEnabled: false,
      }}
    >
      {!user ? (
        <Stack.Screen name="Login" component={LoginScreen} />
      ) : (
        <>
          <Stack.Screen name="Main" component={MainDrawerNavigator} />
          <Stack.Screen name="ProductDetails" component={ProductDetailsScreen} />
          <Stack.Screen name="AddProduct" component={AddProductScreen} />
        </>
      )}
    </Stack.Navigator>
  );
};

// Componente principal do App
const App = () => {
  return (
    <PaperProvider theme={theme}>
      <AppProvider>
        <NavigationContainer>
          <StatusBar 
            barStyle="light-content" 
            backgroundColor={theme.colors.primary} 
            translucent={false}
          />
          <AppNavigator />
        </NavigationContainer>
      </AppProvider>
    </PaperProvider>
  );
};

// Estilos
const styles = StyleSheet.create({
  // Estilos Gerais
  screenContainer: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: theme.colors.text,
  },
  
  // Estilos de Login
  loginContainer: {
    flex: 1,
  },
  loginGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  loginContent: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 30,
  },
  loginLogoContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  loginLogo: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  loginTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 5,
  },
  loginSubtitle: {
    fontSize: 16,
    color: '#FFF',
    opacity: 0.9,
  },
  loginCard: {
    backgroundColor: '#FFF',
    borderRadius: 15,
    padding: 25,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  loginCardTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.text,
    textAlign: 'center',
    marginBottom: 25,
  },
  loginInput: {
    marginBottom: 15,
    backgroundColor: '#FFF',
  },
  passwordContainer: {
    marginBottom: 15,
  },
  loginError: {
    color: theme.colors.error,
    textAlign: 'center',
    marginBottom: 15,
    fontSize: 14,
  },
  loginButton: {
    backgroundColor: theme.colors.primary,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  loginButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  loginHelpContainer: {
    alignItems: 'center',
    marginTop: 20,
  },
  loginHelpText: {
    color: theme.colors.primary,
    fontSize: 14,
  },
  loginFooter: {
    alignItems: 'center',
    marginTop: 30,
  },
  loginFooterText: {
    color: '#FFF',
    opacity: 0.8,
    fontSize: 12,
  },
  
  // Estilos do Drawer
  drawerContainer: {
    flex: 1,
  },
  drawerHeader: {
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  drawerUserInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  drawerAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  drawerUserTexts: {
    flex: 1,
  },
  drawerUserName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 3,
  },
  drawerUserRole: {
    fontSize: 14,
    color: '#FFF',
    opacity: 0.9,
  },
  drawerMenu: {
    flex: 1,
    paddingTop: 10,
  },
  drawerMenuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 20,
  },
  drawerMenuItemText: {
    fontSize: 16,
    color: theme.colors.text,
    marginLeft: 15,
  },
  drawerDivider: {
    marginVertical: 5,
  },
  drawerFooter: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  drawerLogoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  drawerLogoutText: {
    fontSize: 16,
    color: theme.colors.error,
    marginLeft: 15,
  },
  
  // Estilos do Header
  appHeader: {
    backgroundColor: theme.colors.primary,
    elevation: 4,
  },
  appHeaderTitle: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  notificationIcon: {
    marginRight: 5,
  },
  notificationBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: theme.colors.error,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    fontSize: 10,
  },
  
  // Estilos do Dashboard
  dashboardContent: {
    padding: 15,
  },
  statsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 15,
    gap: 10,
  },
  statCard: {
    backgroundColor: '#FFF',
    borderRadius: 8,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    minWidth: width / 2 - 25,
    borderLeftWidth: 4,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  statIconContainer: {
    marginRight: 12,
  },
  statIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statContent: {
    flex: 1,
  },
  statTitle: {
    fontSize: 12,
    color: '#666',
    marginBottom: 2,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text,
  },
  alertCard: {
    marginBottom: 15,
    borderRadius: 8,
  },
  alertCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  alertIcon: {
    marginRight: 12,
  },
  alertTextContainer: {
    flex: 1,
  },
  alertTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 3,
  },
  alertMessage: {
    fontSize: 14,
    color: '#666',
  },
  chartCard: {
    marginBottom: 15,
    borderRadius: 8,
  },
  aiCard: {
    marginBottom: 15,
    borderRadius: 8,
  },
  aiText: {
    fontSize: 14,
    lineHeight: 20,
    color: theme.colors.text,
  },
  aiButton: {
    marginTop: 10,
  },
  recentMovementsCard: {
    borderRadius: 8,
  },
  movementItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  movementLeftContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  movementTypeIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 10,
  },
  movementProductName: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.text,
  },
  movementDetails: {
    fontSize: 12,
    color: '#666',
  },
  movementDate: {
    fontSize: 12,
    color: '#666',
  },
  viewAllButton: {
    marginTop: 10,
    padding: 10,
    alignItems: 'center',
  },
  viewAllButtonText: {
    color: theme.colors.primary,
    fontWeight: '500',
  },
  noDataText: {
    textAlign: 'center',
    color: '#999',
    fontStyle: 'italic',
    marginVertical: 20,
  },
  
  // Estilos do Inventário
  inventoryContent: {
    flex: 1,
  },
  searchBar: {
    margin: 15,
    marginBottom: 10,
  },
  categoryFilters: {
    paddingHorizontal: 15,
    marginBottom: 10,
  },
  categoryChip: {
    marginRight: 8,
    backgroundColor: '#FFF',
  },
  categoryChipSelected: {
    backgroundColor: theme.colors.primary,
  },
  categoryChipText: {
    color: theme.colors.text,
  },
  categoryChipTextSelected: {
    color: '#FFF',
  },
  inventoryList: {
    padding: 15,
    paddingTop: 0,
  },
  inventoryCard: {
    marginBottom: 10,
    borderRadius: 8,
  },
  inventoryCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  inventoryImageContainer: {
    marginRight: 15,
  },
  inventoryImage: {
    width: 50,
    height: 50,
    borderRadius: 8,
  },
  inventoryImagePlaceholder: {
    width: 50,
    height: 50,
    borderRadius: 8,
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  inventoryInfo: {
    flex: 1,
  },
  inventoryName: {
    fontSize: 16,
    fontWeight: '500',
    color: theme.colors.text,
    marginBottom: 2,
  },
  inventoryCategory: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  inventoryStockRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  inventoryQuantity: {
    fontSize: 14,
    color: theme.colors.success,
    fontWeight: '500',
  },
  inventoryQuantityLow: {
    color: theme.colors.error,
  },
  inventoryBadge: {
    backgroundColor: theme.colors.error,
    marginLeft: 8,
  },
  inventoryPrice: {
    alignItems: 'flex-end',
    flexDirection: 'row',
    alignItems: 'center',
  },
  inventoryPriceValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginRight: 5,
  },
  fab: {
    position: 'absolute',
    right: 15,
    bottom: 15,
    backgroundColor: theme.colors.primary,
  },
  emptyListContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyListText: {
    fontSize: 16,
    color: '#999',
    marginTop: 10,
    textAlign: 'center',
  },
  
  // Estilos de Detalhes do Produto
  productDetailsContent: {
    flex: 1,
  },
  productDetailsCard: {
    margin: 15,
    borderRadius: 12,
  },
  productDetailsHeader: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  productImageContainer: {
    marginRight: 20,
  },
  productImage: {
    width: 80,
    height: 80,
    borderRadius: 12,
  },
  productImagePlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 12,
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  productMainInfo: {
    flex: 1,
  },
  productName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: 5,
  },
  productCategoryContainer: {
    marginBottom: 10,
  },
  productCategoryChip: {
    alignSelf: 'flex-start',
  },
  productPrice: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.primary,
  },
  productDivider: {
    marginVertical: 15,
  },
  stockStatusContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginVertical: 15,
  },
  stockStatusItem: {
    alignItems: 'center',
  },
  stockStatusLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 5,
  },
  stockStatusValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text,
  },
  stockStatusLow: {
    color: theme.colors.error,
  },
  stockStatusBadgeContainer: {
    marginTop: 5,
  },
  stockStatusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  stockStatusBadgeOk: {
    backgroundColor: theme.colors.success,
  },
  stockStatusBadgeLow: {
    backgroundColor: theme.colors.error,
  },
  productInfoSection: {
    marginTop: 10,
  },
  productInfoSectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: 10,
  },
  productInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 5,
  },
  productInfoLabel: {
    fontSize: 14,
    color: '#666',
  },
  productInfoValue: {
    fontSize: 14,
    color: theme.colors.text,
    fontWeight: '500',
  },
  productActions: {
    flexDirection: 'row',
    marginTop: 20,
    gap: 10,
  },
  productActionButton: {
    flex: 1,
  },
  editButton: {
    backgroundColor: theme.colors.primary,
  },
  deleteButton: {
    borderColor: theme.colors.error,
  },
  movementButton: {
    marginTop: 10,
    backgroundColor: theme.colors.secondary,
  },
  
  // Estilos de Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    width: width - 60,
    maxHeight: height * 0.8,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text,
  },
  modalContent: {
    padding: 20,
  },
  modalProductName: {
    fontSize: 16,
    fontWeight: '500',
    color: theme.colors.text,
    marginBottom: 20,
    textAlign: 'center',
  },
  movementTypeContainer: {
    flexDirection: 'row',
    marginBottom: 20,
    gap: 10,
  },
  movementTypeButton: {
    flex: 1,
    padding: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  movementTypeButtonSelected: {
    backgroundColor: theme.colors.success,
    borderColor: theme.colors.success,
  },
  movementTypeButtonOut: {
    backgroundColor: theme.colors.error,
    borderColor: theme.colors.error,
  },
  movementTypeText: {
    marginLeft: 8,
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
  },
  movementTypeTextSelected: {
    color: '#FFF',
  },
  modalInput: {
    marginBottom: 15,
    backgroundColor: '#FFF',
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 20,
  },
  modalCancelButton: {
    flex: 1,
  },
  modalConfirmButton: {
    flex: 1,
  },
  
  // Estilos de Movimentações
  movementFilters: {
    flexDirection: 'row',
    padding: 15,
    gap: 10,
  },
  movementFilterButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.colors.primary,
    alignItems: 'center',
  },
  movementFilterButtonActive: {
    backgroundColor: theme.colors.primary,
  },
  movementFilterText: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.primary,
  },
  movementFilterTextActive: {
    color: '#FFF',
  },
  movementHistoryList: {
    padding: 15,
    paddingTop: 0,
  },
  movementHistoryCard: {
    marginBottom: 10,
    borderRadius: 8,
  },
  movementHistoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  movementHistoryHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  movementHistoryIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 12,
  },
  movementHistoryIndicatorIn: {
    backgroundColor: theme.colors.success,
  },
  movementHistoryIndicatorOut: {
    backgroundColor: theme.colors.error,
  },
  movementHistoryProductName: {
    fontSize: 16,
    fontWeight: '500',
    color: theme.colors.text,
    marginBottom: 3,
  },
  movementHistoryTypeContainer: {
    alignSelf: 'flex-start',
  },
  movementHistoryType: {
    fontSize: 11,
    fontWeight: 'bold',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    overflow: 'hidden',
  },
  movementHistoryTypeIn: {
    backgroundColor: theme.colors.success,
    color: '#FFF',
  },
  movementHistoryTypeOut: {
    backgroundColor: theme.colors.error,
    color: '#FFF',
  },
  movementHistoryQuantity: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text,
  },
  movementHistoryDetails: {
    marginTop: 5,
  },
  movementHistoryDate: {
    fontSize: 12,
    color: '#666',
    marginBottom: 3,
  },
  movementHistoryNotes: {
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic',
  },
  
  // Estilos da Análise de IA
  aiAnalysisContainer: {
    flex: 1,
    padding: 15,
  },
  aiAnalysisHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    padding: 20,
    backgroundColor: theme.colors.primary,
    borderRadius: 12,
  },
  aiAnalysisIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  aiAnalysisHeaderText: {
    flex: 1,
  },
  aiAnalysisTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 3,
  },
  aiAnalysisSubtitle: {
    fontSize: 14,
    color: '#FFF',
    opacity: 0.9,
  },
  aiAnalysisOptions: {
    flex: 1,
  },
  aiAnalysisOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  aiAnalysisOptionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.primary + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  aiAnalysisOptionContent: {
    flex: 1,
  },
  aiAnalysisOptionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: 3,
  },
  aiAnalysisOptionDescription: {
    fontSize: 14,
    color: '#666',
  },
  aiAnalysisResultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  aiAnalysisBackButton: {
    padding: 5,
    marginRight: 10,
  },
  aiAnalysisResultTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text,
  },
  aiAnalysisResultContent: {
    flex: 1,
    backgroundColor: '#FFF',
    borderRadius: 8,
    padding: 15,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  aiAnalysisLoading: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  aiAnalysisLoadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  aiAnalysisResultText: {
    fontSize: 14,
    lineHeight: 22,
    color: theme.colors.text,
  },
  
  // Estilos de Relatórios
  reportsContainer: {
    flex: 1,
  },
  reportTabs: {
    paddingHorizontal: 15,
    paddingVertical: 10,
  },
  reportTab: {
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 20,
    marginRight: 10,
    borderWidth: 1,
    borderColor: theme.colors.primary,
  },
  reportTabSelected: {
    backgroundColor: theme.colors.primary,
  },
  reportTabText: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.primary,
  },
  reportTabTextSelected: {
    color: '#FFF',
  },
  reportContent: {
    flex: 1,
  },
  reportScrollContent: {
    padding: 15,
  },
  reportCard: {
    borderRadius: 8,
  },
  chartContainer: {
    alignItems: 'center',
    marginVertical: 10,
  },
  movementSummary: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 20,
  },
  movementSummaryItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  movementSummaryIcon: {
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  movementSummaryIconIn: {
    backgroundColor: theme.colors.success,
  },
  movementSummaryIconOut: {
    backgroundColor: theme.colors.error,
  },
  movementSummaryTitle: {
    fontSize: 12,
    color: '#666',
  },
  movementSummaryValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text,
  },
  noLowStockContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  noLowStockText: {
    fontSize: 16,
    color: theme.colors.success,
    marginTop: 10,
    fontWeight: '500',
  },
  
  // Estilos de Notificações
  notificationsList: {
    padding: 15,
  },
  notificationCard: {
    marginBottom: 10,
    borderRadius: 8,
  },
  notificationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  notificationTypeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  notificationTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginLeft: 10,
  },
  notificationDate: {
    fontSize: 12,
    color: '#666',
  },
  notificationMessage: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
  },
  
  // Estilos de Configurações
  settingsContent: {
    flex: 1,
    padding: 15,
  },
  settingsSectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: 10,
    marginTop: 15,
  },
  settingsCard: {
    borderRadius: 8,
    marginBottom: 10,
  },
  settingsCardContent: {
    paddingVertical: 5,
  },
  settingsItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  settingsItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingsItemLabel: {
    fontSize: 16,
    color: theme.colors.text,
    marginLeft: 15,
  },
  settingsItemRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoutCard: {
    marginTop: 20,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 5,
  },
  logoutButtonText: {
    fontSize: 16,
    color: theme.colors.error,
    marginLeft: 10,
    fontWeight: '500',
  },
  userInfoContainer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  userAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: theme.colors.primary + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  userInfoDetails: {
    alignItems: 'center',
  },
  userInfoName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: 5,
  },
  userInfoRole: {
    fontSize: 16,
    color: '#666',
    marginBottom: 5,
  },
  userInfoUsername: {
    fontSize: 14,
    color: '#666',
  },
  
  // Estilos de Adicionar Produto
  addProductContainer: {
    flex: 1,
  },
  addProductForm: {
    flex: 1,
  },
  addProductCard: {
    margin: 15,
    borderRadius: 12,
  },
  addProductTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: 20,
    textAlign: 'center',
  },
  addProductInput: {
    marginBottom: 15,
    backgroundColor: '#FFF',
  },
  addProductRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 15,
  },
  addProductHalfInput: {
    flex: 1,
  },
  addProductInputHalf: {
    backgroundColor: '#FFF',
  },
  addProductLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  addProductSelect: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFF',
  },
  addProductSelectText: {
    fontSize: 16,
    color: theme.colors.text,
  },
  addProductSelectPlaceholder: {
    fontSize: 16,
    color: '#999',
  },
  categoriesList: {
    maxHeight: 150,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    backgroundColor: '#FFF',
    marginTop: 5,
  },
  categoryOption: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  categoryOptionText: {
    fontSize: 16,
    color: theme.colors.text,
  },
  categoryOptionSelected: {
    fontWeight: 'bold',
    color: theme.colors.primary,
  },
  unitsList: {
    maxHeight: 100,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    backgroundColor: '#FFF',
    marginTop: 5,
  },
  unitOption: {
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  unitOptionText: {
    fontSize: 14,
    color: theme.colors.text,
    textAlign: 'center',
  },
  unitOptionSelected: {
    fontWeight: 'bold',
    color: theme.colors.primary,
  },
  errorText: {
    color: theme.colors.error,
    fontSize: 12,
    marginTop: -10,
    marginBottom: 10,
  },
  addProductActions: {
    flexDirection: 'row',
    padding: 15,
    gap: 10,
  },
  addProductCancelButton: {
    flex: 1,
  },
  addProductSaveButton: {
    flex: 1,
  },
  
  // Estilos de Estoque Baixo
  lowStockList: {
    padding: 15,
  },
  lowStockCard: {
    marginBottom: 10,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.error,
  },
  lowStockHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  lowStockInfo: {
    flex: 1,
  },
  lowStockName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: 3,
  },
  lowStockCategory: {
    fontSize: 14,
    color: '#666',
  },
  lowStockBadge: {
    padding: 5,
  },
  lowStockDetails: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 10,
  },
  lowStockDetailItem: {
    alignItems: 'center',
  },
  lowStockDetailLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 3,
  },
  lowStockDetailValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text,
  },
  lowStockActions: {
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    paddingTop: 10,
  },
  lowStockActionText: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    fontStyle: 'italic',
  },

  addProductSelect: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 4,
    padding: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFF',
    minHeight: 56,
  },
  addProductSelectText: {
    fontSize: 16,
    color: theme.colors.text,
  },
  addProductSelectPlaceholder: {
    fontSize: 16,
    color: '#999',
  },
});

export default App;
