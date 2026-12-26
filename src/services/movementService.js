import { supabase, DB_TABLES, MOVEMENT_TYPES } from '../config/supabase';
import { logService } from './logService';
import { authService } from './authService';
import { productService } from './productService';

class MovementService {
  // Criar movimentação
  async createMovement(movementData) {
    try {
      const currentUser = authService.getCurrentUser();
      if (!currentUser) {
        throw new Error('Usuário não autenticado');
      }

  const { product_id, type } = movementData;
  // normalizar e converter para números para evitar concatenação de strings
  const quantity = Number(movementData.quantity ?? 0);
  const unit_cost = movementData.unit_cost !== undefined && movementData.unit_cost !== null ? Number(movementData.unit_cost) : null;
  const { notes, supplier, invoice_number } = movementData;

      // Obter produto atual
      const { success: productSuccess, product } = await productService.getProductById(product_id);
      if (!productSuccess) {
        throw new Error('Produto não encontrado');
      }

      const previousStock = product.current_stock;
      let newStock = previousStock;

      // Calcular novo estoque baseado no tipo de movimentação
      switch (type) {
        case MOVEMENT_TYPES.ENTRADA:
          newStock = previousStock + quantity;
          break;
        case MOVEMENT_TYPES.SAIDA:
          newStock = previousStock - quantity;
          if (newStock < 0) {
            throw new Error('Estoque insuficiente para esta saída');
          }
          break;
        case MOVEMENT_TYPES.AJUSTE:
          newStock = quantity; // Quantidade é o novo valor do estoque
          break;
        case MOVEMENT_TYPES.TRANSFERENCIA:
          // Lógica de transferência pode ser mais complexa
          newStock = previousStock - quantity;
          if (newStock < 0) {
            throw new Error('Estoque insuficiente para transferência');
          }
          break;
        case MOVEMENT_TYPES.PERDA:
          newStock = previousStock - quantity;
          if (newStock < 0) {
            throw new Error('Estoque insuficiente para registrar perda');
          }
          break;
        default:
          throw new Error('Tipo de movimentação inválido');
      }

  const totalCost = unit_cost !== null ? (unit_cost * Math.abs(quantity)) : null;

      // Iniciar transação de inserção de movimentação
      const { data: movement, error: movementError } = await supabase
        .from(DB_TABLES.MOVEMENTS)
        .insert([{
          product_id,
          type,
          quantity: type === MOVEMENT_TYPES.AJUSTE ? (newStock - previousStock) : quantity,
          previous_stock: previousStock,
          new_stock: newStock,
          unit_cost,
          total_cost: totalCost,
          notes,
          supplier,
          invoice_number,
          created_by: currentUser.id
        }])
        .select()
        .single();

      if (movementError) throw movementError;

      // Atualizar estoque do produto: tentar colunas em inglês e português como fallback
      let updateError = null;
      try {
        const { error } = await supabase
          .from(DB_TABLES.PRODUCTS)
          .update({ current_stock: newStock })
          .eq('id', product_id);
        updateError = error;
      } catch (e) {
        updateError = e;
      }

      if (updateError) {
        // tentar coluna em pt-br
        const { error: updateError2 } = await supabase
          .from(DB_TABLES.PRODUCTS)
          .update({ estoque_atual: newStock })
          .eq('id', product_id);

        if (updateError2) throw updateError2;
      }

      // Log da movimentação
      await logService.log(
        'MOVEMENT_CREATE',
        'movements',
        movement.id,
        `Movimentação ${type}: ${product.name} - Quantidade: ${quantity}`,
        currentUser.id
      );

      return { success: true, movement };
    } catch (error) {
      console.error('Erro ao criar movimentação:', error);
      return { success: false, error: error.message };
    }
  }

