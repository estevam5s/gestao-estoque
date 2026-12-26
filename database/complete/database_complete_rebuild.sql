-- ========================================
-- RECONSTRUÇÃO COMPLETA DO BANCO DE DADOS
-- Sistema de Gestão de Estoque - Pedacinho do Céu
-- ========================================

-- ATENÇÃO: Este script vai APAGAR todas as tabelas EXCETO bd_ativo
-- Execute apenas se tiver certeza que quer recomeçar do zero

-- ========================================
-- PARTE 1: LIMPEZA COMPLETA (PRESERVANDO bd_ativo)
-- ========================================

-- Remover views primeiro (dependem das tabelas)
DROP VIEW IF EXISTS public.view_lucratividade_menu CASCADE;
DROP VIEW IF EXISTS public.view_demanda_ingredientes CASCADE;
DROP VIEW IF EXISTS public.view_resumo_planejamento CASCADE;

-- Remover triggers
DROP TRIGGER IF EXISTS trigger_menu_items_updated_at ON public.menu_items;
DROP TRIGGER IF EXISTS trigger_planejamento_semanal_updated_at ON public.planejamento_semanal;
DROP TRIGGER IF EXISTS trigger_calcular_custo_menu_item ON public.menu_item_ingredientes;
DROP TRIGGER IF EXISTS trigger_atualizar_receita_planejamento ON public.menu_diario;
DROP TRIGGER IF EXISTS trigger_calcular_receita_menu_diario ON public.menu_diario;
DROP TRIGGER IF EXISTS trigger_categorias_updated_at ON public.categorias;
DROP TRIGGER IF EXISTS trigger_produtos_updated_at ON public.produtos;
DROP TRIGGER IF EXISTS trigger_admin_users_updated_at ON public.admin_users;
DROP TRIGGER IF EXISTS trigger_funcionarios_updated_at ON public.funcionarios;
DROP TRIGGER IF EXISTS trigger_gastos_updated_at ON public.gastos;
DROP TRIGGER IF EXISTS trigger_vendas_updated_at ON public.vendas;

-- Remover funções customizadas
DROP FUNCTION IF EXISTS public.calcular_custo_menu_item() CASCADE;
DROP FUNCTION IF EXISTS public.atualizar_receita_planejamento() CASCADE;
DROP FUNCTION IF EXISTS public.calcular_receita_menu_diario() CASCADE;
DROP FUNCTION IF EXISTS public.atualizar_updated_at() CASCADE;

-- Remover tabelas em ordem (respeitando foreign keys) - PRESERVANDO bd_ativo
DROP TABLE IF EXISTS public.vendas_detalhes CASCADE;
DROP TABLE IF EXISTS public.vendas CASCADE;
DROP TABLE IF EXISTS public.salarios CASCADE;
DROP TABLE IF EXISTS public.chatbot_mensagens CASCADE;
DROP TABLE IF EXISTS public.chatbot_conversas CASCADE;
DROP TABLE IF EXISTS public.metricas_restaurante CASCADE;
DROP TABLE IF EXISTS public.gastos CASCADE;
DROP TABLE IF EXISTS public.funcionarios CASCADE;
DROP TABLE IF EXISTS public.menu_diario CASCADE;
DROP TABLE IF EXISTS public.planejamento_semanal CASCADE;
DROP TABLE IF EXISTS public.menu_item_ingredientes CASCADE;
DROP TABLE IF EXISTS public.menu_items CASCADE;
DROP TABLE IF EXISTS public.produtos CASCADE;
DROP TABLE IF EXISTS public.categorias CASCADE;
DROP TABLE IF EXISTS public.admin_users CASCADE;

-- Confirmar limpeza (bd_ativo preservado)
SELECT 'Limpeza concluída! Tabela bd_ativo preservada. Iniciando recriação das tabelas...' as status;

-- ========================================
-- PARTE 2: FUNÇÕES AUXILIARES
-- ========================================

-- Função para atualizar updated_at
CREATE OR REPLACE FUNCTION public.atualizar_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ========================================
-- PARTE 3: RECRIAÇÃO DAS TABELAS
-- ========================================

