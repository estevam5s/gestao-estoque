import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://cxusoclwtixtjwghjlcj.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImN4dXNvY2x3dGl4dGp3Z2hqbGNqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTcxMTEyNTksImV4cCI6MjA3MjY4NzI1OX0.0c88i3CxPOkRK9zo0E4_ri8h01F3ULebK8nKgRSwcfc';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false
  }
});

// Configurações do banco
export const DB_TABLES = {
  USERS: 'admin_users',
  PRODUCTS: 'produtos',
  MOVEMENTS: 'movements',
  REPORTS: 'reports',
  LOGS: 'logs'
};

// Categorias de produtos
export const PRODUCT_CATEGORIES = {
  ALMOCO_JANTA: 'almoco_janta',
  BEBIDA: 'bebida',
  PETISCOS: 'petiscos',
  ITENS_COZINHA: 'itens_cozinha',
  PRODUTOS_LIMPEZA: 'produtos_limpeza',
  PRODUTOS_CAIXA_BALCAO: 'produtos_caixa_balcao'
};

export const CATEGORY_LABELS = {
  [PRODUCT_CATEGORIES.ALMOCO_JANTA]: 'Almoço/Janta',
  [PRODUCT_CATEGORIES.BEBIDA]: 'Bebidas',
  [PRODUCT_CATEGORIES.PETISCOS]: 'Petiscos',
  [PRODUCT_CATEGORIES.ITENS_COZINHA]: 'Itens da Cozinha',
  [PRODUCT_CATEGORIES.PRODUTOS_LIMPEZA]: 'Produtos de Limpeza',
  [PRODUCT_CATEGORIES.PRODUTOS_CAIXA_BALCAO]: 'Produtos do Caixa/Balcão'
};

// Tipos de movimentação
export const MOVEMENT_TYPES = {
  ENTRADA: 'entrada',
  SAIDA: 'saida',
  AJUSTE: 'ajuste',
  TRANSFERENCIA: 'transferencia',
  PERDA: 'perda'
};

export const MOVEMENT_LABELS = {
  [MOVEMENT_TYPES.ENTRADA]: 'Entrada',
  [MOVEMENT_TYPES.SAIDA]: 'Saída',
  [MOVEMENT_TYPES.AJUSTE]: 'Ajuste',
  [MOVEMENT_TYPES.TRANSFERENCIA]: 'Transferência',
  [MOVEMENT_TYPES.PERDA]: 'Perda'
};

// Roles de usuário
export const USER_ROLES = {
  ADMIN: 'admin',
  MANAGER: 'manager',
  STOCK_CONTROLLER: 'stock_controller'
};

export const ROLE_LABELS = {
  [USER_ROLES.ADMIN]: 'Administrador',
  [USER_ROLES.MANAGER]: 'Gerente',
  [USER_ROLES.STOCK_CONTROLLER]: 'Controle de Estoque'
};