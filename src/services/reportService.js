import { supabase, DB_TABLES } from '../config/supabase';
import { logService } from './logService';
import { authService } from './authService';
import { productService } from './productService';
import { movementService } from './movementService';

class ReportService {
  // Criar relatório
  async createReport(reportData) {
    try {
      const currentUser = authService.getCurrentUser();
      if (!currentUser) {
        throw new Error('Usuário não autenticado');
      }

      const { data, error } = await supabase
        .from(DB_TABLES.REPORTS)
        .insert([{
          ...reportData,
          generated_by: currentUser.id
        }])
        .select()
        .single();

      if (error) throw error;

      await logService.log('REPORT_CREATE', 'reports', data.id, `Relatório criado: ${data.title}`, currentUser.id);

      return { success: true, report: data };
    } catch (error) {
      console.error('Erro ao criar relatório:', error);
      return { success: false, error: error.message };
    }
  }

  // Gerar relatório de estoque
  async generateStockReport(filters = {}) {
    try {
      const { success, products } = await productService.getProducts(filters);
      if (!success) throw new Error('Erro ao obter produtos');

      const { success: statsSuccess, stats } = await productService.getProductStats();
      if (!statsSuccess) throw new Error('Erro ao obter estatísticas');

      const reportData = {
        title: 'Relatório de Estoque',
        type: 'estoque',
        filters,
        data: {
          products,
          stats,
          generatedAt: new Date().toISOString(),
          summary: {
            totalProducts: stats.totalProducts,
            lowStockProducts: stats.lowStockCount,
            totalValue: stats.totalStockValue,
            categories: stats.categoryCounts
          }
        }
      };

      const result = await this.createReport(reportData);
      return result;
    } catch (error) {
      console.error('Erro ao gerar relatório de estoque:', error);
      return { success: false, error: error.message };
    }
  }

  // Gerar relatório de movimentações
  async generateMovementReport(startDate, endDate, filters = {}) {
    try {
      const movementFilters = {
        ...filters,
        start_date: startDate,
        end_date: endDate
      };

      const { success, movements } = await movementService.getMovements(movementFilters);
      if (!success) throw new Error('Erro ao obter movimentações');

      const { success: statsSuccess, stats } = await movementService.getMovementStats(startDate, endDate);
      if (!statsSuccess) throw new Error('Erro ao obter estatísticas');

      const reportData = {
        title: `Relatório de Movimentações - ${new Date(startDate).toLocaleDateString()} a ${new Date(endDate).toLocaleDateString()}`,
        type: 'movimentacao',
        filters: movementFilters,
        data: {
          movements,
          stats,
          period: { startDate, endDate },
          generatedAt: new Date().toISOString(),
          summary: {
            totalMovements: stats.totalMovements,
            entries: stats.entradas,
            exits: stats.saidas,
            adjustments: stats.ajustes,
            losses: stats.perdas,
            totalCost: stats.totalCost
          }
        }
      };

      const result = await this.createReport(reportData);
      return result;
    } catch (error) {
      console.error('Erro ao gerar relatório de movimentações:', error);
      return { success: false, error: error.message };
    }
  }

  // Gerar relatório de vendas (baseado em saídas)
  async generateSalesReport(startDate, endDate) {
    try {
      const { success, movements } = await movementService.getMovements({
        type: 'saida',
        start_date: startDate,
        end_date: endDate
      });

      if (!success) throw new Error('Erro ao obter vendas');

      const salesData = movements.map(movement => ({
        product: movement.product,
        quantity: movement.quantity,
        unitCost: movement.unit_cost,
        totalCost: movement.total_cost,
        date: movement.created_at
      }));

      const totalSales = salesData.reduce((sum, sale) => sum + (sale.totalCost || 0), 0);
      const totalQuantity = salesData.reduce((sum, sale) => sum + sale.quantity, 0);

      const reportData = {
        title: `Relatório de Vendas - ${new Date(startDate).toLocaleDateString()} a ${new Date(endDate).toLocaleDateString()}`,
        type: 'vendas',
        filters: { startDate, endDate },
        data: {
          sales: salesData,
          period: { startDate, endDate },
          generatedAt: new Date().toISOString(),
          summary: {
            totalSales,
            totalQuantity,
            salesCount: salesData.length,
            averageTicket: salesData.length > 0 ? totalSales / salesData.length : 0
          }
        }
      };

      const result = await this.createReport(reportData);
      return result;
    } catch (error) {
      console.error('Erro ao gerar relatório de vendas:', error);
      return { success: false, error: error.message };
    }
  }

  // Gerar relatório de custos
  async generateCostReport(startDate, endDate) {
    try {
      const { success, movements } = await movementService.getMovements({
        type: 'entrada',
        start_date: startDate,
        end_date: endDate
      });

      if (!success) throw new Error('Erro ao obter entradas');

      const costData = movements.map(movement => ({
        product: movement.product,
        quantity: movement.quantity,
        unitCost: movement.unit_cost,
        totalCost: movement.total_cost,
        supplier: movement.supplier,
        date: movement.created_at
      }));

      const totalCosts = costData.reduce((sum, cost) => sum + (cost.totalCost || 0), 0);

      const reportData = {
        title: `Relatório de Custos - ${new Date(startDate).toLocaleDateString()} a ${new Date(endDate).toLocaleDateString()}`,
        type: 'custos',
        filters: { startDate, endDate },
        data: {
          costs: costData,
          period: { startDate, endDate },
          generatedAt: new Date().toISOString(),
          summary: {
            totalCosts,
            purchaseCount: costData.length,
            suppliers: [...new Set(costData.map(c => c.supplier).filter(Boolean))]
          }
        }
      };

      const result = await this.createReport(reportData);
      return result;
    } catch (error) {
      console.error('Erro ao gerar relatório de custos:', error);
      return { success: false, error: error.message };
    }
  }

  // Listar relatórios
  async getReports(filters = {}) {
    try {
      let query = supabase
        .from(DB_TABLES.REPORTS)
        .select(`
          *,
          generated_by_user:users!reports_generated_by_fkey(name, username)
        `)
        .order('created_at', { ascending: false });

      if (filters.type) {
        query = query.eq('type', filters.type);
      }

      if (filters.limit) {
        query = query.limit(filters.limit);
      }

      const { data, error } = await query;

      if (error) throw error;

      return { success: true, reports: data };
    } catch (error) {
      console.error('Erro ao buscar relatórios:', error);
      return { success: false, error: error.message };
    }
  }

  // Obter relatório por ID
  async getReportById(id) {
    try {
      const { data, error } = await supabase
        .from(DB_TABLES.REPORTS)
        .select(`
          *,
          generated_by_user:users!reports_generated_by_fkey(name, username)
        `)
        .eq('id', id)
        .single();

      if (error) throw error;

      return { success: true, report: data };
    } catch (error) {
      console.error('Erro ao buscar relatório:', error);
      return { success: false, error: error.message };
    }
  }

  // Deletar relatório
  async deleteReport(id) {
    try {
      const currentUser = authService.getCurrentUser();
      if (!authService.isManagerOrAdmin()) {
        throw new Error('Acesso negado');
      }

      const { error } = await supabase
        .from(DB_TABLES.REPORTS)
        .delete()
        .eq('id', id);

      if (error) throw error;

      await logService.log('REPORT_DELETE', 'reports', id, 'Relatório deletado', currentUser.id);

      return { success: true };
    } catch (error) {
      console.error('Erro ao deletar relatório:', error);
      return { success: false, error: error.message };
    }
  }
}

export const reportService = new ReportService();