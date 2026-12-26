-- ========================================
-- SCRIPT PARA LIMPAR E RECRIAR TABELAS DO MENU PLANNING
-- Sistema de Gestão de Estoque - Pedacinho do Céu
-- ========================================

-- ATENÇÃO: Este script vai APAGAR todas as tabelas relacionadas ao menu planning
-- Execute apenas se tiver certeza que quer recomeçar do zero

-- ========================================
-- PARTE 1: LIMPEZA COMPLETA
-- ========================================

-- Remover views primeiro (dependem das tabelas)
DROP VIEW IF EXISTS public.view_lucratividade_menu CASCADE;
DROP VIEW IF EXISTS public.view_demanda_ingredientes CASCADE;
DROP VIEW IF EXISTS public.view_resumo_planejamento CASCADE;

-- Remover triggers (faça checagem da existência da tabela antes de dropar o trigger)
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace WHERE c.relname = 'menu_items' AND n.nspname = 'public') THEN
        EXECUTE 'DROP TRIGGER IF EXISTS trigger_menu_items_updated_at ON public.menu_items';
    END IF;
    IF EXISTS (SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace WHERE c.relname = 'planejamento_semanal' AND n.nspname = 'public') THEN
        EXECUTE 'DROP TRIGGER IF EXISTS trigger_planejamento_semanal_updated_at ON public.planejamento_semanal';
    END IF;
    IF EXISTS (SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace WHERE c.relname = 'menu_combos' AND n.nspname = 'public') THEN
        EXECUTE 'DROP TRIGGER IF EXISTS trigger_menu_combos_updated_at ON public.menu_combos';
    END IF;
    IF EXISTS (SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace WHERE c.relname = 'menu_item_ingredientes' AND n.nspname = 'public') THEN
        EXECUTE 'DROP TRIGGER IF EXISTS trigger_calcular_custo_menu_item ON public.menu_item_ingredientes';
    END IF;
    IF EXISTS (SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace WHERE c.relname = 'menu_diario' AND n.nspname = 'public') THEN
        EXECUTE 'DROP TRIGGER IF EXISTS trigger_atualizar_receita_planejamento ON public.menu_diario';
        EXECUTE 'DROP TRIGGER IF EXISTS trigger_calcular_receita_menu_diario ON public.menu_diario';
    END IF;
END;
$$;

-- Remover funções customizadas
DROP FUNCTION IF EXISTS public.calcular_custo_menu_item() CASCADE;
DROP FUNCTION IF EXISTS public.atualizar_receita_planejamento() CASCADE;
DROP FUNCTION IF EXISTS public.calcular_receita_menu_diario() CASCADE;
DROP FUNCTION IF EXISTS public.atualizar_updated_at() CASCADE;

-- Remover tabelas em ordem (respeitando foreign keys) - checar existência antes
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace WHERE c.relname = 'avaliacoes_menu' AND n.nspname = 'public') THEN
        EXECUTE 'DROP TABLE public.avaliacoes_menu CASCADE';
    END IF;
    IF EXISTS (SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace WHERE c.relname = 'metricas_menu' AND n.nspname = 'public') THEN
        EXECUTE 'DROP TABLE public.metricas_menu CASCADE';
    END IF;
    IF EXISTS (SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace WHERE c.relname = 'menu_combo_itens' AND n.nspname = 'public') THEN
        EXECUTE 'DROP TABLE public.menu_combo_itens CASCADE';
    END IF;
    IF EXISTS (SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace WHERE c.relname = 'menu_combos' AND n.nspname = 'public') THEN
        EXECUTE 'DROP TABLE public.menu_combos CASCADE';
    END IF;
    IF EXISTS (SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace WHERE c.relname = 'receitas' AND n.nspname = 'public') THEN
        EXECUTE 'DROP TABLE public.receitas CASCADE';
    END IF;
    IF EXISTS (SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace WHERE c.relname = 'menu_diario' AND n.nspname = 'public') THEN
        EXECUTE 'DROP TABLE public.menu_diario CASCADE';
    END IF;
    IF EXISTS (SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace WHERE c.relname = 'planejamento_semanal' AND n.nspname = 'public') THEN
        EXECUTE 'DROP TABLE public.planejamento_semanal CASCADE';
    END IF;
    IF EXISTS (SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace WHERE c.relname = 'menu_item_ingredientes' AND n.nspname = 'public') THEN
        EXECUTE 'DROP TABLE public.menu_item_ingredientes CASCADE';
    END IF;
    IF EXISTS (SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace WHERE c.relname = 'menu_items' AND n.nspname = 'public') THEN
        EXECUTE 'DROP TABLE public.menu_items CASCADE';
    END IF;
