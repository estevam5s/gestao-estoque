import { supabase } from '../config/supabase';

export const diagnosticService = {
  // Testar conexão básica com Supabase
  async testConnection() {
    try {
      console.log('🔍 Testando conexão com Supabase...');
      const { data, error } = await supabase
        .from('admin_users')
        .select('count(*)', { count: 'exact', head: true });
      
      if (error) {
        console.error('❌ Erro na conexão:', error);
        return { success: false, error: error.message };
      }
      
      console.log('✅ Conexão bem-sucedida!');
      return { success: true, message: 'Conexão estabelecida' };
    } catch (error) {
      console.error('❌ Erro geral:', error);
      return { success: false, error: error.message };
    }
  },

  // Verificar se as tabelas principais existem
  async checkTables() {
    console.log('🔍 Verificando estrutura das tabelas...');
    const results = {};
    
    const tables = [
      'admin_users',
      'categorias', 
      'produtos',
      'menu_items',
      'planejamento_semanal',
      'menu_diario'
    ];
    
    for (const table of tables) {
      try {
        const { data, error } = await supabase
          .from(table)
          .select('*', { count: 'exact', head: true });
        
        if (error) {
          console.log(`❌ Tabela '${table}' não encontrada ou erro:`, error.message);
          results[table] = { exists: false, error: error.message };
        } else {
          console.log(`✅ Tabela '${table}' existe`);
          results[table] = { exists: true };
        }
      } catch (error) {
        console.log(`❌ Erro ao verificar tabela '${table}':`, error);
        results[table] = { exists: false, error: error.message };
      }
    }
    
    return results;
  },

  // Verificar dados existentes nas tabelas principais
  async checkData() {
    console.log('🔍 Verificando dados nas tabelas...');
    const results = {};
    
    try {
      // Verificar admin_users
      const { data: users, error: usersError } = await supabase
        .from('admin_users')
        .select('id, email, nome')
        .limit(5);
      
      results.admin_users = {
        count: users?.length || 0,
        data: users,
        error: usersError?.message
      };
      console.log(`📊 admin_users: ${users?.length || 0} registros`);

      // Verificar categorias
      const { data: categories, error: categoriesError } = await supabase
        .from('categorias')
        .select('id, nome, icone')
        .limit(10);
      
      results.categorias = {
        count: categories?.length || 0,
        data: categories,
        error: categoriesError?.message
      };
      console.log(`📊 categorias: ${categories?.length || 0} registros`);

      // Verificar produtos
      const { data: products, error: productsError } = await supabase
        .from('produtos')
        .select('id, nome, preco, custo')
        .limit(10);
      
      results.produtos = {
        count: products?.length || 0,
        data: products,
        error: productsError?.message
      };
      console.log(`📊 produtos: ${products?.length || 0} registros`);

      // Verificar menu_items se existir
      try {
        const { data: menuItems, error: menuError } = await supabase
          .from('menu_items')
          .select('id, nome, preco_venda')
          .limit(10);
        
        results.menu_items = {
          count: menuItems?.length || 0,
          data: menuItems,
          error: menuError?.message
        };
        console.log(`📊 menu_items: ${menuItems?.length || 0} registros`);
      } catch (error) {
        results.menu_items = { count: 0, error: 'Tabela não existe' };
      }

    } catch (error) {
      console.error('❌ Erro geral ao verificar dados:', error);
      results.error = error.message;
    }
    
    return results;
  },

  // Testar inserção de dados
  async testInsert() {
    console.log('🔍 Testando inserção de dados...');
    
    try {
      // Primeiro verificar se já existe uma categoria de teste
      const { data: existingCategory } = await supabase
        .from('categorias')
        .select('id')
        .eq('nome', 'Teste API')
        .single();
      
      if (existingCategory) {
        console.log('✅ Categoria de teste já existe');
        return { success: true, message: 'Dados de teste já existem' };
      }
      
      // Tentar inserir uma categoria de teste
      const { data, error } = await supabase
        .from('categorias')
        .insert([{
          nome: 'Teste API',
          icone: '🧪',
          ativo: true
        }])
        .select();
      
      if (error) {
        console.error('❌ Erro ao inserir categoria de teste:', error);
        return { success: false, error: error.message };
      }
      
      console.log('✅ Inserção bem-sucedida:', data);
      
      // Limpar o dado de teste
      await supabase
        .from('categorias')
        .delete()
        .eq('nome', 'Teste API');
      
      return { success: true, message: 'Inserção testada com sucesso' };
      
    } catch (error) {
      console.error('❌ Erro no teste de inserção:', error);
      return { success: false, error: error.message };
    }
  },

  // Executar diagnóstico completo
  async runFullDiagnostic() {
    console.log('🚀 Iniciando diagnóstico completo...');
    
    const results = {
      timestamp: new Date().toISOString(),
      connection: null,
      tables: null,
      data: null,
      insertTest: null
    };
    
    // Teste de conexão
    results.connection = await this.testConnection();
    
    if (!results.connection.success) {
      console.log('❌ Falha na conexão. Interrompendo diagnóstico.');
      return results;
    }
    
    // Verificar tabelas
    results.tables = await this.checkTables();
    
    // Verificar dados
    results.data = await this.checkData();
    
    // Testar inserção
    results.insertTest = await this.testInsert();
    
    console.log('📋 Diagnóstico completo:', results);
    
    return results;
  }
};