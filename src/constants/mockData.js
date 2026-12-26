export const MOCK_USERS = [
  { id: '1', username: 'admin', password: 'admin123', name: 'Administrador', role: 'admin' },
  { id: '2', username: 'gerente', password: 'gerente123', name: 'Gerente do Restaurante', role: 'manager' },
  { id: '3', username: 'estoque', password: 'estoque123', name: 'Controle de Estoque', role: 'inventory' },
];

export const MOCK_INVENTORY = [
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

export const MOCK_INVENTORY_HISTORY = [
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

export const GEMINI_API_KEY = 'REMOVIDO_USE_O_ENV';