-- Tabela: admin_users (autenticação e administração)
-- Tabela: admin_users (autenticação e administração)
CREATE TABLE public.admin_users (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    nome character varying(255) NOT NULL,
    email character varying(255) NOT NULL UNIQUE,
    senha character varying(255) NOT NULL,
    cargo character varying(100) DEFAULT 'admin',
    ativo boolean DEFAULT true,
    ultimo_acesso timestamp with time zone,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT admin_users_pkey PRIMARY KEY (id),
    CONSTRAINT admin_users_email_unique UNIQUE (email)
);

-- Tabela: categorias
CREATE TABLE public.categorias (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    nome character varying(100) NOT NULL UNIQUE,
    icone character varying(50) DEFAULT '📦',
    cor character varying(7) DEFAULT '#2196F3',
    ativo boolean DEFAULT true,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT categorias_pkey PRIMARY KEY (id)
);

-- Tabela: produtos
CREATE TABLE public.produtos (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    nome character varying(255) NOT NULL,
    categoria_id uuid REFERENCES public.categorias(id),
    preco numeric(10,2) NOT NULL CHECK (preco >= 0),
    custo numeric(10,2) DEFAULT 0 CHECK (custo >= 0),
    estoque_atual integer DEFAULT 0 CHECK (estoque_atual >= 0),
    estoque_minimo integer DEFAULT 0 CHECK (estoque_minimo >= 0),
    unidade character varying(20) DEFAULT 'unidade',
    descricao text,
    codigo_barras character varying(50),
    ativo boolean DEFAULT true,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT produtos_pkey PRIMARY KEY (id)
);

