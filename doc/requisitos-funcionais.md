# Requisitos Funcionais - Sistema de Gestão de Estoque "Pedacinho do Céu"

## 1. Autenticação e Autorização

### RF001 - Login de Usuário
- **Descrição**: O sistema deve permitir que usuários autorizados façam login
- **Critérios de Aceite**:
  - Validação de email e senha
  - Suporte aos perfis: admin, gerente, controlador de estoque
  - Mensagens de erro claras para credenciais inválidas
  - Redirecionamento automático após login bem-sucedido

### RF002 - Controle de Sessão
- **Descrição**: O sistema deve manter sessão de usuário autenticado
- **Critérios de Aceite**:
  - Token de autenticação persistente
  - Logout automático em caso de inatividade
  - Renovação automática de token

### RF003 - Controle de Permissões
- **Descrição**: Diferentes níveis de acesso conforme perfil do usuário
- **Critérios de Aceite**:
  - Admin: acesso total ao sistema
  - Gerente: acesso a relatórios e configurações
  - Controlador: acesso a estoque e movimentações

## 2. Gestão de Produtos

### RF004 - Cadastro de Produtos
- **Descrição**: Permitir cadastrar novos produtos no sistema
- **Critérios de Aceite**:
  - Campos obrigatórios: nome, categoria, preço, custo
  - Campos opcionais: descrição, código de barras, localização, imagem
  - Validação de dados antes do salvamento
  - Integração com categorias existentes

### RF005 - Consulta de Produtos
- **Descrição**: Visualizar lista de produtos cadastrados
- **Critérios de Aceite**:
  - Listagem paginada de produtos
  - Filtros por categoria, status (ativo/inativo)
  - Busca por nome ou código
  - Ordenação por diferentes campos

### RF006 - Edição de Produtos
- **Descrição**: Modificar informações de produtos existentes
- **Critérios de Aceite**:
  - Edição de todos os campos cadastrais
  - Histórico de alterações
  - Confirmação antes de salvar mudanças críticas

### RF007 - Desativação de Produtos
- **Descrição**: Desativar produtos sem excluí-los do sistema
- **Critérios de Aceite**:
  - Soft delete (marcação como inativo)
  - Produtos inativos não aparecem em operações ativas
  - Possibilidade de reativação

## 3. Controle de Estoque

### RF008 - Visualização de Estoque Atual
- **Descrição**: Consultar quantidades em estoque de cada produto
- **Critérios de Aceite**:
  - Exibição de quantidade atual, mínima e máxima
  - Indicadores visuais para estoque baixo/crítico
  - Filtros por categoria e status

### RF009 - Entrada de Mercadorias
- **Descrição**: Registrar entrada de produtos no estoque
- **Critérios de Aceite**:
  - Seleção de produto e fornecedor
  - Informação de quantidade, custo unitário e número da nota fiscal
  - Atualização automática do estoque
  - Geração de comprovante da movimentação

### RF010 - Saída de Mercadorias
- **Descrição**: Registrar saída de produtos do estoque
- **Critérios de Aceite**:
  - Seleção de produto e motivo (venda, perda, transferência)
  - Validação de quantidade disponível
  - Atualização automática do estoque
  - Registro da movimentação

### RF011 - Ajuste de Estoque
- **Descrição**: Corrigir discrepâncias no estoque
- **Critérios de Aceite**:
  - Especificação da quantidade correta
  - Justificativa obrigatória para o ajuste
  - Registro da diferença encontrada
  - Histórico de ajustes

### RF012 - Alertas de Estoque Baixo
- **Descrição**: Notificar quando produtos atingem estoque mínimo
- **Critérios de Aceite**:
  - Verificação automática dos níveis mínimos
  - Notificações visuais no dashboard
  - Lista de produtos em falta
  - Sugestões de reposição

## 4. Planejamento de Cardápio

### RF013 - Cadastro de Itens do Cardápio
- **Descrição**: Criar itens do cardápio com receitas e custos
- **Critérios de Aceite**:
  - Informações básicas: nome, descrição, categoria, preço
  - Receita com ingredientes e quantidades
  - Cálculo automático do custo baseado nos ingredientes
  - Tempo de preparo e dificuldade

### RF014 - Planejamento Semanal
- **Descrição**: Planejar cardápio para a semana
- **Critérios de Aceite**:
  - Seleção de itens por dia e período (almoço/jantar)
  - Estimativa de quantidades e receita
  - Verificação automática de disponibilidade de ingredientes
  - Aprovação do planejamento

### RF015 - Análise de Lucratividade
- **Descrição**: Analisar rentabilidade dos itens do cardápio
- **Critérios de Aceite**:
  - Cálculo de margem de lucro por item
  - Comparação de performance de vendas
  - Relatórios de itens mais lucrativos
  - Sugestões de otimização de preços