END;
$$;

-- Confirmar limpeza
SELECT 'Limpeza concluída! Iniciando recriação das tabelas...' as status;

-- ========================================
-- PARTE 2: RECRIAÇÃO DAS TABELAS
-- ========================================

-- Função para atualizar updated_at
CREATE OR REPLACE FUNCTION public.atualizar_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Tabela principal: menu_items
CREATE TABLE IF NOT EXISTS public.menu_items (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    nome character varying NOT NULL,
    descricao text,
    categoria_id uuid REFERENCES public.categorias(id),
    preco_venda numeric NOT NULL,
    custo_ingredientes numeric NOT NULL DEFAULT 0,
    tempo_preparo integer NOT NULL DEFAULT 0,
    dificuldade character varying DEFAULT 'medium'::character varying CHECK (dificuldade::text = ANY (ARRAY['easy'::character varying::text, 'medium'::character varying::text, 'hard'::character varying::text])),
    porcoes integer DEFAULT 1,
    score_popularidade integer DEFAULT 0 CHECK (score_popularidade >= 0 AND score_popularidade <= 100),
    disponivel boolean DEFAULT true,
    destaque boolean DEFAULT false,
    calorias integer,
    proteina_g numeric(5,2),
    carboidratos_g numeric(5,2),
    gordura_g numeric(5,2),
    tags text[],
    criado_por uuid REFERENCES public.admin_users(id),
    ativo boolean DEFAULT true,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT menu_items_pkey PRIMARY KEY (id)
);

-- Tabela de planejamento semanal
CREATE TABLE IF NOT EXISTS public.planejamento_semanal (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    data_inicio date NOT NULL,
    data_fim date NOT NULL,
    status character varying(30) DEFAULT 'ativo'::character varying CHECK (status::text = ANY (ARRAY['rascunho'::character varying::text, 'planejado'::character varying::text, 'ativo'::character varying::text, 'concluido'::character varying::text])),
    observacoes text,
    receita_estimada numeric(12,2) DEFAULT 0,
    criado_por uuid REFERENCES public.admin_users(id),
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT planejamento_semanal_pkey PRIMARY KEY (id)
);

-- Tabela de itens no planejamento diário
CREATE TABLE IF NOT EXISTS public.menu_diario (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    planejamento_semanal_id uuid NOT NULL REFERENCES public.planejamento_semanal(id) ON DELETE CASCADE,
    menu_item_id uuid NOT NULL REFERENCES public.menu_items(id),
    data_planejada date NOT NULL,
    periodo_refeicao character varying(20) NOT NULL DEFAULT 'almoco'::character varying CHECK (periodo_refeicao::text = ANY (ARRAY['cafe_manha'::character varying::text, 'almoco'::character varying::text, 'jantar'::character varying::text])),
    quantidade_estimada integer NOT NULL DEFAULT 1,
    receita_estimada numeric(10,2) DEFAULT 0,
    status character varying(30) DEFAULT 'planejado'::character varying CHECK (status::text = ANY (ARRAY['planejado'::character varying::text, 'preparando'::character varying::text, 'pronto'::character varying::text, 'cancelado'::character varying::text])),
    observacoes text,
    created_at timestamp with time zone DEFAULT now(),
    CONSTRAINT menu_diario_pkey PRIMARY KEY (id)
);

-- Tabela de ingredientes dos itens (opcional)
CREATE TABLE IF NOT EXISTS public.menu_item_ingredientes (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    menu_item_id uuid NOT NULL REFERENCES public.menu_items(id) ON DELETE CASCADE,
    produto_id uuid NOT NULL REFERENCES public.produtos(id),
    quantidade numeric(8,3) NOT NULL CHECK (quantidade > 0),
    unidade character varying(20) NOT NULL DEFAULT 'unidade',
    opcional boolean DEFAULT false,
    observacoes text,
    created_at timestamp with time zone DEFAULT now(),
    CONSTRAINT menu_item_ingredientes_pkey PRIMARY KEY (id),
    UNIQUE(menu_item_id, produto_id)
);