  // Listar movimentações
  async getMovements(filters = {}) {
    try {
      let query = supabase
        .from(DB_TABLES.MOVEMENTS)
        .select('*')
        .order('created_at', { ascending: false });

      // Aplicar filtros
      if (filters.product_id) query = query.eq('product_id', filters.product_id);
      if (filters.type) query = query.eq('type', filters.type);
      if (filters.start_date) query = query.gte('created_at', filters.start_date);
      if (filters.end_date) query = query.lte('created_at', filters.end_date);
      if (filters.limit) query = query.limit(filters.limit);

      const { data, error } = await query;
      if (error) throw error;

      // Não confiar em aliases de relacionamento (variam por schema). Se precisar de dados do produto, buscar via productService por product_id
      const movements = (data || []).map(m => ({
        ...m
      }));

      return { success: true, movements };
    } catch (error) {
      console.error('Erro ao buscar movimentações:', error);
      return { success: false, error: error.message };
    }
  }

  // Obter estatísticas de movimentações
  async getMovementStats(startDate = null, endDate = null) {
    try {
      let query = supabase
        .from(DB_TABLES.MOVEMENTS)
        .select('type, quantity, total_cost');

      if (startDate) {
        query = query.gte('created_at', startDate);
      }

      if (endDate) {
        query = query.lte('created_at', endDate);
      }

      const { data, error } = await query;

      if (error) throw error;

      const stats = {
        totalMovements: data.length,
        entradas: data.filter(m => m.type === MOVEMENT_TYPES.ENTRADA).length,
        saidas: data.filter(m => m.type === MOVEMENT_TYPES.SAIDA).length,
        ajustes: data.filter(m => m.type === MOVEMENT_TYPES.AJUSTE).length,
        perdas: data.filter(m => m.type === MOVEMENT_TYPES.PERDA).length,
        totalCost: data.reduce((sum, m) => sum + (m.total_cost || 0), 0)
      };

      return { success: true, stats };
    } catch (error) {
      console.error('Erro ao obter estatísticas de movimentações:', error);
      return { success: false, error: error.message };
    }
  }

  // Obter movimentações recentes
  async getRecentMovements(limit = 10) {
    try {
      const { data, error } = await supabase
        .from(DB_TABLES.MOVEMENTS)
        .select('*')
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) throw error;

      return { success: true, movements: data };
    } catch (error) {
      console.error('Erro ao buscar movimentações recentes:', error);
      return { success: false, error: error.message };
    }
  }

  // Cancelar movimentação (apenas para admins e em casos específicos)
  async cancelMovement(id, reason) {
    try {
      const currentUser = authService.getCurrentUser();
      if (!authService.isManagerOrAdmin()) {
        throw new Error('Acesso negado');
      }

      // Obter movimentação
      const { success, movement } = await this.getMovementById(id);
      if (!success) {
        throw new Error('Movimentação não encontrada');
      }

      // Reverter estoque
      const { success: productSuccess, product } = await productService.getProductById(movement.product_id);
      if (!productSuccess) {
        throw new Error('Produto não encontrado');
      }

      const revertedStock = movement.previous_stock;

      // Atualizar produto
      // Atualizar produto ao cancelar: tentar current_stock e depois estoque_atual
      try {
        const { error } = await supabase
          .from(DB_TABLES.PRODUCTS)
          .update({ current_stock: revertedStock })
          .eq('id', movement.product_id);
        if (error) {
          const { error: error2 } = await supabase
            .from(DB_TABLES.PRODUCTS)
            .update({ estoque_atual: revertedStock })
            .eq('id', movement.product_id);
          if (error2) throw error2;
        }
      } catch (e) {
        console.error('Erro ao reverter estoque do produto durante cancelamento:', e);
        throw e;
      }

      // Marcar movimentação como cancelada (ou deletar se permitido)
      await supabase
        .from(DB_TABLES.MOVEMENTS)
        .update({ 
          notes: `${movement.notes || ''}\n\nCANCELADA: ${reason}` 
        })
        .eq('id', id);

      await logService.log(
        'MOVEMENT_CANCEL',
        'movements',
        id,
        `Movimentação cancelada: ${reason}`,
        currentUser.id
      );

      return { success: true };
    } catch (error) {
      console.error('Erro ao cancelar movimentação:', error);
      return { success: false, error: error.message };
    }
  }
}

export const movementService = new MovementService();