# 🔒 Configuração de Políticas RLS (Row Level Security) no Supabase

## 🚨 Problema Identificado
O app não consegue salvar dados porque as **políticas RLS (Row Level Security)** estão bloqueando as operações de escrita.

## 🔧 Solução: Configurar Políticas no Supabase

### 1. 🌐 Acesse seu Painel Supabase
- URL: **https://cxusoclwtixtjwghjlcj.supabase.co**
- Faça login com suas credenciais

### 2. 🛡️ Configure Políticas RLS

#### Passo 1: Vá para Authentication → Policies

#### Passo 2: Para CADA tabela, adicione as políticas abaixo:

---

## 📋 POLÍTICAS PARA CADA TABELA

### 🏷️ Tabela: `categorias`
```sql
-- Política de Leitura
CREATE POLICY "Enable read for all users" ON public.categorias
FOR SELECT 
USING (true);

-- Política de Inserção
CREATE POLICY "Enable insert for authenticated users" ON public.categorias
FOR INSERT 
WITH CHECK (true);

-- Política de Atualização
CREATE POLICY "Enable update for authenticated users" ON public.categorias
FOR UPDATE 
USING (true)
WITH CHECK (true);

-- Política de Exclusão
CREATE POLICY "Enable delete for authenticated users" ON public.categorias
FOR DELETE 
USING (true);
```

### 🛍️ Tabela: `produtos`
```sql
-- Política de Leitura
CREATE POLICY "Enable read for all users" ON public.produtos
FOR SELECT 
USING (true);

-- Política de Inserção
CREATE POLICY "Enable insert for authenticated users" ON public.produtos
FOR INSERT 
WITH CHECK (true);

-- Política de Atualização
CREATE POLICY "Enable update for authenticated users" ON public.produtos
FOR UPDATE 
USING (true)
WITH CHECK (true);

-- Política de Exclusão
CREATE POLICY "Enable delete for authenticated users" ON public.produtos
FOR DELETE 
USING (true);
```

### 👥 Tabela: `admin_users`
```sql
-- Política de Leitura
CREATE POLICY "Enable read for all users" ON public.admin_users
FOR SELECT 
USING (true);

-- Política de Inserção
CREATE POLICY "Enable insert for authenticated users" ON public.admin_users
FOR INSERT 
WITH CHECK (true);

-- Política de Atualização
CREATE POLICY "Enable update for authenticated users" ON public.admin_users
FOR UPDATE 
USING (true)
WITH CHECK (true);
```

### 🍽️ Tabela: `menu_items` (se existir)
```sql
-- Política de Leitura
CREATE POLICY "Enable read for all users" ON public.menu_items
FOR SELECT 
USING (true);

-- Política de Inserção
CREATE POLICY "Enable insert for authenticated users" ON public.menu_items
FOR INSERT 
WITH CHECK (true);

-- Política de Atualização
CREATE POLICY "Enable update for authenticated users" ON public.menu_items
FOR UPDATE 
USING (true)
WITH CHECK (true);

-- Política de Exclusão
CREATE POLICY "Enable delete for authenticated users" ON public.menu_items
FOR DELETE 
USING (true);
```

### 📅 Tabela: `planejamento_semanal` (se existir)
```sql
-- Política de Leitura
CREATE POLICY "Enable read for all users" ON public.planejamento_semanal
FOR SELECT 
USING (true);

-- Política de Inserção
CREATE POLICY "Enable insert for authenticated users" ON public.planejamento_semanal
FOR INSERT 
WITH CHECK (true);

-- Política de Atualização
CREATE POLICY "Enable update for authenticated users" ON public.planejamento_semanal
FOR UPDATE 
USING (true)
WITH CHECK (true);
```

### 📋 Tabela: `menu_diario` (se existir)
```sql
-- Política de Leitura
CREATE POLICY "Enable read for all users" ON public.menu_diario
FOR SELECT 
USING (true);

-- Política de Inserção
CREATE POLICY "Enable insert for authenticated users" ON public.menu_diario
FOR INSERT 
WITH CHECK (true);

-- Política de Atualização
CREATE POLICY "Enable update for authenticated users" ON public.menu_diario
FOR UPDATE 
USING (true)
WITH CHECK (true);

-- Política de Exclusão
CREATE POLICY "Enable delete for authenticated users" ON public.menu_diario
FOR DELETE 
USING (true);
```

---

## 🚀 MÉTODO RÁPIDO: Script SQL Completo

**Cole este script no SQL Editor do Supabase:**

```sql
-- ========================================
-- CONFIGURAÇÃO COMPLETA DE POLÍTICAS RLS
-- ========================================

-- CATEGORIAS
CREATE POLICY "Enable all for categorias" ON public.categorias FOR ALL USING (true) WITH CHECK (true);

-- PRODUTOS  
CREATE POLICY "Enable all for produtos" ON public.produtos FOR ALL USING (true) WITH CHECK (true);

-- ADMIN_USERS
CREATE POLICY "Enable all for admin_users" ON public.admin_users FOR ALL USING (true) WITH CHECK (true);

-- MENU_ITEMS (se existir)
CREATE POLICY "Enable all for menu_items" ON public.menu_items FOR ALL USING (true) WITH CHECK (true);

-- PLANEJAMENTO_SEMANAL (se existir)
CREATE POLICY "Enable all for planejamento_semanal" ON public.planejamento_semanal FOR ALL USING (true) WITH CHECK (true);

-- MENU_DIARIO (se existir)
CREATE POLICY "Enable all for menu_diario" ON public.menu_diario FOR ALL USING (true) WITH CHECK (true);

-- Confirmar configuração
SELECT 'Políticas RLS configuradas com sucesso!' as status;
```

---

## ✅ Como Testar se Funcionou

### 1. 📱 No App
1. Abra o app
2. Vá em **"WriteTest"** no menu lateral
3. Clique em **"Executar Testes"**
4. Deve mostrar **"FUNCIONANDO"** em verde

### 2. 🖥️ No Supabase
1. Vá em **Table Editor**
2. Tente **inserir manualmente** um registro
3. Deve funcionar sem erro

---

## 🔍 Verificar Políticas Existentes

**No SQL Editor, execute:**
```sql
SELECT 
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd,
    qual,
    with_check
FROM pg_policies 
WHERE schemaname = 'public'
ORDER BY tablename, policyname;
```

---

## 🆘 Se Ainda Não Funcionar

### Opção 1: Desabilitar RLS Temporariamente
```sql
-- CUIDADO: Só para testes!
ALTER TABLE public.categorias DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.produtos DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_users DISABLE ROW LEVEL SECURITY;
```

### Opção 2: Recriar as Tabelas
Se nada funcionar, pode ser necessário recriar as tabelas.

### Opção 3: Verificar Service Key
Confirme se está usando a **service_role key** ao invés da **anon key** para operações administrativas.

---

## 📞 Suporte
Se continuar com problemas:
1. Execute o **teste de escrita** no app
2. **Screenshot** dos resultados
3. Verifique o **console** do navegador/React Native
4. Compartilhe os **logs de erro**

---

## 🎯 Resultado Esperado
Após configurar as políticas:
- ✅ Conseguir inserir produtos
- ✅ Conseguir inserir categorias  
- ✅ Conseguir inserir itens de menu
- ✅ App funcionando 100% para operações de escrita