-- ========================================
-- PARTE 3: TRIGGERS
-- ========================================

-- Triggers para updated_at
CREATE TRIGGER trigger_menu_items_updated_at 
    BEFORE UPDATE ON public.menu_items 
    FOR EACH ROW EXECUTE FUNCTION public.atualizar_updated_at();

CREATE TRIGGER trigger_planejamento_semanal_updated_at 
    BEFORE UPDATE ON public.planejamento_semanal 
    FOR EACH ROW EXECUTE FUNCTION public.atualizar_updated_at();

-- ========================================
-- PARTE 4: ÍNDICES
-- ========================================

CREATE INDEX idx_menu_items_ativo ON public.menu_items(ativo);
CREATE INDEX idx_menu_items_categoria ON public.menu_items(categoria_id);
CREATE INDEX idx_menu_items_disponivel ON public.menu_items(disponivel);
CREATE INDEX idx_planejamento_status ON public.planejamento_semanal(status);
CREATE INDEX idx_menu_diario_data ON public.menu_diario(data_planejada);
CREATE INDEX idx_menu_diario_planejamento ON public.menu_diario(planejamento_semanal_id);

-- ========================================
-- PARTE 5: VIEW SIMPLIFICADA
-- ========================================

CREATE OR REPLACE VIEW public.view_lucratividade_menu AS
SELECT 
    mi.id,
    mi.nome,
    c.nome as categoria_nome,
    mi.preco_venda,
    mi.custo_ingredientes,
    CASE 
        WHEN mi.custo_ingredientes > 0 
        THEN ((mi.preco_venda - mi.custo_ingredientes) / mi.custo_ingredientes) * 100
        ELSE 0 
    END as margem_lucro,
    mi.score_popularidade,
    mi.disponivel,
    0 as total_vendido,
    0 as receita_total,
    0 as lucro_total,
    0 as media_vendas_diarias,
    0 as avaliacao_media,
    0 as total_avaliacoes
FROM public.menu_items mi
LEFT JOIN public.categorias c ON c.id = mi.categoria_id
WHERE mi.ativo = true;

-- ========================================
-- PARTE 6: DADOS DE EXEMPLO
-- ========================================

DO $$
DECLARE
        admin_id uuid;
        categoria_petiscos_id uuid;
        categoria_bebidas_id uuid;
        categoria_pratos_id uuid;
        categoria_sobremesas_id uuid;
        planejamento_id uuid;
