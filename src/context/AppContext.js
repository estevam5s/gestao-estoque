import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/authService';
import { productService } from '../services/productService';
import { movementService } from '../services/movementService';
import { logService } from '../services/logService';
import { generateStockAnalysis } from '../services/aiService';

const AppContext = createContext();

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp deve ser usado dentro de AppProvider');
  }
  return context;
};

export const AppProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState([]);
  const [movements, setMovements] = useState([]);
  const [notifications, setNotifications] = useState([]);

  // Verificar sessão armazenada ao inicializar
  useEffect(() => {
    checkStoredSession();
  }, []);

  const checkStoredSession = async () => {
    try {
      setLoading(true);
      const { success, user: storedUser } = await authService.getStoredSession();
      if (success && storedUser) {
        setUser(storedUser);
        await loadAppData();
      }
    } catch (error) {
      console.error('Erro ao verificar sessão:', error);
    } finally {
      setLoading(false);
    }
  };

  // Carregar dados do aplicativo
  const loadAppData = async () => {
    try {
      console.log('AppContext: Carregando dados do aplicativo');
      
      // Carregar produtos
        const productsResult = await productService.getProducts();
        if (productsResult && productsResult.success) {
          // accept both new { products } and legacy { data } shapes
          const list = productsResult.products ?? productsResult.data ?? [];
          // normalize each product to always have a .name string to avoid UI crashes
          const normalized = (list || []).map(p => ({
            ...p,
            name: p.name ?? p.nome ?? '',
            description: p.description ?? p.descricao ?? '',
          }));
          setProducts(normalized);
      } else {
        console.error('AppContext: Erro ao carregar produtos');
      }

      // Carregar movimentações recentes
      const { success: movementsSuccess, movements: movementList } = await movementService.getRecentMovements(20);
      if (movementsSuccess) {
        console.log('AppContext: Movimentações carregadas:', movementList.length);
        setMovements(movementList);
      } else {
        console.error('AppContext: Erro ao carregar movimentações');
      }

      // Gerar notificações de estoque baixo
      await generateNotifications();
    } catch (error) {
      console.error('AppContext: Erro ao carregar dados:', error);
    }
  };

  // Gerar notificações
  const generateNotifications = async () => {
    try {
      const { success, products: lowStockProducts } = await productService.getLowStockProducts();
      if (success && lowStockProducts.length > 0) {
        const lowStockNotifications = lowStockProducts.map(product => ({
          id: `low-stock-${product.id}`,
          type: 'warning',
          title: 'Estoque Baixo',
          message: `${product.name} está com estoque baixo (${product.current_stock} ${product.unit})`,
          data: { productId: product.id },
          read: false,
          date: new Date().toISOString()
        }));

        setNotifications(prev => {
          // Remover notificações antigas do mesmo tipo
          const filtered = prev.filter(n => !n.id.startsWith('low-stock-'));
          return [...lowStockNotifications, ...filtered];
        });
      }
    } catch (error) {
      console.error('AppContext: Erro ao gerar notificações:', error);
    }
  };

  // Gerar recomendações da IA
  const getAIRecommendations = async () => {
    try {
      console.log('AppContext: Gerando recomendações de IA');
      const analysis = generateStockAnalysis(products, movements);
      return analysis;
    } catch (error) {
      console.error('AppContext: Erro ao gerar recomendações:', error);
      return '# ❌ Erro\n\nNão foi possível gerar recomendações no momento.';
    }
  };

  // Login
  const login = async (username, password) => {
    try {
      setLoading(true);
      console.log('AppContext: Tentando fazer login');
      
      const result = await authService.login(username, password);
      
      if (result.success) {
        console.log('AppContext: Login bem-sucedido');
        setUser(result.user);
        await loadAppData();
        return { success: true };
      } else {
        console.log('AppContext: Falha no login:', result.error);
        return { success: false, error: result.error };
      }
    } catch (error) {
      console.error('AppContext: Erro no login:', error);
      return { success: false, error: 'Erro interno do sistema' };
    } finally {
      setLoading(false);
    }
  };

  // Logout
  const logout = async () => {
    try {
      const result = await authService.logout();
      if (result.success) {
        setUser(null);
        setProducts([]);
        setMovements([]);
        setNotifications([]);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Erro no logout:', error);
      return false;
    }
  };

  // Adicionar produto
  const addProduct = async (productData) => {
    try {
      const result = await productService.createProduct(productData);
      if (result.success) {
        await refreshProducts();
        return { success: true, product: result.product };
      }
      return { success: false, error: result.error };
    } catch (error) {
      console.error('Erro ao adicionar produto:', error);
      return { success: false, error: 'Erro interno do sistema' };
    }
  };

  // Atualizar produto
  const updateProduct = async (productId, updateData) => {
    try {
      const result = await productService.updateProduct(productId, updateData);
      if (result.success) {
        await refreshProducts();
        return { success: true, product: result.product };
      }
      return { success: false, error: result.error };
    } catch (error) {
      console.error('Erro ao atualizar produto:', error);
      return { success: false, error: 'Erro interno do sistema' };
    }
  };

  // Deletar produto
  const deleteProduct = async (productId) => {
    try {
      const result = await productService.deleteProduct(productId);
      if (result.success) {
        await refreshProducts();
        return { success: true };
      }
      return { success: false, error: result.error };
    } catch (error) {
      console.error('Erro ao deletar produto:', error);
      return { success: false, error: 'Erro interno do sistema' };
    }
  };

  // Adicionar movimentação
  const addMovement = async (movementData) => {
    try {
      const result = await movementService.createMovement(movementData);
      if (result.success) {
        await refreshProducts();
        await refreshMovements();
        await generateNotifications();
        return { success: true, movement: result.movement };
      }
      return { success: false, error: result.error };
    } catch (error) {
      console.error('Erro ao adicionar movimentação:', error);
      return { success: false, error: 'Erro interno do sistema' };
    }
  };

  // Atualizar produtos
  const refreshProducts = async () => {
    try {
      const { success, products: productList } = await productService.getProducts();
      if (success) {
        setProducts(productList);
        return productList;
      }
      return [];
    } catch (error) {
      console.error('Erro ao atualizar produtos:', error);
      return [];
    }
  };

  // Atualizar movimentações
  const refreshMovements = async () => {
    try {
      const { success, movements: movementList } = await movementService.getRecentMovements(20);
      if (success) {
        setMovements(movementList);
      }
    } catch (error) {
      console.error('Erro ao atualizar movimentações:', error);
    }
  };

  // Marcar notificação como lida
  const markNotificationAsRead = (notificationId) => {
    setNotifications(prev =>
      prev.map(notification =>
        notification.id === notificationId
          ? { ...notification, read: true }
          : notification
      )
    );
  };

  // Marcar todas as notificações como lidas
  const markAllNotificationsAsRead = () => {
    setNotifications(prev =>
      prev.map(notification => ({ ...notification, read: true }))
    );
  };

  // Limpar notificações
  const clearNotifications = () => {
    setNotifications([]);
  };

  // Obter contagem de notificações não lidas
  const getUnreadNotificationsCount = () => {
    return notifications.filter(n => !n.read).length;
  };

  // Verificar permissões
  const hasPermission = (action) => {
    if (!user) return false;
    
    const permissions = {
      admin: ['create', 'read', 'update', 'delete', 'manage_users', 'view_reports'],
      manager: ['create', 'read', 'update', 'delete', 'view_reports'],
      stock_controller: ['create', 'read', 'update']
    };

    return permissions[user.role]?.includes(action) || false;
  };

  const value = {
    // Estado
    user,
    loading,
    products,
    movements,
    notifications,

    // Autenticação
    login,
    logout,

    // Produtos
    addProduct,
    updateProduct,
    deleteProduct,
    refreshProducts,

    // Movimentações
    addMovement,
    refreshMovements,

    // Notificações
    markNotificationAsRead,
    markAllNotificationsAsRead,
    clearNotifications,
    getUnreadNotificationsCount,

    // IA
    getAIRecommendations,

    // Utilitários
    loadAppData,
    hasPermission,

    // Serviços (para uso direto nas telas)
    productService,
    movementService,
    authService,
    logService
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};