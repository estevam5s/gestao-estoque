import { supabase, DB_TABLES } from '../config/supabase';

class LogService {
  // Criar log
  async log(action, entityType = null, entityId = null, description = '', userId = null, metadata = {}) {
    try {
      const logData = {
        action,
        entity_type: entityType,
        entity_id: entityId,
        description,
        user_id: userId,
        metadata: metadata ? JSON.stringify(metadata) : null
      };

      const { error } = await supabase
        .from(DB_TABLES.LOGS)
        .insert([logData]);

      if (error) {
        console.error('Erro ao criar log:', error);
        // Se a falha for violação de FK no user_id (usuário referenciado não existe), tentar inserir sem user_id para não bloquear a operação principal
        try {
          if (error.code === '23503' && logData.user_id) {
            console.warn('FK user_id ausente — re-inserindo log sem user_id');
            const safe = { ...logData, user_id: null };
            const { error: err2 } = await supabase
              .from(DB_TABLES.LOGS)
              .insert([safe]);
            if (!err2) return { success: true, warning: 'log_saved_without_user' };
          }
        } catch (e) {
          console.error('Erro ao tentar fallback de log:', e);
        }

        return { success: false, error: error.message };
      }

      return { success: true };
    } catch (error) {
      console.error('Erro no serviço de log:', error);
      return { success: false, error: error.message };
    }
  }

  // Obter logs
  async getLogs(filters = {}) {
    try {
      let query = supabase
        .from(DB_TABLES.LOGS)
        .select('*')
        .order('created_at', { ascending: false });

      // Aplicar filtros
      if (filters.action) {
        query = query.eq('action', filters.action);
      }

      if (filters.user_id) {
        query = query.eq('user_id', filters.user_id);
      }

      if (filters.entity_type) {
        query = query.eq('entity_type', filters.entity_type);
      }

      if (filters.start_date) {
        query = query.gte('created_at', filters.start_date);
      }

      if (filters.end_date) {
        query = query.lte('created_at', filters.end_date);
      }

      if (filters.limit) {
        query = query.limit(filters.limit);
      }

      const { data, error } = await query;

      if (error) throw error;

      return { success: true, logs: data };
    } catch (error) {
      console.error('Erro ao buscar logs:', error);
      return { success: false, error: error.message };
    }
  }

  // Obter logs recentes
  async getRecentLogs(limit = 20) {
    try {
      const { data, error } = await supabase
        .from(DB_TABLES.LOGS)
        .select('*')
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) throw error;

      return { success: true, logs: data };
    } catch (error) {
      console.error('Erro ao buscar logs recentes:', error);
      return { success: false, error: error.message };
    }
  }
}

export const logService = new LogService();