BEGIN
        -- Verificar se a tabela admin_users existe
        IF to_regclass('public.admin_users') IS NULL THEN
                RAISE NOTICE 'Tabela public.admin_users não existe. Pulando inserção de dados...';
                RETURN;
        END IF;

        -- Buscar admin user
        SELECT id INTO admin_id FROM public.admin_users LIMIT 1;
    
        IF admin_id IS NULL THEN
                RAISE NOTICE 'Nenhum usuário admin encontrado. Pulando inserção de dados...';
                RETURN;
        END IF;

        -- Inserir/buscar categorias (somente se a tabela existir)
        IF to_regclass('public.categorias') IS NOT NULL THEN
            INSERT INTO public.categorias (nome, icone) VALUES 
            ('Petiscos', '🍤'), 
            ('Bebidas', '🥤'),
            ('Pratos Principais', '🍽️'),
            ('Sobremesas', '🍰')
            ON CONFLICT (nome) DO NOTHING;

            -- Buscar IDs das categorias
            SELECT id INTO categoria_petiscos_id FROM public.categorias WHERE nome = 'Petiscos' LIMIT 1;
            SELECT id INTO categoria_bebidas_id FROM public.categorias WHERE nome = 'Bebidas' LIMIT 1;
            SELECT id INTO categoria_pratos_id FROM public.categorias WHERE nome = 'Pratos Principais' LIMIT 1;
            SELECT id INTO categoria_sobremesas_id FROM public.categorias WHERE nome = 'Sobremesas' LIMIT 1;
        ELSE
            RAISE NOTICE 'Tabela public.categorias não existe. Pulando criação de categorias e inserção de menu_items.';
        END IF;

        -- Limpar dados antigos de menu_items se existirem
        IF to_regclass('public.menu_items') IS NOT NULL THEN
            DELETE FROM public.menu_items WHERE criado_por = admin_id;

            -- Inserir itens do cardápio
            INSERT INTO public.menu_items (nome, descricao, categoria_id, preco_venda, custo_ingredientes, tempo_preparo, dificuldade, score_popularidade, porcoes, tags, criado_por, calorias, proteina_g, carboidratos_g, gordura_g) VALUES 

            -- PETISCOS
            ('Caldinho de Feijão', 'Caldinho tradicional de feijão temperado', categoria_petiscos_id, 12.00, 4.50, 15, 'easy', 85, 1, '{"tradicional", "quente", "comfort_food"}', admin_id, 180, 8, 25, 2),
            ('Espetinho de Camarão c/ Queijo', 'Espetinho grelhado com camarão e queijo', categoria_petiscos_id, 18.50, 8.20, 12, 'easy', 90, 1, '{"frutos_mar", "grelhado", "queijo"}', admin_id, 220, 18, 5, 12),
            ('Fritas Porção', 'Porção generosa de batatas fritas crocantes', categoria_petiscos_id, 12.00, 4.00, 10, 'easy', 95, 1, '{"batata", "frito", "acompanhamento"}', admin_id, 320, 4, 45, 18),
            ('Camarão Alho e Óleo', 'Porção de camarão refogado no alho e óleo', categoria_petiscos_id, 32.00, 14.80, 10, 'easy', 95, 1, '{"frutos_mar", "camarao", "alho_oleo"}', admin_id, 280, 25, 3, 15),

            -- BEBIDAS
            ('Água Mineral', 'Água mineral natural gelada', categoria_bebidas_id, 4.00, 1.50, 1, 'easy', 90, 1, '{"agua", "natural", "hidratante"}', admin_id, 0, 0, 0, 0),
            ('Refrigerante', 'Refrigerante gelado - várias marcas', categoria_bebidas_id, 6.50, 2.20, 1, 'easy', 95, 1, '{"refrigerante", "gelado", "gaseificado"}', admin_id, 140, 0, 35, 0),
            ('Suco Natural', 'Suco natural de frutas da temporada', categoria_bebidas_id, 9.50, 3.80, 5, 'easy', 88, 1, '{"natural", "fruta", "vitaminas"}', admin_id, 120, 2, 28, 0),
            ('Cerveja Gelada', 'Cerveja gelada 350ml', categoria_bebidas_id, 7.50, 2.80, 1, 'easy', 90, 1, '{"cerveja", "gelada", "alcoolica"}', admin_id, 150, 1, 12, 0),

            -- PRATOS PRINCIPAIS
            ('Feijoada Completa', 'Feijoada tradicional com acompanhamentos', categoria_pratos_id, 35.00, 18.50, 120, 'medium', 88, 8, '{"tradicional", "brasileira", "completa"}', admin_id, 650, 35, 45, 28),
            ('Hambúrguer Artesanal', 'Hambúrguer gourmet com batata rústica', categoria_pratos_id, 16.50, 8.75, 25, 'easy', 95, 1, '{"gourmet", "rapido", "popular"}', admin_id, 580, 25, 35, 32),
            ('Peixe Frito', 'Peixe fresco frito com acompanhamentos', categoria_pratos_id, 35.00, 15.50, 25, 'medium', 88, 1, '{"peixe", "frito", "tradicional"}', admin_id, 380, 28, 15, 20),

            -- SOBREMESAS
            ('Petit Gateau', 'Petit gateau com sorvete de baunilha', categoria_sobremesas_id, 22.00, 8.50, 15, 'medium', 92, 1, '{"chocolate", "quente", "sofisticado"}', admin_id, 380, 6, 45, 18);

            -- Inserir planejamento semanal (somente se a tabela existir)
            IF to_regclass('public.planejamento_semanal') IS NOT NULL THEN
                INSERT INTO public.planejamento_semanal (data_inicio, data_fim, status, observacoes, criado_por) VALUES 
                (CURRENT_DATE, CURRENT_DATE + INTERVAL '6 days', 'ativo', 'Semana atual - cardápio recriado', admin_id)
                RETURNING id INTO planejamento_id;
            ELSE
                planejamento_id := NULL;
            END IF;

            -- Inserir alguns itens no planejamento diário (somente se menu_diario e menu_items existirem)
            IF to_regclass('public.menu_diario') IS NOT NULL AND to_regclass('public.menu_items') IS NOT NULL AND planejamento_id IS NOT NULL THEN
                INSERT INTO public.menu_diario (planejamento_semanal_id, menu_item_id, data_planejada, periodo_refeicao, quantidade_estimada, observacoes) 
                SELECT 
                        planejamento_id,
                        mi.id,
                        CURRENT_DATE,
                        'almoco',
                        20,
                        'Item recriado'
                FROM public.menu_items mi 
                WHERE mi.nome IN ('Feijoada Completa', 'Hambúrguer Artesanal') 
                LIMIT 2;
            END IF;

            RAISE NOTICE 'Tabelas recriadas e dados inseridos com sucesso!';
      
            -- Mostrar resumo (somente se menu_items existir)
            RAISE NOTICE 'Resumo:';
            IF to_regclass('public.menu_items') IS NOT NULL THEN
                RAISE NOTICE '- % itens de menu criados', (SELECT COUNT(*) FROM public.menu_items WHERE criado_por = admin_id);
            ELSE
                RAISE NOTICE '- tabela public.menu_items não existe';
            END IF;
            RAISE NOTICE '- 1 planejamento semanal ativo criado';
            RAISE NOTICE '- 2 itens no planejamento diário criados';
        END IF; -- fim if menu_items existe

