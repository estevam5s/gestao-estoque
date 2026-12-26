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