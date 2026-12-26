# 🧹 Instruções para Limpar e Recriar Tabelas

## 🚨 ATENÇÃO
Este script vai **APAGAR TODAS** as tabelas relacionadas ao menu planning e recriar do zero. Use apenas se tiver certeza!

## 📋 O que será removido:
- ❌ Todas as tabelas: `menu_items`, `planejamento_semanal`, `menu_diario`
- ❌ Todos os triggers existentes 
- ❌ Todas as views relacionadas
- ❌ Todas as funções customizadas
- ❌ **TODOS OS DADOS** dessas tabelas

## ✅ O que será criado:
- ✅ Tabelas limpas sem conflitos
- ✅ 12 itens de cardápio novos
- ✅ 1 planejamento semanal ativo
- ✅ 2 itens no planejamento diário
- ✅ Políticas RLS configuradas automaticamente

---

## 🎯 Como Executar:

### 1. 🌐 Acesse o Supabase
- URL: https://cxusoclwtixtjwghjlcj.supabase.co
- Vá em: **SQL Editor**

### 2. 📋 Execute o Script
1. Abra o arquivo: `menu_planning_clean_rebuild.sql`
2. **Copie TODO o conteúdo** (é um script longo)
3. **Cole no SQL Editor**
4. **Clique em "Run"**

### 3. ⏱️ Aguarde a Execução
- O script vai executar em várias etapas
- Pode demorar 30-60 segundos
- **Não interrompa** durante a execução

### 4. ✅ Confirme o Resultado
Deve aparecer algo como:
```
RECRIAÇÃO CONCLUÍDA! ✅
itens_menu: 12
planejamentos: 1  
itens_diarios: 2
```

---

## 🧪 Teste no App

### 1. 📱 Abra o App
- Vá em **"Planejamento do Cardápio"**
- Deve mostrar os 12 itens criados
- Pull to refresh para atualizar

### 2. 🔧 Teste de Escrita
- Vá em **"WriteTest"** no menu
- Execute os testes
- Deve mostrar **"FUNCIONANDO"** em verde

---

## 🔍 Verificar se Funcionou

### No Supabase:
1. **Table Editor** → `menu_items` → Deve ter 12 registros
2. **Table Editor** → `planejamento_semanal` → Deve ter 1 registro  
3. **Table Editor** → `menu_diario` → Deve ter 2 registros

### No App:
1. **Menu Planning** deve carregar sem erros
2. **WriteTest** deve passar todos os testes
3. Console deve mostrar logs com ✅

---

## 🆘 Se Der Erro

### Erro de Permissão:
```sql
-- Execute isso primeiro:
ALTER ROLE postgres SUPERUSER;
```

### Erro "relation does not exist":
- Ignore, é normal na limpeza
- Continue a execução

### Erro "already exists":  
- O script trata isso automaticamente
- Se persistir, execute em partes menores

---

## 📊 Dados que Serão Criados

### 🍤 Petiscos (4 itens):
- Caldinho de Feijão (R$ 12,00)
- Espetinho de Camarão c/ Queijo (R$ 18,50)
- Fritas Porção (R$ 12,00)
- Camarão Alho e Óleo (R$ 32,00)

### 🥤 Bebidas (4 itens):
- Água Mineral (R$ 4,00)
- Refrigerante (R$ 6,50)
- Suco Natural (R$ 9,50)
- Cerveja Gelada (R$ 7,50)

### 🍽️ Pratos Principais (3 itens):
- Feijoada Completa (R$ 35,00)
- Hambúrguer Artesanal (R$ 16,50)
- Peixe Frito (R$ 35,00)

### 🍰 Sobremesas (1 item):
- Petit Gateau (R$ 22,00)

---

## ✅ Resultado Final

Depois de executar o script:
- ✅ App funcionando sem erros
- ✅ Dados sendo salvos corretamente  
- ✅ Interface carregando normalmente
- ✅ Testes de escrita passando
- ✅ Políticas RLS configuradas

---

## 🔄 Se Quiser Refazer

Pode executar o script quantas vezes quiser. Ele sempre:
1. Remove tudo
2. Recria limpo
3. Insere dados novos

**Não há risco** de conflitos ou erros de "already exists".