END $$;

-- ========================================
-- PARTE 7: POLÍTICAS RLS (IMPORTANTE!)
-- ========================================

-- Habilitar RLS nas tabelas
-- Habilitar RLS e criar policies apenas se as tabelas existirem
DO $$
BEGIN
    IF to_regclass('public.menu_items') IS NOT NULL THEN
        EXECUTE 'ALTER TABLE public.menu_items ENABLE ROW LEVEL SECURITY';
        EXECUTE 'DROP POLICY IF EXISTS "Enable all for menu_items" ON public.menu_items';
        EXECUTE 'CREATE POLICY "Enable all for menu_items" ON public.menu_items FOR ALL USING (true) WITH CHECK (true)';
    END IF;

    IF to_regclass('public.planejamento_semanal') IS NOT NULL THEN
        EXECUTE 'ALTER TABLE public.planejamento_semanal ENABLE ROW LEVEL SECURITY';
        EXECUTE 'DROP POLICY IF EXISTS "Enable all for planejamento_semanal" ON public.planejamento_semanal';
        EXECUTE 'CREATE POLICY "Enable all for planejamento_semanal" ON public.planejamento_semanal FOR ALL USING (true) WITH CHECK (true)';
    END IF;

    IF to_regclass('public.menu_diario') IS NOT NULL THEN
        EXECUTE 'ALTER TABLE public.menu_diario ENABLE ROW LEVEL SECURITY';
        EXECUTE 'DROP POLICY IF EXISTS "Enable all for menu_diario" ON public.menu_diario';
        EXECUTE 'CREATE POLICY "Enable all for menu_diario" ON public.menu_diario FOR ALL USING (true) WITH CHECK (true)';
    END IF;

    IF to_regclass('public.menu_item_ingredientes') IS NOT NULL THEN
        EXECUTE 'ALTER TABLE public.menu_item_ingredientes ENABLE ROW LEVEL SECURITY';
        EXECUTE 'DROP POLICY IF EXISTS "Enable all for menu_item_ingredientes" ON public.menu_item_ingredientes';
        EXECUTE 'CREATE POLICY "Enable all for menu_item_ingredientes" ON public.menu_item_ingredientes FOR ALL USING (true) WITH CHECK (true)';
    END IF;
END;
$$;

-- ========================================
-- CONFIRMAÇÃO FINAL
-- ========================================

SELECT 
    'RECRIAÇÃO CONCLUÍDA! ✅' as status,
    CASE WHEN to_regclass('public.menu_items') IS NOT NULL THEN (SELECT COUNT(*) FROM public.menu_items) ELSE 0 END as itens_menu,
    CASE WHEN to_regclass('public.planejamento_semanal') IS NOT NULL THEN (SELECT COUNT(*) FROM public.planejamento_semanal) ELSE 0 END as planejamentos,
    CASE WHEN to_regclass('public.menu_diario') IS NOT NULL THEN (SELECT COUNT(*) FROM public.menu_diario) ELSE 0 END as itens_diarios;

-- FIM DO SCRIPT