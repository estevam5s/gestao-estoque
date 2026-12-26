# 🔧 Instruções para Resolver Problemas do Banco

## 📋 Passos para Diagnosticar e Corrigir

### 1. 🩺 Execute o Diagnóstico
1. **Abra o app** em seu dispositivo/emulador
2. **Acesse "Diagnostic"** no menu lateral (nova tela criada)
3. **Clique em "Executar Diagnóstico"**
4. **Analise os resultados**:
   - ✅ Verde = OK
   - ⚠️ Amarelo = Atenção  
   - ❌ Vermelho = Erro

### 2. 🗃️ Execute o Script SQL Simplificado
Se o diagnóstico mostrar que as tabelas não existem:

1. **Acesse seu painel do Supabase**:
   - URL: https://cxusoclwtixtjwghjlcj.supabase.co
   
2. **Vá para "SQL Editor"**

3. **Execute o arquivo**: `menu_planning_simplified.sql`
   - Este arquivo está na raiz do projeto
   - Copie todo o conteúdo e cole no SQL Editor
   - Clique em "Run"

### 3. 🔍 Verificar Conexão
Se ainda não funcionar, verifique:

#### ✅ Credenciais Corretas
No arquivo `src/config/supabase.js`:
```javascript
const supabaseUrl = 'https://cxusoclwtixtjwghjlcj.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...';
```

#### ✅ Tabelas Necessárias
Verifique se existem no Supabase:
- ✅ `admin_users` (já existe)
- ✅ `categorias` (já existe) 
- ✅ `produtos` (já existe)
- 🆕 `menu_items` (será criada pelo script)
- 🆕 `planejamento_semanal` (será criada pelo script)
- 🆕 `menu_diario` (será criada pelo script)

#### ✅ Permissões RLS (Row Level Security)
Se as tabelas existirem mas não aparecerem dados:

1. **No Supabase, vá em "Authentication" → "Policies"**
2. **Para cada nova tabela criada, adicione uma política**:
   - **Policy name**: `Enable all for authenticated users`
   - **Allowed operation**: `All`
   - **Target roles**: `authenticated`
   - **Using expression**: `true`

### 4. 🧪 Dados de Exemplo
O script `menu_planning_simplified.sql` já inclui:
- ✅ 12 itens de cardápio de exemplo
- ✅ 1 planejamento semanal ativo
- ✅ 2 itens no planejamento diário
- ✅ Categorias (Petiscos, Bebidas, Pratos Principais, Sobremesas)

### 5. 🚨 Troubleshooting Comum

#### Problema: "Nenhum item cadastrado"
**Solução**:
1. Execute o diagnóstico
2. Verifique se `menu_items` existe
3. Execute o script SQL
4. Atualize o app (pull to refresh)

#### Problema: "Erro de conexão"
**Solução**:
1. Verifique internet
2. Confirme credenciais do Supabase
3. Teste no browser: https://cxusoclwtixtjwghjlcj.supabase.co

#### Problema: "Tabela não existe"
**Solução**:
1. Execute `menu_planning_simplified.sql`
2. Aguarde alguns segundos
3. Recarregue o app

### 6. 📱 Testando o App

Após executar o script:

1. **Abra "Planejamento do Cardápio"**
2. **Deve mostrar**:
   - Lista de itens do cardápio
   - Planejamento semanal ativo
   - Análise de lucratividade básica
   
3. **Pull to refresh** para atualizar dados

### 7. 🆘 Se Ainda Não Funcionar

**Logs para verificar**:
1. Abra o console do React Native
2. Procure por mensagens com emoji:
   - 🔍 = Buscando dados
   - ✅ = Sucesso
   - ❌ = Erro
   - ⚠️ = Aviso

**Me informe**:
- Resultado do diagnóstico
- Mensagens de erro no console
- Screenshots da tela de diagnóstico

---

## 📚 Arquivos Importantes

- **`menu_planning_simplified.sql`** - Script para criar tabelas
- **`src/services/diagnosticService.js`** - Testa conexão
- **`src/screens/diagnostic/DiagnosticScreen.js`** - Tela de diagnóstico
- **`src/services/menuPlanningService.js`** - Integração com banco

---

## 🎯 Objetivo Final

Após seguir todos os passos, você deve conseguir:
- ✅ Ver itens do cardápio
- ✅ Acessar planejamento semanal
- ✅ Visualizar análise de lucratividade
- ✅ Navegar sem erros na tela de planejamento