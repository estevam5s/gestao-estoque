import { supabase } from '../config/supabase';

export const writeTestService = {
  // Testar inserção em diferentes tabelas
  async testInsertOperations() {
    console.log('🧪 Iniciando testes de inserção...');
    const results = {
      timestamp: new Date().toISOString(),
      tests: {}
    };

    // Teste 1: Inserir categoria
    try {
      console.log('📝 Testando inserção em categorias...');
      const { data: categoryData, error: categoryError } = await supabase
        .from('categorias')
        .insert([{
          nome: `Teste API ${Date.now()}`,
          icone: '🧪',
          ativo: true
        }])
        .select();

      if (categoryError) {
        console.error('❌ Erro ao inserir categoria:', categoryError);
        results.tests.categoria = { success: false, error: categoryError.message };
      } else {
        console.log('✅ Categoria inserida com sucesso:', categoryData);
        results.tests.categoria = { success: true, data: categoryData[0] };
        
        // Limpar o teste
        await supabase
          .from('categorias')
          .delete()
          .eq('id', categoryData[0].id);
      }
    } catch (error) {
      console.error('❌ Erro geral na inserção de categoria:', error);
      results.tests.categoria = { success: false, error: error.message };
    }

    // Teste 2: Inserir produto
    try {
      console.log('📝 Testando inserção em produtos...');
      
      // Primeiro buscar uma categoria existente
      const { data: existingCategory } = await supabase
        .from('categorias')
        .select('id')
        .limit(1)
        .single();

      if (!existingCategory) {
        results.tests.produto = { success: false, error: 'Nenhuma categoria encontrada para teste' };
      } else {
        const { data: productData, error: productError } = await supabase
          .from('produtos')
          .insert([{
            nome: `Produto Teste API ${Date.now()}`,
            categoria_id: existingCategory.id,
            preco: 10.50,
            custo: 5.25,
            ativo: true
          }])
          .select();

        if (productError) {
          console.error('❌ Erro ao inserir produto:', productError);
          results.tests.produto = { success: false, error: productError.message };
        } else {
          console.log('✅ Produto inserido com sucesso:', productData);
          results.tests.produto = { success: true, data: productData[0] };
          
          // Limpar o teste
          await supabase
            .from('produtos')
            .delete()
            .eq('id', productData[0].id);
        }
      }
    } catch (error) {
      console.error('❌ Erro geral na inserção de produto:', error);
      results.tests.produto = { success: false, error: error.message };
    }

    // Teste 3: Inserir item de menu (se a tabela existir)
    try {
      console.log('📝 Testando inserção em menu_items...');
      
      const { data: existingCategory } = await supabase
        .from('categorias')
        .select('id')
        .limit(1)
        .single();

      const { data: existingUser } = await supabase
        .from('admin_users')
        .select('id')
        .limit(1)
        .single();

      if (!existingCategory || !existingUser) {
        results.tests.menu_item = { 
          success: false, 
          error: 'Categoria ou usuário não encontrado para teste' 
        };
      } else {
        const { data: menuData, error: menuError } = await supabase
          .from('menu_items')
          .insert([{
            nome: `Item Menu Teste ${Date.now()}`,
            descricao: 'Item de teste para API',
            categoria_id: existingCategory.id,
            preco_venda: 15.00,
            custo_ingredientes: 7.50,
            tempo_preparo: 10,
            dificuldade: 'easy',
            score_popularidade: 50,
            criado_por: existingUser.id,
            ativo: true
          }])
          .select();

        if (menuError) {
          console.error('❌ Erro ao inserir menu item:', menuError);
          results.tests.menu_item = { success: false, error: menuError.message };
        } else {
          console.log('✅ Menu item inserido com sucesso:', menuData);
          results.tests.menu_item = { success: true, data: menuData[0] };
          
          // Limpar o teste
          await supabase
            .from('menu_items')
            .delete()
            .eq('id', menuData[0].id);
        }
      }
    } catch (error) {
      console.error('❌ Erro geral na inserção de menu item:', error);
      results.tests.menu_item = { success: false, error: error.message };
    }

    console.log('📊 Resultados dos testes:', results);
    return results;
  },

  // Testar atualização
  async testUpdateOperations() {
    console.log('🧪 Testando operações de atualização...');
    const results = {
      timestamp: new Date().toISOString(),
      tests: {}
    };

    try {
      // Inserir um item para testar atualização
      const { data: testCategory, error: insertError } = await supabase
        .from('categorias')
        .insert([{
          nome: `Update Test ${Date.now()}`,
          icone: '🔧',
          ativo: true
        }])
        .select()
        .single();

      if (insertError) {
        results.tests.update = { success: false, error: `Erro na inserção: ${insertError.message}` };
        return results;
      }

      // Tentar atualizar
      const { data: updateData, error: updateError } = await supabase
        .from('categorias')
        .update({
          nome: `Updated Test ${Date.now()}`,
          icone: '✅'
        })
        .eq('id', testCategory.id)
        .select();

      if (updateError) {
        console.error('❌ Erro na atualização:', updateError);
        results.tests.update = { success: false, error: updateError.message };
      } else {
        console.log('✅ Atualização bem-sucedida:', updateData);
        results.tests.update = { success: true, data: updateData[0] };
      }

      // Limpar o teste
      await supabase
        .from('categorias')
        .delete()
        .eq('id', testCategory.id);

    } catch (error) {
      console.error('❌ Erro geral na atualização:', error);
      results.tests.update = { success: false, error: error.message };
    }

    return results;
  },

  // Testar permissões RLS
  async testRLSPermissions() {
    console.log('🔐 Testando permissões RLS...');
    const results = {
      timestamp: new Date().toISOString(),
      permissions: {}
    };

    const tables = ['categorias', 'produtos', 'admin_users', 'menu_items'];

    for (const table of tables) {
      try {
        // Testar leitura
        const { data: readData, error: readError } = await supabase
          .from(table)
          .select('*')
          .limit(1);

        if (readError) {
          results.permissions[table] = {
            read: false,
            readError: readError.message,
            write: false,
            writeError: 'Não testado devido erro na leitura'
          };
          continue;
        }

        results.permissions[table] = { read: true };

        // Testar escrita (inserção simples)
        let writeTest = { write: false, writeError: 'Não implementado para esta tabela' };

        if (table === 'categorias') {
          const { error: writeError } = await supabase
            .from(table)
            .insert([{
              nome: `RLS Test ${Date.now()}`,
              icone: '🔒',
              ativo: true
            }])
            .select();

          if (writeError) {
            writeTest = { write: false, writeError: writeError.message };
          } else {
            writeTest = { write: true };
            // Limpar teste
            await supabase
              .from(table)
              .delete()
              .eq('nome', `RLS Test ${Date.now()}`);
          }
        }

        results.permissions[table] = { ...results.permissions[table], ...writeTest };

      } catch (error) {
        results.permissions[table] = {
          read: false,
          readError: error.message,
          write: false,
          writeError: error.message
        };
      }
    }

    return results;
  },

  // Executar todos os testes
  async runAllTests() {
    console.log('🚀 Executando bateria completa de testes...');
    
    const results = {
      timestamp: new Date().toISOString(),
      insertTests: null,
      updateTests: null,
      permissionTests: null,
      summary: {}
    };

    // Testes de inserção
    results.insertTests = await this.testInsertOperations();
    
    // Testes de atualização
    results.updateTests = await this.testUpdateOperations();
    
    // Testes de permissões
    results.permissionTests = await this.testRLSPermissions();

    // Sumário
    const insertSuccesses = Object.values(results.insertTests.tests)
      .filter(test => test.success).length;
    
    const updateSuccesses = Object.values(results.updateTests.tests)
      .filter(test => test.success).length;
    
    const readPermissions = Object.values(results.permissionTests.permissions)
      .filter(perm => perm.read).length;
    
    const writePermissions = Object.values(results.permissionTests.permissions)
      .filter(perm => perm.write).length;

    results.summary = {
      insertTests: `${insertSuccesses}/${Object.keys(results.insertTests.tests).length} passou`,
      updateTests: `${updateSuccesses}/${Object.keys(results.updateTests.tests).length} passou`,
      readPermissions: `${readPermissions}/${Object.keys(results.permissionTests.permissions).length} tabelas`,
      writePermissions: `${writePermissions}/${Object.keys(results.permissionTests.permissions).length} tabelas`,
      overallStatus: (insertSuccesses > 0 && updateSuccesses > 0) ? 'FUNCIONANDO' : 'PROBLEMAS'
    };

    console.log('📋 Resumo dos testes:', results.summary);
    return results;
  }
};