-- Tabela: menu_items
CREATE TABLE public.menu_items (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    nome character varying(255) NOT NULL,
    descricao text,
    categoria_id uuid REFERENCES public.categorias(id),
    preco_venda numeric(10,2) NOT NULL CHECK (preco_venda >= 0),
    custo_ingredientes numeric(10,2) DEFAULT 0 CHECK (custo_ingredientes >= 0),
    tempo_preparo integer DEFAULT 0 CHECK (tempo_preparo >= 0),
    dificuldade character varying(20) DEFAULT 'medium' CHECK (dificuldade IN ('easy', 'medium', 'hard')),
    porcoes integer DEFAULT 1 CHECK (porcoes > 0),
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

-- Tabela: menu_item_ingredientes
CREATE TABLE public.menu_item_ingredientes (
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

-- Tabela: planejamento_semanal
CREATE TABLE public.planejamento_semanal (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    data_inicio date NOT NULL,
    data_fim date NOT NULL,
    status character varying(30) DEFAULT 'ativo' CHECK (status IN ('rascunho', 'planejado', 'ativo', 'concluido')),
    observacoes text,
    receita_estimada numeric(12,2) DEFAULT 0,
    criado_por uuid REFERENCES public.admin_users(id),
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT planejamento_semanal_pkey PRIMARY KEY (id)
);

-- Tabela: menu_diario
CREATE TABLE public.menu_diario (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    planejamento_semanal_id uuid NOT NULL REFERENCES public.planejamento_semanal(id) ON DELETE CASCADE,
    menu_item_id uuid NOT NULL REFERENCES public.menu_items(id),
    data_planejada date NOT NULL,
    periodo_refeicao character varying(20) DEFAULT 'almoco' CHECK (periodo_refeicao IN ('cafe_manha', 'almoco', 'jantar')),
    quantidade_estimada integer DEFAULT 1 CHECK (quantidade_estimada > 0),
    receita_estimada numeric(10,2) DEFAULT 0,
    status character varying(30) DEFAULT 'planejado' CHECK (status IN ('planejado', 'preparando', 'pronto', 'cancelado')),
    observacoes text,
    created_at timestamp with time zone DEFAULT now(),
    CONSTRAINT menu_diario_pkey PRIMARY KEY (id)
);

-- Tabela: funcionarios
CREATE TABLE public.funcionarios (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    nome character varying(255) NOT NULL,
    cpf character varying(14) UNIQUE,
    telefone character varying(20),
    email character varying(255),
    cargo character varying(100) NOT NULL,
    salario numeric(10,2) NOT NULL CHECK (salario >= 0),
    data_admissao date NOT NULL,
    data_demissao date,
    ativo boolean DEFAULT true,
    observacoes text,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT funcionarios_pkey PRIMARY KEY (id)
);

-- Tabela: gastos
CREATE TABLE public.gastos (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    descricao character varying(255) NOT NULL,
    categoria character varying(100) NOT NULL,
    valor numeric(10,2) NOT NULL CHECK (valor >= 0),
    data_gasto date NOT NULL,
    metodo_pagamento character varying(50) DEFAULT 'dinheiro',
    fornecedor character varying(255),
    numero_nota character varying(100),
    observacoes text,
    criado_por uuid REFERENCES public.admin_users(id),
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT gastos_pkey PRIMARY KEY (id)
);

-- Tabela: salarios
CREATE TABLE public.salarios (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    funcionario_id uuid NOT NULL REFERENCES public.funcionarios(id),
    mes_ano character varying(7) NOT NULL, -- formato: 'YYYY-MM'
    salario_base numeric(10,2) NOT NULL CHECK (salario_base >= 0),
    horas_extras numeric(5,2) DEFAULT 0,
    valor_hora_extra numeric(8,2) DEFAULT 0,
    bonificacoes numeric(10,2) DEFAULT 0,
    descontos numeric(10,2) DEFAULT 0,
    salario_liquido numeric(10,2) NOT NULL,
    data_pagamento date,
    status character varying(20) DEFAULT 'pendente' CHECK (status IN ('pendente', 'pago', 'atrasado')),
    observacoes text,
    created_at timestamp with time zone DEFAULT now(),
    CONSTRAINT salarios_pkey PRIMARY KEY (id),
    UNIQUE(funcionario_id, mes_ano)
);

-- Tabela: vendas
CREATE TABLE public.vendas (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    numero_pedido character varying(50) UNIQUE,
    data_venda timestamp with time zone DEFAULT now(),
    valor_total numeric(10,2) NOT NULL CHECK (valor_total >= 0),
    desconto numeric(10,2) DEFAULT 0 CHECK (desconto >= 0),
    valor_final numeric(10,2) NOT NULL CHECK (valor_final >= 0),
    metodo_pagamento character varying(50) NOT NULL,
    status character varying(20) DEFAULT 'concluida' CHECK (status IN ('pendente', 'concluida', 'cancelada')),
    cliente_nome character varying(255),
    cliente_telefone character varying(20),
    observacoes text,
    atendente_id uuid REFERENCES public.funcionarios(id),
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT vendas_pkey PRIMARY KEY (id)
);

-- Tabela: vendas_detalhes
CREATE TABLE public.vendas_detalhes (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    venda_id uuid NOT NULL REFERENCES public.vendas(id) ON DELETE CASCADE,
    produto_id uuid REFERENCES public.produtos(id),
    menu_item_id uuid REFERENCES public.menu_items(id),
    quantidade integer NOT NULL CHECK (quantidade > 0),
    preco_unitario numeric(10,2) NOT NULL CHECK (preco_unitario >= 0),
    subtotal numeric(10,2) NOT NULL CHECK (subtotal >= 0),
    observacoes text,
    created_at timestamp with time zone DEFAULT now(),
    CONSTRAINT vendas_detalhes_pkey PRIMARY KEY (id),
    CONSTRAINT vendas_detalhes_produto_ou_menu CHECK (
        (produto_id IS NOT NULL AND menu_item_id IS NULL) OR 
        (produto_id IS NULL AND menu_item_id IS NOT NULL)
    )
);

-- Tabela: metricas_restaurante
CREATE TABLE public.metricas_restaurante (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    data_referencia date NOT NULL,
    receita_total numeric(12,2) DEFAULT 0,
    gastos_total numeric(12,2) DEFAULT 0,
    lucro_bruto numeric(12,2) DEFAULT 0,
    numero_pedidos integer DEFAULT 0,
    ticket_medio numeric(10,2) DEFAULT 0,
    item_mais_vendido character varying(255),
    categoria_mais_vendida character varying(100),
    observacoes text,
    created_at timestamp with time zone DEFAULT now(),
    CONSTRAINT metricas_restaurante_pkey PRIMARY KEY (id),
    UNIQUE(data_referencia)
);

-- Tabela: chatbot_conversas
CREATE TABLE public.chatbot_conversas (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    usuario_nome character varying(255),
    usuario_telefone character varying(20),
    status character varying(20) DEFAULT 'ativa' CHECK (status IN ('ativa', 'finalizada', 'pausada')),
    iniciada_em timestamp with time zone DEFAULT now(),
    finalizada_em timestamp with time zone,
    resumo text,
    CONSTRAINT chatbot_conversas_pkey PRIMARY KEY (id)
);

-- Tabela: chatbot_mensagens
CREATE TABLE public.chatbot_mensagens (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    conversa_id uuid NOT NULL REFERENCES public.chatbot_conversas(id) ON DELETE CASCADE,
    remetente character varying(10) NOT NULL CHECK (remetente IN ('usuario', 'bot')),
    conteudo text NOT NULL,
    tipo character varying(20) DEFAULT 'texto' CHECK (tipo IN ('texto', 'imagem', 'audio', 'documento')),
    enviada_em timestamp with time zone DEFAULT now(),
    lida boolean DEFAULT false,
    CONSTRAINT chatbot_mensagens_pkey PRIMARY KEY (id)
);

-- ========================================
-- PARTE 4: TRIGGERS
-- ========================================

-- Triggers para updated_at
CREATE TRIGGER trigger_admin_users_updated_at 
    BEFORE UPDATE ON public.admin_users 
    FOR EACH ROW EXECUTE FUNCTION public.atualizar_updated_at();

CREATE TRIGGER trigger_categorias_updated_at 
    BEFORE UPDATE ON public.categorias 
    FOR EACH ROW EXECUTE FUNCTION public.atualizar_updated_at();

CREATE TRIGGER trigger_produtos_updated_at 
    BEFORE UPDATE ON public.produtos 
    FOR EACH ROW EXECUTE FUNCTION public.atualizar_updated_at();

CREATE TRIGGER trigger_menu_items_updated_at 
    BEFORE UPDATE ON public.menu_items 
    FOR EACH ROW EXECUTE FUNCTION public.atualizar_updated_at();

CREATE TRIGGER trigger_planejamento_semanal_updated_at 
    BEFORE UPDATE ON public.planejamento_semanal 
    FOR EACH ROW EXECUTE FUNCTION public.atualizar_updated_at();

CREATE TRIGGER trigger_funcionarios_updated_at 
    BEFORE UPDATE ON public.funcionarios 
    FOR EACH ROW EXECUTE FUNCTION public.atualizar_updated_at();

CREATE TRIGGER trigger_gastos_updated_at 
    BEFORE UPDATE ON public.gastos 
    FOR EACH ROW EXECUTE FUNCTION public.atualizar_updated_at();

CREATE TRIGGER trigger_vendas_updated_at 
    BEFORE UPDATE ON public.vendas 
    FOR EACH ROW EXECUTE FUNCTION public.atualizar_updated_at();

-- ========================================
-- PARTE 5: ÍNDICES
-- ========================================

CREATE INDEX idx_admin_users_email ON public.admin_users(email);
CREATE INDEX idx_admin_users_ativo ON public.admin_users(ativo);
CREATE INDEX idx_categorias_ativo ON public.categorias(ativo);
CREATE INDEX idx_produtos_ativo ON public.produtos(ativo);
CREATE INDEX idx_produtos_categoria ON public.produtos(categoria_id);
CREATE INDEX idx_menu_items_ativo ON public.menu_items(ativo);
CREATE INDEX idx_menu_items_categoria ON public.menu_items(categoria_id);
CREATE INDEX idx_menu_items_disponivel ON public.menu_items(disponivel);
CREATE INDEX idx_planejamento_status ON public.planejamento_semanal(status);
CREATE INDEX idx_menu_diario_data ON public.menu_diario(data_planejada);
CREATE INDEX idx_menu_diario_planejamento ON public.menu_diario(planejamento_semanal_id);
CREATE INDEX idx_funcionarios_ativo ON public.funcionarios(ativo);
CREATE INDEX idx_gastos_data ON public.gastos(data_gasto);
CREATE INDEX idx_vendas_data ON public.vendas(data_venda);
CREATE INDEX idx_vendas_status ON public.vendas(status);

-- ========================================
-- PARTE 6: VIEWS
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
    COALESCE(vendas_stats.total_vendido, 0) as total_vendido,
    COALESCE(vendas_stats.receita_total, 0) as receita_total,
    COALESCE(vendas_stats.receita_total - (vendas_stats.total_vendido * mi.custo_ingredientes), 0) as lucro_total
FROM public.menu_items mi
LEFT JOIN public.categorias c ON c.id = mi.categoria_id
LEFT JOIN (
    SELECT 
        vd.menu_item_id,
        SUM(vd.quantidade) as total_vendido,
        SUM(vd.subtotal) as receita_total
    FROM public.vendas_detalhes vd
    JOIN public.vendas v ON v.id = vd.venda_id
    WHERE v.status = 'concluida'
    GROUP BY vd.menu_item_id
) vendas_stats ON vendas_stats.menu_item_id = mi.id
WHERE mi.ativo = true;

-- ========================================
-- PARTE 7: DADOS INICIAIS
-- ========================================

DO $$
DECLARE
    admin_id uuid;
    categoria_petiscos_id uuid;
    categoria_bebidas_id uuid;
    categoria_pratos_id uuid;
    categoria_sobremesas_id uuid;
    categoria_insumos_id uuid;
    planejamento_id uuid;
BEGIN
    -- Primeiro, vamos verificar e adicionar todas as colunas necessárias se não existirem
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'admin_users' AND column_name = 'nome') THEN
        ALTER TABLE public.admin_users ADD COLUMN nome character varying(255);
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'admin_users' AND column_name = 'cargo') THEN
        ALTER TABLE public.admin_users ADD COLUMN cargo character varying(100) DEFAULT 'admin';
    END IF;

    -- Inserir usuário admin com as credenciais fornecidas (incluindo a coluna 'name' que é obrigatória)
    INSERT INTO public.admin_users (name, nome, email, username, password_hash, cargo) VALUES 
    ('Rebeca Luize', 'Rebeca Luize', 'rebecaluize@gmail.com', 'rebecaluize', 'Restpedacinhodoceu@2025', 'administrador')
    RETURNING id INTO admin_id;

    -- Verificar se a tabela categorias existe, se não, criar uma estrutura básica
    IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'categorias') THEN
        CREATE TABLE public.categorias (
            id uuid NOT NULL DEFAULT gen_random_uuid(),
            nome character varying(255) NOT NULL,
            icone character varying(10),
            cor character varying(7),
            created_at timestamp with time zone DEFAULT now(),
            CONSTRAINT categorias_pkey PRIMARY KEY (id)
        );
    END IF;

    -- Inserir categorias padrão (limpar primeiro para evitar duplicatas)
    DELETE FROM public.categorias;
    INSERT INTO public.categorias (nome, icone, cor) VALUES 
    ('Petiscos', '🍤', '#FF5722'),
    ('Bebidas', '🥤', '#2196F3'),
    ('Pratos Principais', '🍽️', '#4CAF50'),
    ('Sobremesas', '🍰', '#E91E63'),
    ('Insumos', '📦', '#607D8B');

    -- Buscar IDs das categorias
    SELECT id INTO categoria_petiscos_id FROM public.categorias WHERE nome = 'Petiscos' LIMIT 1;
    SELECT id INTO categoria_bebidas_id FROM public.categorias WHERE nome = 'Bebidas' LIMIT 1;
    SELECT id INTO categoria_pratos_id FROM public.categorias WHERE nome = 'Pratos Principais' LIMIT 1;
    SELECT id INTO categoria_sobremesas_id FROM public.categorias WHERE nome = 'Sobremesas' LIMIT 1;
    SELECT id INTO categoria_insumos_id FROM public.categorias WHERE nome = 'Insumos' LIMIT 1;

    -- Verificar se a tabela produtos existe
    IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'produtos') THEN
        CREATE TABLE public.produtos (
            id uuid NOT NULL DEFAULT gen_random_uuid(),
            nome character varying(255) NOT NULL,
            categoria_id uuid REFERENCES public.categorias(id),
            preco decimal(10,2),
            custo decimal(10,2),
            estoque_atual integer DEFAULT 0,
            estoque_minimo integer DEFAULT 0,
            unidade character varying(50),
            created_at timestamp with time zone DEFAULT now(),
            CONSTRAINT produtos_pkey PRIMARY KEY (id)
        );
    END IF;

    -- Inserir produtos/insumos (limpar primeiro)
    DELETE FROM public.produtos;
    INSERT INTO public.produtos (nome, categoria_id, preco, custo, estoque_atual, estoque_minimo, unidade) VALUES 
    ('Camarão Grande', categoria_insumos_id, 45.00, 38.00, 5, 2, 'kg'),
    ('Queijo Coalho', categoria_insumos_id, 28.00, 22.00, 3, 1, 'kg'),
    ('Batata', categoria_insumos_id, 8.50, 6.00, 20, 5, 'kg'),
    ('Feijão Preto', categoria_insumos_id, 12.00, 8.50, 10, 3, 'kg'),
    ('Carne de Porco', categoria_insumos_id, 35.00, 28.00, 8, 2, 'kg'),
    ('Peixe Fresco', categoria_insumos_id, 32.00, 25.00, 5, 2, 'kg'),
    ('Água Mineral 500ml', categoria_bebidas_id, 4.00, 1.50, 50, 20, 'unidade'),
    ('Refrigerante 350ml', categoria_bebidas_id, 6.50, 2.20, 30, 10, 'unidade'),
    ('Cerveja 350ml', categoria_bebidas_id, 7.50, 2.80, 40, 15, 'unidade');

    -- Verificar se a tabela menu_items existe
    IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'menu_items') THEN
        CREATE TABLE public.menu_items (
            id uuid NOT NULL DEFAULT gen_random_uuid(),
            nome character varying(255) NOT NULL,
            descricao text,
            categoria_id uuid REFERENCES public.categorias(id),
            preco_venda decimal(10,2),
            custo_ingredientes decimal(10,2),
            tempo_preparo integer,
            dificuldade character varying(50),
            score_popularidade integer,
            porcoes integer DEFAULT 1,
            tags text[],
            criado_por uuid REFERENCES public.admin_users(id),
            calorias integer,
            proteina_g decimal(5,2),
            carboidratos_g decimal(5,2),
            gordura_g decimal(5,2),
            ativo boolean DEFAULT true,
            created_at timestamp with time zone DEFAULT now(),
            CONSTRAINT menu_items_pkey PRIMARY KEY (id)
        );
    END IF;

    -- Inserir itens do cardápio (limpar primeiro)
    DELETE FROM public.menu_items;
    INSERT INTO public.menu_items (nome, descricao, categoria_id, preco_venda, custo_ingredientes, tempo_preparo, dificuldade, score_popularidade, porcoes, tags, criado_por, calorias, proteina_g, carboidratos_g, gordura_g) VALUES 

    -- PETISCOS
    ('Caldinho de Feijão', 'Caldinho tradicional de feijão temperado', categoria_petiscos_id, 12.00, 4.50, 15, 'easy', 85, 1, '{tradicional, quente, comfort_food}', admin_id, 180, 8, 25, 2),
    ('Espetinho de Camarão c/ Queijo', 'Espetinho grelhado com camarão e queijo', categoria_petiscos_id, 18.50, 8.20, 12, 'easy', 90, 1, '{frutos_mar, grelhado, queijo}', admin_id, 220, 18, 5, 12),
    ('Fritas Porção', 'Porção generosa de batatas fritas crocantes', categoria_petiscos_id, 12.00, 4.00, 10, 'easy', 95, 1, '{batata, frito, acompanhamento}', admin_id, 320, 4, 45, 18),
    ('Camarão Alho e Óleo', 'Porção de camarão refogado no alho e óleo', categoria_petiscos_id, 32.00, 14.80, 10, 'easy', 95, 1, '{frutos_mar, camarao, alho_oleo}', admin_id, 280, 25, 3, 15),

    -- BEBIDAS
    ('Água Mineral', 'Água mineral natural gelada', categoria_bebidas_id, 4.00, 1.50, 1, 'easy', 90, 1, '{agua, natural, hidratante}', admin_id, 0, 0, 0, 0),
    ('Refrigerante', 'Refrigerante gelado - várias marcas', categoria_bebidas_id, 6.50, 2.20, 1, 'easy', 95, 1, '{refrigerante, gelado, gaseificado}', admin_id, 140, 0, 35, 0),
    ('Suco Natural', 'Suco natural de frutas da temporada', categoria_bebidas_id, 9.50, 3.80, 5, 'easy', 88, 1, '{natural, fruta, vitaminas}', admin_id, 120, 2, 28, 0),
    ('Cerveja Gelada', 'Cerveja gelada 350ml', categoria_bebidas_id, 7.50, 2.80, 1, 'easy', 90, 1, '{cerveja, gelada, alcoolica}', admin_id, 150, 1, 12, 0),

    -- PRATOS PRINCIPAIS
    ('Feijoada Completa', 'Feijoada tradicional com acompanhamentos', categoria_pratos_id, 35.00, 18.50, 120, 'medium', 88, 8, '{tradicional, brasileira, completa}', admin_id, 650, 35, 45, 28),
    ('Hambúrguer Artesanal', 'Hambúrguer gourmet com batata rústica', categoria_pratos_id, 16.50, 8.75, 25, 'easy', 95, 1, '{gourmet, rapido, popular}', admin_id, 580, 25, 35, 32),
    ('Peixe Frito', 'Peixe fresco frito com acompanhamentos', categoria_pratos_id, 35.00, 15.50, 25, 'medium', 88, 1, '{peixe, frito, tradicional}', admin_id, 380, 28, 15, 20),

    -- SOBREMESAS
    ('Petit Gateau', 'Petit gateau com sorvete de baunilha', categoria_sobremesas_id, 22.00, 8.50, 15, 'medium', 92, 1, '{chocolate, quente, sofisticado}', admin_id, 380, 6, 45, 18);

    -- Verificar se a tabela planejamento_semanal existe
    IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'planejamento_semanal') THEN
        CREATE TABLE public.planejamento_semanal (
            id uuid NOT NULL DEFAULT gen_random_uuid(),
            data_inicio date,
            data_fim date,
            status character varying(50) DEFAULT 'ativo',
            observacoes text,
            criado_por uuid REFERENCES public.admin_users(id),
            created_at timestamp with time zone DEFAULT now(),
            CONSTRAINT planejamento_semanal_pkey PRIMARY KEY (id)
        );
    END IF;

    -- Inserir planejamento semanal
    DELETE FROM public.planejamento_semanal;
    INSERT INTO public.planejamento_semanal (data_inicio, data_fim, status, observacoes, criado_por) VALUES 
    (CURRENT_DATE, CURRENT_DATE + INTERVAL '6 days', 'ativo', 'Semana inicial - banco recriado', admin_id)
    RETURNING id INTO planejamento_id;

    -- Verificar se a tabela menu_diario existe
    IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'menu_diario') THEN
        CREATE TABLE public.menu_diario (
            id uuid NOT NULL DEFAULT gen_random_uuid(),
            planejamento_semanal_id uuid REFERENCES public.planejamento_semanal(id),
            menu_item_id uuid REFERENCES public.menu_items(id),
            data_planejada date,
            periodo_refeicao character varying(50),
            quantidade_estimada integer DEFAULT 1,
            observacoes text,
            created_at timestamp with time zone DEFAULT now(),
            CONSTRAINT menu_diario_pkey PRIMARY KEY (id)
        );
    END IF;

    -- Inserir itens no planejamento diário
    DELETE FROM public.menu_diario;
    INSERT INTO public.menu_diario (planejamento_semanal_id, menu_item_id, data_planejada, periodo_refeicao, quantidade_estimada, observacoes) 
    SELECT 
        planejamento_id,
        mi.id,
        CURRENT_DATE,
        'almoco',
        15,
        'Item inicial'
    FROM public.menu_items mi 
    WHERE mi.nome IN ('Feijoada Completa', 'Hambúrguer Artesanal', 'Camarão Alho e Óleo') 
    LIMIT 3;

    -- Verificar se a tabela funcionarios existe
    IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'funcionarios') THEN
        CREATE TABLE public.funcionarios (
            id uuid NOT NULL DEFAULT gen_random_uuid(),
            nome character varying(255) NOT NULL,
            cpf character varying(14),
            telefone character varying(20),
            email character varying(255),
            cargo character varying(100),
            salario decimal(10,2),
            data_admissao date,
            ativo boolean DEFAULT true,
            created_at timestamp with time zone DEFAULT now(),
            CONSTRAINT funcionarios_pkey PRIMARY KEY (id)
        );
    END IF;

    -- Inserir funcionário de exemplo
    DELETE FROM public.funcionarios;
    INSERT INTO public.funcionarios (nome, cpf, telefone, email, cargo, salario, data_admissao) VALUES 
    ('João da Silva', '123.456.789-00', '(11) 99999-9999', 'joao@pedacinhoceu.com', 'Cozinheiro', 2500.00, CURRENT_DATE);

    -- Mensagens de sucesso
    RAISE NOTICE 'Banco de dados inicializado com sucesso!';
    RAISE NOTICE '✅ Admin criado: rebecaluize@gmail.com (username: rebecaluize)';
    RAISE NOTICE '✅ % categorias criadas', (SELECT COUNT(*) FROM public.categorias);
    RAISE NOTICE '✅ % produtos criados', (SELECT COUNT(*) FROM public.produtos);
    RAISE NOTICE '✅ % itens de menu criados', (SELECT COUNT(*) FROM public.menu_items);
    RAISE NOTICE '✅ 1 planejamento semanal ativo';
    RAISE NOTICE '✅ % itens no menu diário', (SELECT COUNT(*) FROM public.menu_diario);
    RAISE NOTICE '✅ 1 funcionário cadastrado';

EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE 'Erro durante execução: %', SQLERRM;
        RAISE NOTICE 'Detalhes do erro: %', SQLSTATE;
        RAISE;
END $$;

-- ========================================
-- PARTE 8: POLÍTICAS RLS
-- ========================================

-- Habilitar RLS nas tabelas
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categorias ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.produtos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_item_ingredientes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.planejamento_semanal ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_diario ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.funcionarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gastos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.salarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vendas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vendas_detalhes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.metricas_restaurante ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chatbot_conversas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chatbot_mensagens ENABLE ROW LEVEL SECURITY;

-- Criar políticas permissivas para todas as tabelas
CREATE POLICY "Enable all for admin_users" ON public.admin_users FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable all for categorias" ON public.categorias FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable all for produtos" ON public.produtos FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable all for menu_items" ON public.menu_items FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable all for menu_item_ingredientes" ON public.menu_item_ingredientes FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable all for planejamento_semanal" ON public.planejamento_semanal FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable all for menu_diario" ON public.menu_diario FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable all for funcionarios" ON public.funcionarios FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable all for gastos" ON public.gastos FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable all for salarios" ON public.salarios FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable all for vendas" ON public.vendas FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable all for vendas_detalhes" ON public.vendas_detalhes FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable all for metricas_restaurante" ON public.metricas_restaurante FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable all for chatbot_conversas" ON public.chatbot_conversas FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable all for chatbot_mensagens" ON public.chatbot_mensagens FOR ALL USING (true) WITH CHECK (true);

-- ========================================
-- CONFIRMAÇÃO FINAL
-- ========================================

SELECT 
    'RECONSTRUÇÃO COMPLETA CONCLUÍDA! ✅' as status,
    (SELECT COUNT(*) FROM public.admin_users) as admin_users,
    (SELECT COUNT(*) FROM public.categorias) as categorias,
    (SELECT COUNT(*) FROM public.produtos) as produtos,
    (SELECT COUNT(*) FROM public.menu_items) as itens_menu,
    (SELECT COUNT(*) FROM public.planejamento_semanal) as planejamentos,
    (SELECT COUNT(*) FROM public.menu_diario) as itens_diarios,
    (SELECT COUNT(*) FROM public.funcionarios) as funcionarios,
    'Tabela bd_ativo preservada ✅' as bd_ativo_status;

-- FIM DO SCRIPT COMPLETO