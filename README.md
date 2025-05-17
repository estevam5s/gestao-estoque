# 🏖️ Pedacinho do Céu - Sistema de Gestão de Estoque

<div align="center">
  <img src="https://img.shields.io/badge/React%20Native-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" />
  <img src="https://img.shields.io/badge/Expo-000020?style=for-the-badge&logo=expo&logoColor=white" />
  <img src="https://img.shields.io/badge/Google%20Gemini-8E75B2?style=for-the-badge&logo=googlegemini&logoColor=white" />
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" />
</div>

<div align="center">
  <h3>Sistema de Gestão Inteligente para Restaurante de Praia</h3>
  <p>Uma solução completa e moderna para controle de estoque com análises alimentadas por IA</p>
</div>

---

## 📋 Índice

- [🌊 Sobre o Projeto](#-sobre-o-projeto)
- [✨ Funcionalidades](#-funcionalidades)
- [🛠️ Tecnologias Utilizadas](#️-tecnologias-utilizadas)
- [📋 Requisitos do Sistema](#-requisitos-do-sistema)
- [🚀 Instalação](#-instalação)
- [👥 Usuários de Teste](#-usuários-de-teste)
- [📱 Como Usar](#-como-usar)
- [🤖 Integração com IA](#-integração-com-ia)
- [📁 Estrutura do Projeto](#-estrutura-do-projeto)
- [⚙️ Configurações Avançadas](#️-configurações-avançadas)
- [🔧 Solução de Problemas](#-solução-de-problemas)
- [🤝 Contribuições](#-contribuições)
- [📄 Licença](#-licença)
- [📞 Contato](#-contato)

---

## 🌊 Sobre o Projeto

O **Pedacinho do Céu** é um sistema de gestão de estoque desenvolvido especialmente para restaurantes de praia. Combina uma interface moderna e intuitiva com tecnologia de IA para oferecer insights inteligentes sobre gerenciamento de inventário, previsão de demanda e otimização de custos.

### 🎯 Objetivos

- **Simplificar** o controle de estoque em restaurantes
- **Automatizar** alertas de reposição
- **Otimizar** custos através de análises inteligentes
- **Prevenir** desperdícios com recomendações da IA
- **Facilitar** tomadas de decisão com dashboards visuais

---

## ✨ Funcionalidades

### 🔐 **Sistema de Autenticação**
- Login seguro com diferentes níveis de acesso
- Sessão persistente
- Gestão de permissões por perfil de usuário

### 📊 **Dashboard Analítico**
- Estatísticas em tempo real
- Gráficos de valor por categoria
- Alertas automáticos de estoque baixo
- Recomendações personalizadas da IA
- Histórico de movimentações recentes

### 📦 **Gestão de Estoque**
- ✅ CRUD completo de produtos
- ✅ Categorização inteligente
- ✅ Busca e filtros avançados
- ✅ Controle de quantidades mínimas
- ✅ Campos personalizáveis
- ✅ Upload de imagens de produtos

### 🔄 **Movimentações de Estoque**
- Registro de entradas e saídas
- Histórico completo com filtros
- Justificativas para movimentações
- Rastreabilidade total

### 📈 **Relatórios e Análises**
- Gráfico de valor por categoria
- Análise de movimentações dos últimos 7 dias
- Lista de produtos com estoque crítico
- Exportação de dados

### 🤖 **Inteligência Artificial (Google Gemini)**
- **Previsão de Demanda**: Análise de padrões de consumo
- **Redução de Desperdício**: Estratégias para minimizar perdas
- **Otimização de Cardápio**: Sugestões baseadas no estoque
- **Otimização de Custos**: Identificação de oportunidades de economia
- **Recomendações de Fornecedores**: Estratégias de compra

### 🔔 **Sistema de Notificações**
- Alertas de estoque baixo
- Notificações push
- Histórico de alertas
- Badges de contagem

### ⚙️ **Configurações Avançadas**
- Perfil do usuário
- Configurações de notificações
- Modo escuro (preparado)
- Backup automático
- Exportação/importação de dados

---

## 🛠️ Tecnologias Utilizadas

### **Frontend**
- **React Native** 0.72+ - Framework móvel
- **Expo** 49+ - Plataforma de desenvolvimento
- **React Navigation** 6+ - Navegação
- **React Native Paper** 5+ - UI Components
- **React Native Chart Kit** - Gráficos e visualizações

### **APIs e Serviços**
- **Google Gemini API** - Inteligência Artificial
- **Axios** - Cliente HTTP
- **AsyncStorage** - Armazenamento local

### **Ferramentas de Desenvolvimento**
- **JavaScript/ES6+** - Linguagem principal
- **React Hooks** - Gerenciamento de estado
- **Context API** - Estado global

---

## 📋 Requisitos do Sistema

### **Requisitos Mínimos**
- **Node.js**: 16.0 ou superior
- **npm**: 8.0 ou superior
- **Expo CLI**: Última versão
- **Dispositivo Android**: 6.0+ (API 23+)
- **Dispositivo iOS**: 11.0+

### **Requisitos Recomendados**
- **Node.js**: 18.0 ou superior
- **npm**: 9.0 ou superior
- **RAM**: 4GB ou mais
- **Armazenamento**: 2GB de espaço livre
- **Conexão Internet**: Para funcionalidades de IA

---

## 🚀 Instalação

### **1. Clone o Repositório**
```bash
git clone https://github.com/seu-usuario/pedacinho-do-ceu-gestao.git
cd pedacinho-do-ceu-gestao
```

### **2. Instale as Dependências**
```bash
npm install
```

### **3. Configure as Variáveis de Ambiente**
Crie um arquivo `.env` na raiz do projeto:
```env
GEMINI_API_KEY=AIzaSyDcaS8YVWu0lRc4Zu4IydLnLrY7NiEutYY
```

### **4. Execute o Projeto**
```bash
# Inicia o servidor de desenvolvimento
npx expo start

# Para Android
npx expo start --android

# Para iOS
npx expo start --ios

# Para Web
npx expo start --web
```

### **5. Escaneie o QR Code**
- **Android**: Use o app Expo Go
- **iOS**: Use a câmera nativa ou Expo Go

---

## 👥 Usuários de Teste

O sistema vem com três perfis de usuário pré-configurados para demonstração:

### 🔑 **Administrador**
- **Usuário**: `admin`
- **Senha**: `admin123`
- **Permissões**:
  - ✅ Acesso completo ao sistema
  - ✅ Gerenciamento de usuários
  - ✅ Configurações avançadas
  - ✅ Todos os relatórios
  - ✅ Análises de IA

### 👨‍💼 **Gerente do Restaurante**
- **Usuário**: `gerente`
- **Senha**: `gerente123`
- **Permissões**:
  - ✅ Gestão de estoque
  - ✅ Visualização de relatórios
  - ✅ Análises de IA
  - ✅ Configurações básicas
  - ❌ Gerenciamento de usuários

### 📦 **Controle de Estoque**
- **Usuário**: `estoque`
- **Senha**: `estoque123`
- **Permissões**:
  - ✅ Movimentações de estoque
  - ✅ Cadastro de produtos
  - ✅ Relatórios básicos
  - ❌ Análises de IA
  - ❌ Configurações avançadas

---

## 📱 Como Usar

### **Primeiro Acesso**
1. Abra o aplicativo
2. Faça login com uma das credenciais acima
3. Explore o dashboard para ver as estatísticas
4. Configure notificações nas configurações

### **Gerenciando Produtos**

#### **Adicionar Produto**
1. Acesse **Estoque** → Botão **+**
2. Preencha as informações:
   - Nome do produto
   - Categoria
   - Quantidade inicial
   - Quantidade mínima
   - Preço unitário
3. Salve o produto

#### **Editar Produto**
1. Toque no produto desejado
2. Selecione **Editar**
3. Modifique as informações
4. Salve as alterações

#### **Registrar Movimentação**
1. Acesse os detalhes do produto
2. Toque em **Registrar Movimentação**
3. Escolha entre **Entrada** ou **Saída**
4. Informe a quantidade
5. Adicione observações (opcional)
6. Confirme a operação

### **Visualizando Relatórios**

#### **Dashboard Principal**
- Estatísticas gerais do estoque
- Alertas de estoque baixo
- Gráficos de categorias
- Últimas movimentações

#### **Relatórios Detalhados**
1. Acesse **Relatórios**
2. Escolha entre:
   - Valor por Categoria
   - Movimentações Recentes
   - Estoque Baixo
3. Analise os gráficos e tabelas

---

## 🤖 Integração com IA

### **Configuração da API**
A integração usa a Google Gemini API. A chave já está configurada no código, mas você pode usar sua própria:

```javascript
const GEMINI_API_KEY = 'sua_chave_aqui';
```

### **Tipos de Análise**

#### **1. Previsão de Demanda**
- Analisa histórico de consumo
- Considera sazonalidade
- Sugere quantidades de compra
- Propõe calendário de reposição

#### **2. Redução de Desperdício**
- Identifica itens perecíveis
- Sugere técnicas de armazenamento
- Propõe aproveitamento integral
- Sistema de monitoramento de validade

#### **3. Otimização de Cardápio**
- Analisa ingredientes disponíveis
- Sugere pratos rentáveis
- Estratégias de precificação
- Rotação de cardápio

#### **4. Otimização de Custos**
- Análise de custos por categoria
- Sugestões de fornecedores
- Estratégias de compra em volume
- Cálculo de economia potencial

#### **5. Recomendações de Fornecedores**
- Segmentação por categoria
- Critérios de seleção
- Calendário de compras
- Políticas de negociação

---

## 📁 Estrutura do Projeto

```
PedacinhoDoGestao/
│
├── 📱 App.js                 # Componente principal
├── 📄 app.json              # Configurações do Expo
├── 📄 babel.config.js       # Configurações do Babel
├── 📄 package.json          # Dependências do projeto
├── 📄 README.md             # Documentação
│
├── 📂 assets/               # Recursos estáticos
│   ├── 🖼️ icon.png         # Ícone do app
│   ├── 🖼️ splash.png       # Tela de splash
│   └── 🖼️ adaptive-icon.png # Ícone adaptativo
│
└── 📂 src/                  # Código fonte (estrutura lógica)
    ├── 📂 components/       # Componentes reutilizáveis
    ├── 📂 screens/          # Telas do aplicativo
    ├── 📂 services/         # Serviços (API, Storage)
    ├── 📂 styles/           # Estilos e tema
    └── 📂 utils/            # Utilitários
```

---

## ⚙️ Configurações Avançadas

### **Personalização do Tema**
```javascript
const theme = {
  colors: {
    primary: '#0077B6',      // Azul principal
    secondary: '#00B4D8',    // Azul secundário
    background: '#F0F7F9',   // Fundo claro
    surface: '#FFFFFF',      // Superfícies
    text: '#333333',         // Texto principal
    error: '#CF6679',        // Erro
    success: '#2dc653',      // Sucesso
    warning: '#ffaa00',      // Aviso
  }
};
```

### **Configuração de Notificações**
```javascript
// Intervalo de verificação de estoque baixo
const CHECK_INTERVAL = 60000; // 1 minuto

// Limite para estoque crítico
const CRITICAL_STOCK_RATIO = 0.5; // 50% do mínimo
```

### **Configuração da IA**
```javascript
// Configurações da API Gemini
const AI_CONFIG = {
  temperature: 0.7,     // Criatividade das respostas
  topK: 40,            // Diversidade de tokens
  topP: 0.95,          // Probabilidade cumulativa
  maxTokens: 2048,     // Tamanho máximo da resposta
};
```

---

## 🔧 Solução de Problemas

### **Problemas Comuns**

#### **Erro de Build**
```bash
# Limpar cache
npx expo start --clear

# Reinstalar dependências
rm -rf node_modules
npm install
```

#### **Problemas com IA**
- Verifique a chave da API Gemini
- Confirme a conexão com internet
- Consulte logs de erro no console

#### **Problemas de Navegação**
```bash
# Reinstalar React Navigation
npm uninstall @react-navigation/native @react-navigation/stack @react-navigation/drawer
npm install @react-navigation/native @react-navigation/stack @react-navigation/drawer
```

#### **AsyncStorage Issues**
```bash
# Limpar storage (desenvolvimento)
import AsyncStorage from '@react-native-async-storage/async-storage';
AsyncStorage.clear();
```

### **Logs de Debug**
```javascript
// Ativar logs detalhados
console.log('Debug ativo');

// Verificar estado da aplicação
console.log('Estado do usuário:', user);
console.log('Dados do estoque:', inventory);
```

---

## 🤝 Contribuições

Contribuições são muito bem-vindas! Siga estes passos:

### **Como Contribuir**
1. Fork o projeto
2. Crie uma branch (`git checkout -b feature/nova-funcionalidade`)
3. Commit suas mudanças (`git commit -m 'Adiciona nova funcionalidade'`)
4. Push para a branch (`git push origin feature/nova-funcionalidade`)
5. Abra um Pull Request

### **Diretrizes**
- 📝 Mantenha o código bem documentado
- ✅ Teste suas alterações
- 🎨 Siga o padrão de estilo existente
- 📚 Atualize a documentação quando necessário

### **Reportar Bugs**
Use o template de issue:

```markdown
**Descrição do Bug**
Descrição clara do problema.

**Passos para Reproduzir**
1. Vá para '...'
2. Clique em '...'
3. Veja o erro

**Comportamento Esperado**
O que deveria acontecer.

**Screenshots**
Se aplicável, adicione screenshots.

**Ambiente**
- OS: [iOS/Android]
- Versão: [ex. 1.0.0]
- Dispositivo: [ex. iPhone 12]
```

### **📋 Roadmap**

#### **Versão 1.1.0**
- [ ] Modo escuro completo
- [ ] Backup na nuvem
- [ ] Notificações push
- [ ] Código de barras/QR Code

#### **Versão 1.2.0**
- [ ] Multi-idiomas
- [ ] Gestão de fornecedores
- [ ] Integração com sistemas de pagamento
- [ ] Relatórios em PDF

#### **Versão 2.0.0**
- [ ] Versão web
- [ ] Backend com API REST
- [ ] Multi-tenancy
- [ ] Análises preditivas avançadas

---

## 📄 Licença

Este projeto está licenciado sob a MIT License - veja o arquivo LICENSE para detalhes.

```
MIT License

Copyright (c) 2025 Pedacinho do Céu

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

---

## 📞 Contato

### **Informações do Projeto**
- **Nome**: Pedacinho do Céu - Sistema de Gestão de Estoque
- **Versão**: 1.0.0
- **Licença**: MIT

### **Suporte Técnico**
- 📧 **Email**: suporte@pedacinhodoceugstao.com.br
- 💬 **Issues**: [GitHub Issues](https://github.com/seu-usuario/pedacinho-do-ceu-gestao/issues)
- 📖 **Documentação**: [Wiki do Projeto](https://github.com/seu-usuario/pedacinho-do-ceu-gestao/wiki)

### **Redes Sociais**
- 🐦 **Twitter**: [@PedacinhoCeu](https://twitter.com/PedacinhoCeu)
- 📘 **Facebook**: [Pedacinho do Céu](https://facebook.com/pedacinhoceu)
- 📸 **Instagram**: [@pedacinho_do_ceu](https://instagram.com/pedacinho_do_ceu)

---

<div align="center">
  <h3>🏖️ Desenvolvido com ❤️ para o Pedacinho do Céu 🏖️</h3>
  <p><i>"Gestão inteligente para o seu paraíso gastronômico"</i></p>
  <img src="https://img.shields.io/badge/Made%20with-❤️-red?style=for-the-badge" />
  <img src="https://img.shields.io/badge/Powered%20by-AI-blue?style=for-the-badge" />
  <img src="https://img.shields.io/badge/Beach%20Vibes-🏖️-yellow?style=for-the-badge" />
</div>

<div align="center">
  <sub>Construído por desenvolvedores apaixonados por tecnologia e praia 🌊</sub>
</div>