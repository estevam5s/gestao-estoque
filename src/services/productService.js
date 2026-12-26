import { supabase } from '../config/supabase';
import { CATEGORY_LABELS } from '../config/supabase';

export const productService = {
  // Buscar todos os produtos
  async getProducts() {
    try {
      console.log('🔍 Buscando produtos...');
      // Tentar consulta na tabela em português primeiro
      let data = null;
      let error = null;

      ({ data, error } = await supabase
        .from('produtos')
        .select(`
          id,
          nome,
          descricao,
          preco,
          custo,
          ativo,
          estoque_atual,
          estoque_minimo,
          unidade,
          codigo_barras,
          created_at,
          updated_at,
          categorias (
            id,
            nome,
            icone
          )
        `)
        .eq('ativo', true)
        .order('created_at', { ascending: false }));

      // Se falhar ou não trouxer dados, tentar schema em inglês
      if (error || !data) {
        console.warn('Tabela "produtos" indisponível ou vazia, tentando tabela "products"...', error?.message || '');
        ({ data, error } = await supabase
          .from('products')
          .select(`
            id,
            name as nome,
            description as descricao,
            sale_price as preco,
            cost_price as custo,
            is_active as ativo,
            current_stock as estoque_atual,
            min_stock as estoque_minimo,
            unit as unidade,
            barcode as codigo_barras,
            created_at,
            updated_at
          `)
          .eq('is_active', true)
          .order('created_at', { ascending: false }));
      }

      if (error) {
        console.error('❌ Erro ao buscar produtos:', error);
        return { success: false, error: error.message, products: [] };
      }

      console.log(`✅ ${data?.length || 0} produtos encontrados`);

      const formattedProducts = (data || []).map(product => ({
        id: product.id,
        nome: product.nome,
        name: product.nome,
        descricao: product.descricao,
        description: product.descricao,
        preco: parseFloat(product.preco || 0),
        sale_price: parseFloat(product.preco || 0),
        custo: parseFloat(product.custo || 0),
        cost_price: parseFloat(product.custo || 0),
        ativo: product.ativo,
        active: product.ativo,
        estoque_atual: product.estoque_atual ?? product.current_stock ?? 0,
        current_stock: product.estoque_atual ?? product.current_stock ?? 0,
        estoque_minimo: product.estoque_minimo ?? product.min_stock ?? 0,
        min_stock: product.estoque_minimo ?? product.min_stock ?? 0,
        unidade: product.unidade || 'unidade',
        unit: product.unidade || 'unidade',
        codigo_barras: product.codigo_barras,
        barcode: product.codigo_barras,
        categorias: product.categorias || null,
        categoria: product.categorias ? {
          id: product.categorias.id,
          nome: product.categorias.nome,
          icone: product.categorias.icone
        } : null,
        category: product.categorias ? product.categorias.nome : null,
        margem: (product.custo && product.preco) ? (((product.preco - product.custo) / product.custo) * 100).toFixed(1) : 0
      }));

      return { success: true, products: formattedProducts };
    } catch (error) {
      console.error('❌ Erro geral ao buscar produtos:', error);
      return { success: false, error: error.message, products: [] };
    }
  },

  // Criar novo produto
  async createProduct(productData) {
    try {
      // aceitar campos em inglês ou pt-br
  const nome = productData.name ?? productData.nome;
      const descricao = productData.description ?? productData.descricao ?? null;
      const preco = parseFloat(productData.sale_price ?? productData.preco ?? 0) || 0;
      const custo = parseFloat(productData.cost_price ?? productData.custo ?? 0) || 0;
      const estoque_atual = productData.current_stock ?? productData.estoque_atual ?? 0;
      const estoque_minimo = productData.min_stock ?? productData.estoque_minimo ?? 0;
      const unidade = productData.unit ?? productData.unidade ?? 'unidade';

      console.log('📝 Criando novo produto:', nome);

      // Resolver categoria: pode vir como categoria_id (uuid) ou como key (e.g. 'almoco_janta')
      let categoria_id = productData.categoria_id ?? productData.category_id ?? null;
      const incomingCategory = productData.category ?? productData.categoria ?? null;

      if (!categoria_id && incomingCategory) {
        // se parece com uuid, usar diretamente
        const maybeUuid = typeof incomingCategory === 'string' && incomingCategory.length === 36 && incomingCategory.includes('-');
        if (maybeUuid) {
          categoria_id = incomingCategory;
        } else {
          // procurar categoria pelo nome (label) ou pela chave -> mapear para label
          const expectedName = CATEGORY_LABELS[incomingCategory] ?? incomingCategory;
          const { data: catData, error: catError } = await supabase
            .from('categorias')
            .select('id')
            .eq('nome', expectedName)
            .maybeSingle();

          if (catError) {
            console.warn('⚠️ Erro ao buscar categoria existente:', catError.message || catError);
          }

          if (catData && catData.id) {
            categoria_id = catData.id;
          } else {
            // criar categoria rapidamente
            const { data: newCat, error: newCatError } = await supabase
              .from('categorias')
              .insert([{ nome: expectedName }])
              .select('id')
              .maybeSingle();

            if (newCatError) {
              console.warn('⚠️ Erro ao criar nova categoria:', newCatError.message || newCatError);
            }
            if (newCat && newCat.id) categoria_id = newCat.id;
          }
        }
      }

      const { data, error } = await supabase
        .from('produtos')
        .insert([{ 
          nome: nome,
          descricao: descricao,
          categoria_id: categoria_id,
          preco: preco,
          custo: custo,
          estoque_atual: estoque_atual,
          estoque_minimo: estoque_minimo,
          unidade: unidade,
          codigo_barras: productData.barcode ?? productData.codigo_barras ?? null,
          ativo: productData.ativo !== undefined ? productData.ativo : true
        }])
        .select(`
          id,
          nome,
          preco,
          custo,
          ativo,
          estoque_atual,
          estoque_minimo,
          unidade,
          codigo_barras,
          created_at,
          categorias (
            id,
            nome,
            icone
          )
        `);

      if (error) {
        console.error('❌ Erro ao criar produto:', error);
        return { success: false, error: error.message };
      }

      console.log('✅ Produto criado com sucesso:', data[0].id);
      
  const created = data[0];
      const product = {
        id: created.id,
        nome: created.nome,
        name: created.nome,
        preco: parseFloat(created.preco || 0),
        sale_price: parseFloat(created.preco || 0),
        custo: parseFloat(created.custo || 0),
        cost_price: parseFloat(created.custo || 0),
        ativo: created.ativo,
        active: created.ativo,
        categoria: created.categorias ? { id: created.categorias.id, nome: created.categorias.nome, icone: created.categorias.icone } : null,
        category: created.categorias ? created.categorias.nome : null,
        created_at: created.created_at
      };

      return { success: true, product };
    } catch (error) {
      console.error('❌ Erro geral ao criar produto:', error);
      return { success: false, error: error.message };
    }
  },

  // Buscar produtos com estoque baixo
  async getLowStockProducts() {
    try {
      // Buscar produtos ativos e filtrar localmente para evitar comparação entre colunas no PostgREST
      let productsResult = await this.getProducts();
      if (!productsResult.success) {
        return { success: false, error: productsResult.error, products: [] };
      }

      const lowStock = (productsResult.products || []).filter(p => {
        const current = Number(p.current_stock ?? p.estoque_atual ?? 0);
        const min = Number(p.min_stock ?? p.estoque_minimo ?? 0);
        return min > 0 && current <= min;
      }).map(p => ({
        id: p.id,
        nome: p.nome,
        name: p.name ?? p.nome,
        estoque_atual: p.current_stock ?? p.estoque_atual ?? 0,
        current_stock: p.current_stock ?? p.estoque_atual ?? 0,
        estoque_minimo: p.min_stock ?? p.estoque_minimo ?? 0,
        min_stock: p.min_stock ?? p.estoque_minimo ?? 0,
        unidade: p.unit ?? p.unidade ?? 'unidade',
        unit: p.unit ?? p.unidade ?? 'unidade'
      }));

      return { success: true, products: lowStock };
    } catch (error) {
      console.error('Erro geral ao buscar produtos com baixo estoque:', error);
      return { success: false, error: error.message, products: [] };
    }
  },

  // Buscar categorias disponíveis
  async getCategories() {
    try {
      console.log('🔍 Buscando categorias...');
      
      const { data, error } = await supabase
        .from('categorias')
        .select('id, nome, icone')
        .eq('ativo', true)
        .order('nome');

      if (error) {
        console.error('❌ Erro ao buscar categorias:', error);
        return { success: false, error: error.message, data: [] };
      }

      console.log(`✅ ${data?.length || 0} categorias encontradas`);
      return { success: true, data: data || [] };
    } catch (error) {
      console.error('❌ Erro geral ao buscar categorias:', error);
      return { success: false, error: error.message, data: [] };
    }
  },

  // Testar operações CRUD
  async testCRUDOperations() {
    console.log('🧪 Iniciando teste CRUD para produtos...');
    const results = {
      create: null,
      categories: null
    };

    try {
      // Buscar categorias
      const categoriesResult = await this.getCategories();
      results.categories = categoriesResult;
      
      if (!categoriesResult.success || categoriesResult.data.length === 0) {
        throw new Error('Nenhuma categoria disponível para teste');
      }

      const testCategory = categoriesResult.data[0];

      // CREATE - Criar produto de teste
      const createResult = await this.createProduct({
        name: `Produto Teste CRUD ${Date.now()}`,
        categoria_id: testCategory.id,
        sale_price: 25.50,
        cost_price: 12.75,
        ativo: true
      });

      results.create = createResult;

      if (createResult.success && createResult.product?.id) {
        // Limpar produto de teste
        await supabase
          .from('produtos')
          .delete()
          .eq('id', createResult.product.id);
      }

      console.log('✅ Teste CRUD concluído');
      return { success: true, results };

    } catch (error) {
      console.error('❌ Erro no teste CRUD:', error);
      return { success: false, error: error.message, results };
    }
  }
,

  // Obter produto por ID
  async getProductById(id) {
    try {
      const { data, error } = await supabase
        .from('produtos')
        .select(`
          id,
          nome,
          descricao,
          preco,
          custo,
          ativo,
          estoque_atual,
          estoque_minimo,
          max_stock,
          unidade,
          codigo_barras,
          created_at,
          updated_at,
          categorias ( id, nome )
        `)
        .eq('id', id)
        .maybeSingle();

      if (error) {
        console.error('Erro ao buscar produto por id:', error);
        return { success: false, error: error.message };
      }

      if (!data) return { success: false, error: 'Produto não encontrado' };

      const p = data;
      const product = {
        id: p.id,
        nome: p.nome,
        name: p.nome,
        description: p.descricao,
        descricao: p.descricao,
        sale_price: parseFloat(p.preco || 0),
        preco: parseFloat(p.preco || 0),
        cost_price: parseFloat(p.custo || 0),
        custo: parseFloat(p.custo || 0),
        ativo: p.ativo,
        active: p.ativo,
        current_stock: p.estoque_atual ?? p.current_stock ?? 0,
        estoque_atual: p.estoque_atual ?? p.current_stock ?? 0,
        min_stock: p.estoque_minimo ?? p.min_stock ?? 0,
        estoque_minimo: p.estoque_minimo ?? p.min_stock ?? 0,
        max_stock: p.max_stock ?? p.max_stock ?? null,
        unit: p.unidade || 'unidade',
        unidade: p.unidade || 'unidade',
        barcode: p.codigo_barras,
        codigo_barras: p.codigo_barras,
        category: p.categorias ? p.categorias.nome : null,
        categoria: p.categorias ? { id: p.categorias.id, nome: p.categorias.nome } : null,
        created_at: p.created_at,
        updated_at: p.updated_at,
        supplier: p.supplier || null,
        location: p.location || null
      };

      return { success: true, product };
    } catch (error) {
      console.error('Erro geral ao buscar produto por id:', error);
      return { success: false, error: error.message };
    }
  },

  // Atualizar produto
  async updateProduct(id, updateData) {
    try {
      // aceitar chaves em inglês/pt-br
      const patch = {};
      if (updateData.name ?? updateData.nome) patch.nome = updateData.name ?? updateData.nome;
      if (updateData.description ?? updateData.descricao) patch.descricao = updateData.description ?? updateData.descricao;
  if (updateData.sale_price ?? updateData.preco) patch.preco = parseFloat((updateData.sale_price ?? updateData.preco) || 0);
  if (updateData.cost_price ?? updateData.custo) patch.custo = parseFloat((updateData.cost_price ?? updateData.custo) || 0);
      if (updateData.current_stock ?? updateData.estoque_atual) patch.estoque_atual = updateData.current_stock ?? updateData.estoque_atual;
      if (updateData.min_stock ?? updateData.estoque_minimo) patch.estoque_minimo = updateData.min_stock ?? updateData.estoque_minimo;
      if (updateData.max_stock ?? updateData.max_stock) patch.max_stock = updateData.max_stock ?? updateData.max_stock;
      if (updateData.unit ?? updateData.unidade) patch.unidade = updateData.unit ?? updateData.unidade;
      if (updateData.barcode ?? updateData.codigo_barras) patch.codigo_barras = updateData.barcode ?? updateData.codigo_barras;
      if (updateData.supplier) patch.supplier = updateData.supplier;
      if (updateData.location) patch.location = updateData.location;

      // categoria
      if (updateData.category || updateData.categoria || updateData.categoria_id) {
        patch.categoria_id = updateData.categoria_id ?? updateData.category_id ?? null;
      }

      const { data, error } = await supabase
        .from('produtos')
        .update(patch)
        .eq('id', id)
        .select(`id, nome, descricao, preco, custo, ativo, estoque_atual, estoque_minimo, max_stock, unidade, codigo_barras, created_at, updated_at, categorias(id, nome)`)
        .maybeSingle();

      if (error) {
        console.error('Erro ao atualizar produto:', error);
        return { success: false, error: error.message };
      }

      if (!data) return { success: false, error: 'Produto não encontrado' };

      // mapear mesma estrutura de getProductById
      const res = await this.getProductById(data.id);
      if (!res.success) return { success: false, error: res.error };
      return { success: true, product: res.product };
    } catch (error) {
      console.error('Erro geral ao atualizar produto:', error);
      return { success: false, error: error.message };
    }
  },

  // Deletar produto
  async deleteProduct(id) {
    try {
      const { error } = await supabase
        .from('produtos')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('Erro ao deletar produto:', error);
        return { success: false, error: error.message };
      }

      return { success: true };
    } catch (error) {
      console.error('Erro geral ao deletar produto:', error);
      return { success: false, error: error.message };
    }
  },

  // Obter estatísticas dos produtos para o dashboard
  async getProductStats() {
    try {
      console.log('📊 Calculando estatísticas dos produtos...');
      
      const { data, error } = await supabase
        .from('produtos')
        .select(`
          id,
          nome,
          preco,
          custo,
          estoque_atual,
          estoque_minimo,
          unidade,
          categorias (
            id,
            nome,
            icone
          )
        `)
        .eq('ativo', true);

      if (error) {
        console.error('❌ Erro ao buscar produtos para estatísticas:', error);
        return { success: false, error: error.message };
      }

      const products = data || [];
      console.log(`📈 Processando estatísticas de ${products.length} produtos`);

      // Calcular estatísticas
      const totalProducts = products.length;
      let lowStockCount = 0;
      let totalStockValue = 0;
      let totalStockQuantity = 0;
      const categoryCounts = {};
      const productValues = [];

      products.forEach(product => {
        const currentStock = product.estoque_atual || 0;
        const minStock = product.estoque_minimo || 0;
        const price = parseFloat(product.preco || 0);
        const categoryName = product.categorias?.nome || 'Sem Categoria';

        // Contar produtos com estoque baixo
        if (currentStock <= minStock && minStock > 0) {
          lowStockCount++;
        }

        // Calcular valor total do estoque
        const productValue = currentStock * price;
        totalStockValue += productValue;
        totalStockQuantity += currentStock;

        // Contar por categoria
        if (categoryCounts[categoryName]) {
          categoryCounts[categoryName]++;
        } else {
          categoryCounts[categoryName] = 1;
        }

        // Guardar produtos mais valiosos
        if (productValue > 0) {
          productValues.push({
            id: product.id,
            name: product.nome,
            current_stock: currentStock,
            sale_price: price,
            unit: product.unidade || 'unidade',
            value: productValue,
            category: categoryName
          });
        }
      });

      // Ordenar produtos mais valiosos
      const mostValuableProducts = productValues
        .sort((a, b) => b.value - a.value)
        .slice(0, 10);

      // Calcular nível médio de estoque
      const averageStockLevel = totalProducts > 0 ? totalStockQuantity / totalProducts : 0;

      // Buscar produtos com estoque baixo detalhados
      const lowStockProducts = products
        .filter(product => {
          const currentStock = product.estoque_atual || 0;
          const minStock = product.estoque_minimo || 0;
          return currentStock <= minStock && minStock > 0;
        })
        .map(product => ({
          id: product.id,
          name: product.nome,
          current_stock: product.estoque_atual || 0,
          min_stock: product.estoque_minimo || 0,
          unit: product.unidade || 'unidade',
          category: product.categorias?.nome || 'Sem Categoria'
        }))
        .slice(0, 10);

      const stats = {
        totalProducts,
        lowStockCount,
        totalStockValue,
        averageStockLevel,
        categoryCounts,
        mostValuableProducts,
        lowStockProducts,
        totalStockQuantity
      };

      console.log('✅ Estatísticas calculadas:', {
        totalProducts,
        lowStockCount,
        totalStockValue: totalStockValue.toFixed(2),
        averageStockLevel: averageStockLevel.toFixed(1),
        categories: Object.keys(categoryCounts).length
      });

      return { success: true, stats };
    } catch (error) {
      console.error('❌ Erro geral ao calcular estatísticas:', error);
      return { success: false, error: error.message };
    }
  }
};