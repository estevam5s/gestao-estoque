import { supabase } from '../config/supabase';

export const menuPlanningService = {
  // Buscar itens do cardápio com dados reais do banco
  async getMenuItems() {
    try {
      console.log('🔍 Buscando itens do cardápio...');
      
      const { data, error } = await supabase
        .from('menu_items')
        .select(`
          id,
          nome,
          descricao,
          preco_venda,
          custo_ingredientes,
          tempo_preparo,
          dificuldade,
          score_popularidade,
          porcoes,
          calorias,
          proteina_g,
          carboidratos_g,
          gordura_g,
          tags,
          disponivel,
          destaque,
          categorias (
            id,
            nome,
            icone
          )
        `)
        .eq('ativo', true)
        .order('score_popularidade', { ascending: false });

      if (error) {
        console.error('❌ Erro na consulta de itens do cardápio:', error);
        
        // Se a tabela não existe, retornar dados de exemplo
        if (error.code === 'PGRST116' || error.message?.includes('relation "menu_items" does not exist')) {
          console.log('📝 Tabela menu_items não encontrada, retornando dados de exemplo');
          return [
            {
              id: 'exemplo-1',
              name: 'Exemplo - Prato Principal',
              description: 'Este é um item de exemplo do cardápio',
              category: 'Principais',
              categoryIcon: '🍽️',
              estimatedCost: 15.00,
              sellingPrice: 25.00,
              profitMargin: '66.7',
              preparationTime: 30,
              servings: 2,
              difficulty: 'medium',
              popularity: 85,
              available: true,
              featured: true,
              tags: ['exemplo', 'demo'],
              nutritionalInfo: {
                calories: 450,
                protein: 25,
                carbs: 40,
                fat: 15
              }
            }
          ];
        }
        throw error;
      }

      if (!data || data.length === 0) {
        console.log('📝 Nenhum item do cardápio encontrado');
        return [];
      }

      console.log(`✅ ${data.length} itens do cardápio encontrados`);

      // Transformar dados para o formato esperado pela interface
      return data.map(item => {
        const estimatedCost = parseFloat(item.custo_ingredientes || 0);
        const sellingPrice = parseFloat(item.preco_venda || 0);
        const profitMargin = estimatedCost > 0 ? ((sellingPrice - estimatedCost) / estimatedCost * 100) : 0;
        
        return {
          id: item.id,
          name: item.nome || 'Item sem nome',
          description: item.descricao || '',
          category: item.categorias?.nome || 'Outros',
          categoryIcon: item.categorias?.icone || '🍽️',
          estimatedCost,
          sellingPrice,
          profitMargin: profitMargin.toFixed(1),
          preparationTime: item.tempo_preparo || 0,
          servings: item.porcoes || 1,
          difficulty: item.dificuldade || 'easy',
          popularity: item.score_popularidade || 0,
          available: item.disponivel !== undefined ? item.disponivel : true,
          featured: item.destaque || false,
          tags: Array.isArray(item.tags) ? item.tags : [],
          nutritionalInfo: {
            calories: item.calorias,
            protein: item.proteina_g,
            carbs: item.carboidratos_g,
            fat: item.gordura_g
          }
        };
      });
    } catch (error) {
      console.error('❌ Erro geral ao buscar itens do cardápio:', error);
      console.error('❌ Detalhes do erro:', error.message, error.code);
      return [];
    }
  },

  // Buscar itens do planejamento diário
  async getDailyMenuItems() {
    try {
      const { data, error } = await supabase
        .from('menu_diario')
        .select(`
          id,
          data_planejada,
          periodo_refeicao,
          quantidade_estimada,
          receita_estimada,
          quantidade_real,
          receita_real,
          status,
          observacoes,
          menu_items ( id, nome, descricao, preco_venda, tempo_preparo, score_popularidade, categorias ( id, nome, icone ) )
        `)
        .order('data_planejada', { ascending: true });

      if (error) throw error;

      return data.map(item => ({
        id: item.id,
        date: item.data_planejada,
        mealPeriod: item.periodo_refeicao,
        estimatedQuantity: item.quantidade_estimada,
        estimatedRevenue: parseFloat(item.receita_estimada || 0),
        actualQuantity: item.quantidade_real,
        actualRevenue: parseFloat(item.receita_real || 0),
        status: item.status,
        notes: item.observacoes,
        menuItem: {
          id: item.menu_items?.id,
          name: item.menu_items?.nome,
          description: item.menu_items?.descricao,
          price: parseFloat(item.menu_items?.preco_venda || 0),
          preparationTime: item.menu_items?.tempo_preparo,
          popularity: item.menu_items?.score_popularidade,
          category: item.menu_items?.categorias?.nome || 'Outros',
          categoryIcon: item.menu_items?.categorias?.icone || '🍽️'
        }
      }));
    } catch (error) {
      console.error('Erro ao buscar itens do planejamento diário:', error);
      return [];
    }
  },

  // Buscar análise de lucratividade
  async getProfitabilityAnalysis() {
    try {
      const { data, error } = await supabase
        .from('view_lucratividade_menu')
        .select('*')
        .order('lucro_total', { ascending: false })
        .limit(10);

      if (error) throw error;

      return data.map(item => ({
        id: item.id,
        name: item.nome,
        category: item.categoria_nome,
        costPrice: parseFloat(item.custo_ingredientes || 0),
        sellingPrice: parseFloat(item.preco_venda),
        profitMargin: parseFloat(item.margem_lucro || 0),
        popularity: item.score_popularidade,
        totalSold: item.total_vendido || 0,
        totalRevenue: parseFloat(item.receita_total || 0),
        totalProfit: parseFloat(item.lucro_total || 0),
        dailyAverage: parseFloat(item.media_vendas_diarias || 0),
        rating: parseFloat(item.avaliacao_media || 0),
        reviews: item.total_avaliacoes || 0
      }));
    } catch (error) {
      console.error('Erro ao buscar análise de lucratividade:', error);
      return [];
    }
  },

  // Buscar demanda de ingredientes
  async getIngredientsDemand() {
    try {
      const { data, error } = await supabase
        .from('view_demanda_ingredientes')
        .select('*')
        .order('status_estoque', { ascending: false });

      if (error) throw error;

      return data.map(item => ({
        id: item.produto_id,
        name: item.produto_nome,
        category: item.categoria_nome,
        totalNeeded: parseFloat(item.total_necessario || 0),
        status: item.status_estoque
      }));
    } catch (error) {
      console.error('Erro ao buscar demanda de ingredientes:', error);
      return [];
    }
  },

  // Buscar planejamento semanal atual
  async getWeeklyPlanning() {
    try {
      console.log('🔍 Buscando planejamento semanal...');
      
      // Buscar o planejamento semanal mais recente ou ativo
      const { data, error } = await supabase
        .from('planejamento_semanal')
        .select(`
          id,
          data_inicio,
          data_fim,
          receita_estimada,
          receita_real,
          itens_unicos,
          status,
          observacoes,
          created_at
        `)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error) throw error;

      if (!data) {
        console.log('📝 Nenhum planejamento semanal encontrado');
        return null;
      }

      console.log('✅ Planejamento semanal encontrado:', data.id);
      
      return {
        id: data.id,
        data_inicio: data.data_inicio,
        data_fim: data.data_fim,
        receita_estimada: parseFloat(data.receita_estimada || 0),
        receita_real: parseFloat(data.receita_real || 0),
        itens_unicos: data.itens_unicos || 0,
        status: data.status || 'rascunho',
        observacoes: data.observacoes,
        created_at: data.created_at
      };
    } catch (error) {
      console.error('❌ Erro ao buscar planejamento semanal:', error);
      return null;
    }
  },

  // Criar novo planejamento semanal
  async createWeeklyPlanning(startDate, endDate, notes = '') {
    try {
      const { data, error } = await supabase
        .from('planejamento_semanal')
        .insert([{
          data_inicio: startDate,
          data_fim: endDate,
          observacoes: notes,
          status: 'rascunho'
        }])
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Erro ao criar planejamento semanal:', error);
      throw error;
    }
  },

  // Adicionar item ao planejamento diário
  async addDailyMenuItem(weeklyPlanningId, menuItemId, date, mealPeriod, quantity, notes = '') {
    try {
      const { data, error } = await supabase
        .from('menu_diario')
        .insert([{
          planejamento_semanal_id: weeklyPlanningId,
          menu_item_id: menuItemId,
          data_planejada: date,
          periodo_refeicao: mealPeriod,
          quantidade_estimada: quantity,
          observacoes: notes
        }])
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Erro ao adicionar item ao planejamento:', error);
      throw error;
    }
  },

  // Atualizar item do planejamento diário
  async updateDailyMenuItem(itemId, updates) {
    try {
      const { data, error } = await supabase
        .from('menu_diario')
        .update(updates)
        .eq('id', itemId)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Erro ao atualizar item do planejamento:', error);
      throw error;
    }
  },

  // Remover item do planejamento
  async removeDailyMenuItem(itemId) {
    try {
      const { error } = await supabase
        .from('menu_diario')
        .delete()
        .eq('id', itemId);

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Erro ao remover item do planejamento:', error);
      throw error;
    }
  },

  // Buscar categorias disponíveis
  async getCategories() {
    try {
      const { data, error } = await supabase
        .from('categorias')
        .select('*')
        .eq('ativo', true)
        .order('nome');

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Erro ao buscar categorias:', error);
      return [];
    }
  },

  // Criar novo item do cardápio (catalog)
  async createMenuItem(payload) {
    try {
      const insert = {
        nome: payload.name,
        descricao: payload.description || null,
        preco_venda: payload.sellingPrice ?? payload.preco_venda ?? 0,
        custo_ingredientes: payload.estimatedCost ?? payload.custo_ingredientes ?? 0,
        tempo_preparo: payload.preparationTime ?? payload.tempo_preparo ?? null,
        dificuldade: payload.difficulty || payload.dificuldade || null,
        score_popularidade: payload.popularity ?? payload.score_popularidade ?? 0,
        porcoes: payload.servings ?? payload.porcoes ?? 1,
        calorias: payload.nutritionalInfo?.calories ?? payload.calorias ?? null,
        proteina_g: payload.nutritionalInfo?.protein ?? payload.proteina_g ?? null,
        carboidratos_g: payload.nutritionalInfo?.carbs ?? payload.carboidratos_g ?? null,
        gordura_g: payload.nutritionalInfo?.fat ?? payload.gordura_g ?? null,
        tags: payload.tags ?? [],
        disponivel: payload.available !== undefined ? payload.available : true,
        destaque: payload.featured || false,
        categoria_id: payload.category_id ?? null,
        ativo: payload.ativo !== undefined ? payload.ativo : true
      };

      const { data, error } = await supabase
        .from('menu_items')
        .insert([insert])
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Erro ao criar item do cardápio:', error);
      throw error;
    }
  },

  // Atualizar item do cardápio
  async updateMenuItem(id, updates) {
    try {
      const patch = {};
      if (updates.name ?? updates.nome) patch.nome = updates.name ?? updates.nome;
      if (updates.description ?? updates.descricao) patch.descricao = updates.description ?? updates.descricao;
      if (updates.sellingPrice ?? updates.preco_venda) patch.preco_venda = updates.sellingPrice ?? updates.preco_venda;
      if (updates.estimatedCost ?? updates.custo_ingredientes) patch.custo_ingredientes = updates.estimatedCost ?? updates.custo_ingredientes;
      if (updates.preparationTime ?? updates.tempo_preparo) patch.tempo_preparo = updates.preparationTime ?? updates.tempo_preparo;
      if (updates.difficulty ?? updates.dificuldade) patch.dificuldade = updates.difficulty ?? updates.dificuldade;
      if (updates.servings ?? updates.porcoes) patch.porcoes = updates.servings ?? updates.porcoes;
      if (updates.nutritionalInfo) {
        patch.calorias = updates.nutritionalInfo.calories ?? updates.calorias;
        patch.proteina_g = updates.nutritionalInfo.protein ?? updates.proteina_g;
        patch.carboidratos_g = updates.nutritionalInfo.carbs ?? updates.carboidratos_g;
        patch.gordura_g = updates.nutritionalInfo.fat ?? updates.gordura_g;
      }
      if (updates.tags) patch.tags = updates.tags;
      if (updates.available !== undefined) patch.disponivel = updates.available;
      if (updates.featured !== undefined) patch.destaque = updates.featured;
      if (updates.category_id) patch.categoria_id = updates.category_id;

      const { data, error } = await supabase
        .from('menu_items')
        .update(patch)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Erro ao atualizar item do cardápio:', error);
      throw error;
    }
  },

  // Remover item do cardápio
  async deleteMenuItem(id) {
    try {
      const { error } = await supabase
        .from('menu_items')
        .delete()
        .eq('id', id);

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Erro ao deletar item do cardápio:', error);
      throw error;
    }
  }
};