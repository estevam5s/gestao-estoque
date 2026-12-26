-- Inserir cardápio com base em doc/cardapio.md
-- Gera entradas em public.categorias e public.menu_items de forma idempotente.
-- Execute este script no banco de dados Supabase (role com permissão de escrita nas tabelas).

DO $$
DECLARE
  admin_id uuid;
  cat_petiscos uuid;
  cat_bebidas uuid;
  cat_pratos uuid;
  cat_sobremesas uuid;
BEGIN
  -- Verificar pré-requisitos
  IF to_regclass('public.menu_items') IS NULL OR to_regclass('public.categorias') IS NULL THEN
    RAISE NOTICE 'Tabelas public.menu_items ou public.categorias não existem. Execute primeiro database/cardapio.sql para criar o schema.';
    RETURN;
  END IF;

  -- Buscar um admin válido para atribuir criado_por (se existir)
  IF to_regclass('public.admin_users') IS NOT NULL THEN
    SELECT id INTO admin_id FROM public.admin_users LIMIT 1;
  ELSE
    admin_id := NULL;
  END IF;

  -- Criar categorias se não existirem
  IF NOT EXISTS (SELECT 1 FROM public.categorias WHERE nome = 'Petiscos') THEN
    INSERT INTO public.categorias (nome, icone) VALUES ('Petiscos', '🍽️');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.categorias WHERE nome = 'Bebidas') THEN
    INSERT INTO public.categorias (nome, icone) VALUES ('Bebidas', '🥤');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.categorias WHERE nome = 'Pratos Principais') THEN
    INSERT INTO public.categorias (nome, icone) VALUES ('Pratos Principais', '🍛');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.categorias WHERE nome = 'Sobremesas') THEN
    INSERT INTO public.categorias (nome, icone) VALUES ('Sobremesas', '🍰');
  END IF;

  -- Buscar ids das categorias recém-criadas/existentes
  SELECT id INTO cat_petiscos FROM public.categorias WHERE nome = 'Petiscos' LIMIT 1;
  SELECT id INTO cat_bebidas FROM public.categorias WHERE nome = 'Bebidas' LIMIT 1;
  SELECT id INTO cat_pratos FROM public.categorias WHERE nome = 'Pratos Principais' LIMIT 1;
  SELECT id INTO cat_sobremesas FROM public.categorias WHERE nome = 'Sobremesas' LIMIT 1;

  -- Inserir itens do cardápio (cada INSERT é idempotente: só insere se não existir nome igual)

  -- PETISCOS
  IF NOT EXISTS (SELECT 1 FROM public.menu_items WHERE nome = 'Caldinho de Feijão ou de Peixe') THEN
    INSERT INTO public.menu_items (nome, descricao, categoria_id, preco_venda, custo_ingredientes, tempo_preparo, dificuldade, porcoes, tags, criado_por, ativo)
  VALUES ('Caldinho de Feijão ou de Peixe', NULL, cat_petiscos, 0.00, 0.00, 0, 'easy', 1, '{}'::text[], admin_id, true);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.menu_items WHERE nome = 'Espetinho de Camarão c/ Queijo') THEN
    INSERT INTO public.menu_items (nome, categoria_id, preco_venda, custo_ingredientes, tempo_preparo, dificuldade, porcoes, tags, criado_por, ativo)
    VALUES ('Espetinho de Camarão c/ Queijo', cat_petiscos, 0.00, 0.00, 12, 'easy', 1, ARRAY['frutos_do_mar','grelhado','queijo'], admin_id, true);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.menu_items WHERE nome = 'Posta de Peixe 4 UN') THEN
    INSERT INTO public.menu_items (nome, categoria_id, preco_venda, custo_ingredientes, tempo_preparo, dificuldade, porcoes, tags, criado_por, ativo)
    VALUES ('Posta de Peixe 4 UN', cat_petiscos, 0.00, 0.00, 15, 'easy', 4, ARRAY['peixe','posta','porcao'], admin_id, true);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.menu_items WHERE nome = 'Pastel de Camarão UN') THEN
    INSERT INTO public.menu_items (nome, categoria_id, preco_venda, custo_ingredientes, tempo_preparo, dificuldade, porcoes, tags, criado_por, ativo)
    VALUES ('Pastel de Camarão UN', cat_petiscos, 0.00, 0.00, 8, 'easy', 1, ARRAY['pastel','camarão'], admin_id, true);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.menu_items WHERE nome = 'Pastel de Queijo UN') THEN
    INSERT INTO public.menu_items (nome, categoria_id, preco_venda, custo_ingredientes, tempo_preparo, dificuldade, porcoes, tags, criado_por, ativo)
    VALUES ('Pastel de Queijo UN', cat_petiscos, 0.00, 0.00, 8, 'easy', 1, ARRAY['pastel','queijo'], admin_id, true);
  END IF;

  -- Observação: havia uma entrada com caracteres corrompidos no documento original; pulei essa linha para evitar bytes nulos
  -- (ex: Pastel com nome inválido). Se quiser inserir manualmente, adicione um bloco INSERT seguro abaixo.

  IF NOT EXISTS (SELECT 1 FROM public.menu_items WHERE nome = 'Pastel de Palmito UN') THEN
    INSERT INTO public.menu_items (nome, categoria_id, preco_venda, custo_ingredientes, tempo_preparo, dificuldade, porcoes, tags, criado_por, ativo)
    VALUES ('Pastel de Palmito UN', cat_petiscos, 0.00, 0.00, 8, 'easy', 1, ARRAY['pastel','palmito'], admin_id, true);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.menu_items WHERE nome = 'Pastel de Siri UN') THEN
    INSERT INTO public.menu_items (nome, categoria_id, preco_venda, custo_ingredientes, tempo_preparo, dificuldade, porcoes, tags, criado_por, ativo)
    VALUES ('Pastel de Siri UN', cat_petiscos, 0.00, 0.00, 8, 'easy', 1, ARRAY['pastel','siri'], admin_id, true);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.menu_items WHERE nome = 'Casquinha de Siri UN') THEN
    INSERT INTO public.menu_items (nome, categoria_id, preco_venda, custo_ingredientes, tempo_preparo, dificuldade, porcoes, tags, criado_por, ativo)
    VALUES ('Casquinha de Siri UN', cat_petiscos, 0.00, 0.00, 10, 'easy', 1, ARRAY['siri','casquinha'], admin_id, true);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.menu_items WHERE nome = 'Bolinho de Siri 4 UN') THEN
    INSERT INTO public.menu_items (nome, categoria_id, preco_venda, custo_ingredientes, tempo_preparo, dificuldade, porcoes, tags, criado_por, ativo)
    VALUES ('Bolinho de Siri 4 UN', cat_petiscos, 0.00, 0.00, 12, 'easy', 4, ARRAY['siri','bolinho'], admin_id, true);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.menu_items WHERE nome = 'Bolinho de Bacalhau 6 UN') THEN
    INSERT INTO public.menu_items (nome, categoria_id, preco_venda, custo_ingredientes, tempo_preparo, dificuldade, porcoes, tags, criado_por, ativo)
    VALUES ('Bolinho de Bacalhau 6 UN', cat_petiscos, 0.00, 0.00, 12, 'easy', 6, ARRAY['bacalhau','bolinho'], admin_id, true);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.menu_items WHERE nome = 'Fritas Porção') THEN
    INSERT INTO public.menu_items (nome, categoria_id, preco_venda, custo_ingredientes, tempo_preparo, dificuldade, porcoes, tags, criado_por, ativo)
    VALUES ('Fritas Porção', cat_petiscos, 0.00, 0.00, 10, 'easy', 1, ARRAY['batata','fritas','acompanhamento'], admin_id, true);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.menu_items WHERE nome = 'Isca de Peixe Porção') THEN
    INSERT INTO public.menu_items (nome, categoria_id, preco_venda, custo_ingredientes, tempo_preparo, dificuldade, porcoes, tags, criado_por, ativo)
    VALUES ('Isca de Peixe Porção', cat_petiscos, 0.00, 0.00, 12, 'easy', 1, ARRAY['peixe','isca'], admin_id, true);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.menu_items WHERE nome = 'Filé de Espada Porção') THEN
    INSERT INTO public.menu_items (nome, categoria_id, preco_venda, custo_ingredientes, tempo_preparo, dificuldade, porcoes, tags, criado_por, ativo)
    VALUES ('Filé de Espada Porção', cat_petiscos, 0.00, 0.00, 15, 'medium', 1, ARRAY['peixe','file'], admin_id, true);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.menu_items WHERE nome = 'Frango à Passarinho Porção') THEN
    INSERT INTO public.menu_items (nome, categoria_id, preco_venda, custo_ingredientes, tempo_preparo, dificuldade, porcoes, tags, criado_por, ativo)
    VALUES ('Frango à Passarinho Porção', cat_petiscos, 0.00, 0.00, 20, 'easy', 1, ARRAY['frango','passarinho'], admin_id, true);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.menu_items WHERE nome = 'Marisco na Casca Porção') THEN
    INSERT INTO public.menu_items (nome, categoria_id, preco_venda, custo_ingredientes, tempo_preparo, dificuldade, porcoes, tags, criado_por, ativo)
    VALUES ('Marisco na Casca Porção', cat_petiscos, 0.00, 0.00, 15, 'easy', 1, ARRAY['marisco'], admin_id, true);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.menu_items WHERE nome = 'Mandioca Porção') THEN
    INSERT INTO public.menu_items (nome, categoria_id, preco_venda, custo_ingredientes, tempo_preparo, dificuldade, porcoes, tags, criado_por, ativo)
    VALUES ('Mandioca Porção', cat_petiscos, 0.00, 0.00, 12, 'easy', 1, ARRAY['mandioca'], admin_id, true);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.menu_items WHERE nome = 'Ostra in Natura 12 UN') THEN
    INSERT INTO public.menu_items (nome, categoria_id, preco_venda, custo_ingredientes, tempo_preparo, dificuldade, porcoes, tags, criado_por, ativo)
  VALUES ('Ostra in Natura 12 UN', cat_petiscos, 0.00, 0.00, 0, 'easy', 12, ARRAY['ostra'], admin_id, true);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.menu_items WHERE nome = 'Ostra Gratinada 12 UN') THEN
    INSERT INTO public.menu_items (nome, categoria_id, preco_venda, custo_ingredientes, tempo_preparo, dificuldade, porcoes, tags, criado_por, ativo)
    VALUES ('Ostra Gratinada 12 UN', cat_petiscos, 0.00, 0.00, 12, 'easy', 12, ARRAY['ostra','gratinada'], admin_id, true);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.menu_items WHERE nome = 'Lula à Dorê Porção') THEN
    INSERT INTO public.menu_items (nome, categoria_id, preco_venda, custo_ingredientes, tempo_preparo, dificuldade, porcoes, tags, criado_por, ativo)
    VALUES ('Lula à Dorê Porção', cat_petiscos, 0.00, 0.00, 15, 'easy', 1, ARRAY['lula','frito'], admin_id, true);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.menu_items WHERE nome = 'Camarão Alho e Óleo Porção') THEN
    INSERT INTO public.menu_items (nome, categoria_id, preco_venda, custo_ingredientes, tempo_preparo, dificuldade, porcoes, tags, criado_por, ativo)
    VALUES ('Camarão Alho e Óleo Porção', cat_petiscos, 0.00, 0.00, 10, 'easy', 1, ARRAY['camarão','alho'], admin_id, true);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.menu_items WHERE nome = 'Camarão ao Bafo Porção') THEN
    INSERT INTO public.menu_items (nome, categoria_id, preco_venda, custo_ingredientes, tempo_preparo, dificuldade, porcoes, tags, criado_por, ativo)
    VALUES ('Camarão ao Bafo Porção', cat_petiscos, 0.00, 0.00, 10, 'easy', 1, ARRAY['camarão','vapor'], admin_id, true);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.menu_items WHERE nome = 'Camarão à Milanesa') THEN
    INSERT INTO public.menu_items (nome, categoria_id, preco_venda, custo_ingredientes, tempo_preparo, dificuldade, porcoes, tags, criado_por, ativo)
    VALUES ('Camarão à Milanesa', cat_petiscos, 0.00, 0.00, 15, 'medium', 1, ARRAY['camarão','milanesa'], admin_id, true);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.menu_items WHERE nome = 'Camarão Grelhado') THEN
    INSERT INTO public.menu_items (nome, categoria_id, preco_venda, custo_ingredientes, tempo_preparo, dificuldade, porcoes, tags, criado_por, ativo)
    VALUES ('Camarão Grelhado', cat_petiscos, 0.00, 0.00, 12, 'easy', 1, ARRAY['camarão','grelhado'], admin_id, true);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.menu_items WHERE nome = 'Petiscos da Capitã') THEN
    INSERT INTO public.menu_items (nome, categoria_id, preco_venda, custo_ingredientes, tempo_preparo, dificuldade, porcoes, tags, criado_por, ativo)
  VALUES ('Petiscos da Capitã', cat_petiscos, 0.00, 0.00, 0, 'easy', 1, ARRAY['especial'], admin_id, true);
  END IF;

  -- BEBIDAS (exemplos representativos)
  IF NOT EXISTS (SELECT 1 FROM public.menu_items WHERE nome = 'Água Mineral com ou sem gás') THEN
    INSERT INTO public.menu_items (nome, categoria_id, descricao, preco_venda, criado_por, ativo)
    VALUES ('Água Mineral com ou sem gás', cat_bebidas, 'Água mineral natural - com ou sem gás', 0.00, admin_id, true);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.menu_items WHERE nome = 'Refrigerante') THEN
    INSERT INTO public.menu_items (nome, categoria_id, descricao, preco_venda, criado_por, ativo)
    VALUES ('Refrigerante', cat_bebidas, 'Refrigerante gelado - várias marcas', 0.00, admin_id, true);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.menu_items WHERE nome = 'Suco Natural ou Polpa') THEN
    INSERT INTO public.menu_items (nome, categoria_id, descricao, preco_venda, criado_por, ativo)
    VALUES ('Suco Natural ou Polpa', cat_bebidas, 'Suco natural de frutas da temporada', 0.00, admin_id, true);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.menu_items WHERE nome = 'Cerveja Gelada (lata)') THEN
    INSERT INTO public.menu_items (nome, categoria_id, descricao, preco_venda, criado_por, ativo)
    VALUES ('Cerveja Gelada (lata)', cat_bebidas, 'Cerveja gelada - lata', 0.00, admin_id, true);
  END IF;

  -- PRATOS DA CASA
  IF NOT EXISTS (SELECT 1 FROM public.menu_items WHERE nome = 'Peixe Frito em Posta') THEN
    INSERT INTO public.menu_items (nome, categoria_id, preco_venda, tempo_preparo, dificuldade, criado_por, ativo)
    VALUES ('Peixe Frito em Posta', cat_pratos, 0.00, 25, 'medium', admin_id, true);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.menu_items WHERE nome = 'Filé de Espada à Milanesa') THEN
    INSERT INTO public.menu_items (nome, categoria_id, preco_venda, tempo_preparo, dificuldade, criado_por, ativo)
    VALUES ('Filé de Espada à Milanesa', cat_pratos, 0.00, 25, 'medium', admin_id, true);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.menu_items WHERE nome = 'Risoto de Camarão') THEN
    INSERT INTO public.menu_items (nome, categoria_id, preco_venda, tempo_preparo, dificuldade, criado_por, ativo)
    VALUES ('Risoto de Camarão', cat_pratos, 0.00, 40, 'medium', admin_id, true);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.menu_items WHERE nome = 'Frango à Milanesa') THEN
    INSERT INTO public.menu_items (nome, categoria_id, preco_venda, tempo_preparo, dificuldade, criado_por, ativo)
    VALUES ('Frango à Milanesa', cat_pratos, 0.00, 25, 'easy', admin_id, true);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.menu_items WHERE nome = 'Camarão Grelhado da Capitã') THEN
    INSERT INTO public.menu_items (nome, categoria_id, descricao, preco_venda, tempo_preparo, dificuldade, criado_por, ativo)
    VALUES ('Camarão Grelhado da Capitã', cat_pratos, 'Especial da casa', 0.00, 20, 'medium', admin_id, true);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.menu_items WHERE nome = 'Peixe na Brasa ou Chapa') THEN
    INSERT INTO public.menu_items (nome, categoria_id, preco_venda, tempo_preparo, dificuldade, criado_por, ativo)
    VALUES ('Peixe na Brasa ou Chapa', cat_pratos, 0.00, 25, 'medium', admin_id, true);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.menu_items WHERE nome = 'Moqueca de Garoupa') THEN
    INSERT INTO public.menu_items (nome, categoria_id, preco_venda, tempo_preparo, dificuldade, criado_por, ativo)
    VALUES ('Moqueca de Garoupa', cat_pratos, 0.00, 60, 'hard', admin_id, true);
  END IF;

  -- SOBREMESAS
  IF NOT EXISTS (SELECT 1 FROM public.menu_items WHERE nome = 'Picolé Ypy') THEN
    INSERT INTO public.menu_items (nome, categoria_id, preco_venda, criado_por, ativo)
    VALUES ('Picolé Ypy', cat_sobremesas, 0.00, admin_id, true);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.menu_items WHERE nome = 'Petit Gateau') THEN
    INSERT INTO public.menu_items (nome, categoria_id, descricao, preco_venda, tempo_preparo, dificuldade, criado_por, ativo)
    VALUES ('Petit Gateau', cat_sobremesas, 'Petit gateau com sorvete de baunilha', 0.00, 12, 'medium', admin_id, true);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.menu_items WHERE nome = 'Café Espresso') THEN
    INSERT INTO public.menu_items (nome, categoria_id, preco_venda, criado_por, ativo)
    VALUES ('Café Espresso', cat_sobremesas, 0.00, admin_id, true);
  END IF;

  RAISE NOTICE 'Inserção do cardápio a partir de doc/cardapio.md concluída (itens com preço 0.00 - ajuste manual se necessário)';
END $$;

-- Fim do script