### RF016 - Controle de Ingredientes
- **Descrição**: Gerenciar demanda de ingredientes para o cardápio
- **Critérios de Aceite**:
  - Cálculo automático da necessidade de ingredientes
  - Status de disponibilidade (disponível/atenção/crítico)
  - Integração com controle de estoque
  - Sugestões de compra

## 5. Gestão Financeira

### RF017 - Registro de Vendas
- **Descrição**: Cadastrar vendas realizadas no estabelecimento
- **Critérios de Aceite**:
  - Informações da venda: funcionário, produtos, quantidades
  - Cálculo automático de totais e descontos
  - Múltiplas formas de pagamento
  - Geração de comprovante

### RF018 - Controle de Funcionários
- **Descrição**: Cadastrar e gerenciar informações dos funcionários
- **Critérios de Aceite**:
  - Dados pessoais e profissionais
  - Controle de salários e comissões
  - Histórico de atividades
  - Relatórios de performance

### RF019 - Registro de Gastos
- **Descrição**: Controlar gastos operacionais do estabelecimento
- **Critérios de Aceite**:
  - Categorização de gastos (operacional, administrativo, etc.)
  - Data, valor e descrição detalhada
  - Anexação de comprovantes
  - Relatórios por período e categoria

### RF020 - Métricas do Restaurante
- **Descrição**: Acompanhar indicadores de performance diários
- **Critérios de Aceite**:
  - Vendas do dia, número de pedidos, ticket médio
  - Custos de produtos e funcionários
  - Cálculo de lucro bruto e margem
  - Histórico comparativo

## 6. Fornecedores

### RF021 - Cadastro de Fornecedores
- **Descrição**: Gerenciar informações dos fornecedores
- **Critérios de Aceite**:
  - Dados de contato e endereço
  - Produtos fornecidos
  - Histórico de compras
  - Avaliações e observações

### RF022 - Gestão de Pedidos
- **Descrição**: Controlar pedidos aos fornecedores
- **Critérios de Aceite**:
  - Criação de pedidos baseada no estoque mínimo
  - Acompanhamento de status de entrega
  - Registro de recebimento
  - Integração com entrada de estoque

## 7. Relatórios e Analytics

### RF023 - Dashboard Principal
- **Descrição**: Visão geral dos principais indicadores
- **Critérios de Aceite**:
  - Indicadores em tempo real
  - Gráficos de performance
  - Alertas importantes
  - Acesso rápido às funcionalidades

### RF024 - Relatórios de Estoque
- **Descrição**: Gerar relatórios detalhados sobre estoque
- **Critérios de Aceite**:
  - Movimentações por período
  - Produtos mais vendidos
  - Análise de giro de estoque
  - Projeções de necessidade

### RF025 - Relatórios Financeiros
- **Descrição**: Análises financeiras do estabelecimento
- **Critérios de Aceite**:
  - Demonstrativos de resultado
  - Fluxo de caixa
  - Análise de custos
  - Comparativos mensais/anuais

## 8. Inteligência Artificial

### RF026 - Chatbot de Suporte
- **Descrição**: Assistente virtual para dúvidas operacionais
- **Critérios de Aceite**:
  - Respostas automáticas para perguntas frequentes
  - Acesso ao histórico de conversas
  - Escalamento para suporte humano
  - Aprendizado baseado nas interações

### RF027 - Análises Preditivas
- **Descrição**: Previsões baseadas em dados históricos
- **Critérios de Aceite**:
  - Previsão de demanda de produtos
  - Sugestões de compra inteligentes
  - Identificação de padrões de venda
  - Otimização de cardápio

## 9. Backup e Exportação

### RF028 - Backup Automático
- **Descrição**: Backup automático dos dados do sistema
- **Critérios de Aceite**:
  - Backup diário automático
  - Armazenamento em nuvem seguro
  - Possibilidade de restauração
  - Notificações de status

### RF029 - Exportação de Dados
- **Descrição**: Exportar dados para análise externa
- **Critérios de Aceite**:
  - Formatos: Excel, CSV, PDF
  - Filtros por período e categoria
  - Agendamento de relatórios
  - Envio automático por email

## 10. Configurações e Administração

### RF030 - Gerenciamento de Usuários
- **Descrição**: Administrar contas de usuário do sistema
- **Critérios de Aceite**:
  - Criação, edição e desativação de usuários
  - Definição de perfis e permissões
  - Reset de senhas
  - Logs de atividades dos usuários

### RF031 - Configurações Gerais
- **Descrição**: Personalizar configurações do sistema
- **Critérios de Aceite**:
  - Dados da empresa
  - Parâmetros de estoque (alertas, limites)
  - Configurações de impostos
  - Integração com sistemas externos