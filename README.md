<div align="center">

<img src="assets/logo.png" alt="Logo: GestaoZe" width="120" />

# GestaoZe: gestão de estoque no celular

**Produtos, movimentações, cardápio, relatórios e análise com IA num aplicativo para Android e iOS.**

Aplicativo em React Native e Expo com os dados no Supabase, feito para o controle de estoque do restaurante Pedacinho do Céu. O sistema web de estoque em uso hoje é outro projeto: `gestao-empresarial`.

🔗 **Sistema web atual:** [estoque.restpedacinhodoceu.com.br](https://estoque.restpedacinhodoceu.com.br)

> 🤝 **Vai continuar o projeto (você ou outro agente/dev)?** O esquema do banco está em `database/`. As chaves entram só pelo `.env`, a partir do `.env.example`.

<br/>

![React Native](https://img.shields.io/badge/React_Native-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Expo](https://img.shields.io/badge/Expo-000020?style=for-the-badge&logo=expo&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white)
![Android](https://img.shields.io/badge/Android-3DDC84?style=for-the-badge&logo=android&logoColor=black)
![iOS](https://img.shields.io/badge/iOS-000000?style=for-the-badge&logo=apple&logoColor=white)

</div>

---

## 📑 Sumário

1. [O que é](#-o-que-é)
2. [É um SaaS ou Micro-SaaS?](#-é-um-saas-ou-micro-saas)
3. [Visão geral em números](#-visão-geral-em-números)
4. [Visão Geral](#-visão-geral)
5. [Principais Recursos](#-principais-recursos)
6. [Arquitetura e Tecnologias](#-arquitetura-e-tecnologias)
7. [Por que Supabase em vez de AsyncStorage](#-por-que-supabase-em-vez-de-asyncstorage)
8. [Fluxo Operacional](#-fluxo-operacional)
9. [Pré-requisitos](#-pré-requisitos)
10. [Instalação e Configuração](#-instalação-e-configuração)
11. [Scripts Disponíveis](#-scripts-disponíveis)
12. [Screenshots da Aplicação](#-screenshots-da-aplicação)
13. [Roadmap](#-roadmap)
14. [Contribuição](#-contribuição)
15. [Contato](#-contato)
16. [Estrutura de pastas](#-estrutura-de-pastas)
17. [Perguntas frequentes](#-perguntas-frequentes)
18. [Licença](#-licença)

---

## 🎯 O que é

GestaoZe: aplicativo de gestão de estoque para Android e iOS em React Native e Expo, com produtos, entradas e saídas, relatórios e análises com IA. Autenticação e dados no Supabase.

---

## 🏷 É um SaaS ou Micro-SaaS?

Aplicativo de um restaurante. Não tem planos nem cobrança.

---

## 📊 Visão geral em números

| Item | Quantidade |
|---|---|
| Arquivos no repositório | 138 |
| Linhas de código | 20.402 |
| Linguagens principais | JavaScript, SQL, cabeçalhos C++ |

Contagem de 25/12/2026, sem dependências nem arquivos gerados pela instalação.

---

## 🔎 Visão Geral

GestaoZe é um aplicativo mobile desenvolvido com React Native e Expo que reúne controle de estoque, inteligência artificial e colaboração em um único ambiente. Pensado para restaurantes, confeitarias e pequenos varejistas, o app combina visão em tempo real das operações com análises de demanda, garantindo decisões ágeis e redução de desperdícios.

---

## 🧩 Principais Recursos

### Operações de Estoque
- Cadastro completo de produtos com categorias, preços, unidades e fornecedores
- Movimentações de entrada e saída com rastreio por usuário e motivo
- Notificações automáticas para níveis críticos e validade próxima
- Controle visual do estoque por cardápio, insumos e itens de venda

### Inteligência e Planejamento
- Modelos de IA para análise de consumo e sugestões de reposição
- Perguntas guiadas por IA para descoberta de insights operacionais
- Relatórios comparativos e métricas de performance por período

### Equipes e Processos
- Perfis distintos (admin, gestor, operador) com permissões dedicadas
- Histórico auditável de ações críticas e backup automático em nuvem
- Painel de fornecedores com registros de compras e contatos estratégicos

### Experiência Mobile
- Interface otimizada para dispositivos iOS e Android
- Navegação intuitiva com quick-actions na home e modo offline assistido
- Integração com notificações push e fluxo de login seguro

---

## 🧠 Arquitetura e Tecnologias

- **React Native + Expo** para entrega rápida e experiência consistente
- **Supabase (PostgreSQL + Auth + Storage)** como backend as a service
- **React Navigation**, **React Native Paper** e **Expo Vector Icons** para UI
- **Axios** para comunicação com APIs e serviços externos
- **AsyncStorage** usado somente como cache local e suporte offline
- Automação de builds via **Expo Application Services (EAS)**

---

## 📌 Por que Supabase em vez de AsyncStorage

Apenas AsyncStorage guarda dados no dispositivo do usuário. Para operações críticas de estoque, isso limita escalabilidade, segurança e colaboração. Ao adotar Supabase:

| Critério | Supabase (Cloud) | AsyncStorage (Local) |
| --- | --- | --- |
| **Disponibilidade** | Dados sincronizados entre todos os dispositivos, com replicação e backups | Dados isolados por aparelho, sem sincronização automática |
| **Segurança** | Autenticação nativa, políticas de acesso (RLS) e criptografia | Depende da segurança do dispositivo; sem controle de permissões |
| **Escalabilidade** | PostgreSQL gerenciado com consultas complexas e funções | Limitado a pares chave-valor; difícil manter consistência |
| **Automação** | Triggers, functions e integração com analytics e Edge Functions | Não suporta lógica de negócio no servidor |
| **Recuperação** | Backups automáticos e logs de auditoria | Risco de perda total ao reinstalar o app |

O projeto mantém AsyncStorage apenas como cache de leitura para acelerar a UX em modo offline. O estado oficial, registros de estoque, usuários e relatórios vivem no Supabase, trazendo governança e confiabilidade empresarial.

---

## ⚡ Fluxo Operacional

1. **Autenticação**, Usuários se logam via Supabase Auth com políticas específicas por papel.
2. **Painel Inicial**, Visão geral de estoque, ações rápidas e alertas críticos.
3. **Gestão de Itens**, Cadastro, ajuste de quantidades, organização por categorias e cardápio.
4. **Movimentações**, Registro de entradas e saídas com comentários e anexos quando necessário.
5. **Inteligência**, IA sugere compra, avalia tendências e responde perguntas estratégicas.
6. **Relatórios e Backups**, Exportações, métricas e sincronização em nuvem garantem continuidade.

---

## 💻 Pré-requisitos

- **Node.js** 18+ e **npm** 8+ (ou **Yarn** 1.22+)
- **Expo CLI** 6+
- **Git** 2+
- Conta Supabase com projeto configurado (PostgreSQL + Auth)

---

## 🔑 Instalação e Configuração

```bash
# 1. Clonar o repositório
git clone https://github.com/Gestao-de-estoque/gestao-estoque.git
cd app

# 2. Instalar dependências
npm install

# 3. Iniciar em modo desenvolvimento
npx expo start
```

### Variáveis de Ambiente
Configure um arquivo `.env` ou utilize `app.config.js`/`expo.json` conforme a estratégia do projeto.

```env
EXPO_PUBLIC_SUPABASE_URL=sua_url_supabase
EXPO_PUBLIC_SUPABASE_ANON_KEY=sua_chave_anon
EXPO_PUBLIC_ENVIRONMENT=development
EXPO_PUBLIC_API_BASE_URL=https://api.seudominio.com
EXPO_PUBLIC_SENTRY_DSN=opcional_para_monitoramento
```

> Consulte `credenciais.txt` (arquivo local) ou o time de infraestrutura para detalhes sensíveis.

### Build com EAS
```bash
# Autenticar no EAS
eas login

# Gerar build
EAS_NO_VCS=1 eas build --platform ios
eas build --platform android
```

---

## ⌨ Scripts Disponíveis

- `npm run start`, inicia o bundler Metro via Expo
- `npm run android` / `npm run ios`, executa o app no emulador correspondente
- `npm run lint`, verifica estilo e qualidade de código
- `npm run test`, executa a suíte de testes (quando disponível)

---

## 📱 Screenshots da Aplicação

### 🏠 Telas Principais

<div align="center">
  <table>
    <tr>
      <td align="center">
        <img src="assets/screen/iphone14/home.png" alt="Home operacional" width="220" style="border-radius: 16px; box-shadow: 0 4px 12px rgba(0,0,0,0.12);" />
        <br />
        <strong>Home Operacional</strong>
        <br />
        <small>Resumo do estoque, vendas e alertas críticos.</small>
      </td>
      <td align="center">
        <img src="assets/screen/iphone14/top-home.png" alt="Indicadores principais" width="220" style="border-radius: 16px; box-shadow: 0 4px 12px rgba(0,0,0,0.12);" />
        <br />
        <strong>Indicadores Chave</strong>
        <br />
        <small>KPI em tempo real para giro, perdas e desempenho.</small>
      </td>
      <td align="center">
        <img src="assets/screen/iphone14/home-acoes.png" alt="Ações rápidas" width="220" style="border-radius: 16px; box-shadow: 0 4px 12px rgba(0,0,0,0.12);" />
        <br />
        <strong>Ações Rápidas</strong>
        <br />
        <small>Atalhos para registrar movimentações e abrir a IA.</small>
      </td>
    </tr>
  </table>
</div>

### 🔐 Autenticação e Alertas

<div align="center">
  <table>
    <tr>
      <td align="center">
        <img src="assets/screen/iphone14/login.png" alt="Tela de login" width="220" style="border-radius: 16px; box-shadow: 0 4px 12px rgba(0,0,0,0.12);" />
        <br />
        <strong>Login Seguro</strong>
        <br />
        <small>Autenticação Supabase com papéis e recuperação assistida.</small>
      </td>
      <td align="center">
        <img src="assets/screen/iphone14/notificacao.png" alt="Tela de notificações" width="220" style="border-radius: 16px; box-shadow: 0 4px 12px rgba(0,0,0,0.12);" />
        <br />
        <strong>Centro de Alertas</strong>
        <br />
        <small>Push notifications e avisos internos para decisões rápidas.</small>
      </td>
      <td align="center">
        <img src="assets/screen/iphone14/configuracoes.png" alt="Tela de configurações" width="220" style="border-radius: 16px; box-shadow: 0 4px 12px rgba(0,0,0,0.12);" />
        <br />
        <strong>Configurações</strong>
        <br />
        <small>Personalização de alertas, preferências e dados do negócio.</small>
      </td>
    </tr>
  </table>
</div>

### 📦 Gestão de Estoque

<div align="center">
  <table>
    <tr>
      <td align="center">
        <img src="assets/screen/iphone14/estoque.png" alt="Lista de estoque" width="220" style="border-radius: 16px; box-shadow: 0 4px 12px rgba(0,0,0,0.12);" />
        <br />
        <strong>Estoque em Tempo Real</strong>
        <br />
        <small>Controle visual por categorias, validade e nível crítico.</small>
      </td>
      <td align="center">
        <img src="assets/screen/iphone14/addEstoque.png" alt="Cadastro de estoque" width="220" style="border-radius: 16px; box-shadow: 0 4px 12px rgba(0,0,0,0.12);" />
        <br />
        <strong>Cadastro Orientado</strong>
        <br />
        <small>Formulários guiados com validação e vínculo a fornecedores.</small>
      </td>
      <td align="center">
        <img src="assets/screen/iphone14/movimentacoes.png" alt="Movimentações" width="220" style="border-radius: 16px; box-shadow: 0 4px 12px rgba(0,0,0,0.12);" />
        <br />
        <strong>Movimentações Auditáveis</strong>
        <br />
        <small>Entradas, saídas e ajustes com histórico completo.</small>
      </td>
    </tr>
  </table>
</div>

### 🤝 Cardápio e Fornecedores

<div align="center">
  <table>
    <tr>
      <td align="center">
        <img src="assets/screen/iphone14/cardapio.png" alt="Gestão de cardápio" width="220" style="border-radius: 16px; box-shadow: 0 4px 12px rgba(0,0,0,0.12);" />
        <br />
        <strong>Cardápio Integrado</strong>
        <br />
        <small>Itens de venda conectados aos insumos correspondentes.</small>
      </td>
      <td align="center">
        <img src="assets/screen/iphone14/fornecedores.png" alt="Tela de fornecedores" width="220" style="border-radius: 16px; box-shadow: 0 4px 12px rgba(0,0,0,0.12);" />
        <br />
        <strong>Central de Fornecedores</strong>
        <br />
        <small>Contatos estratégicos, contratos e último pedido registrado.</small>
      </td>
      <td align="center">
        <img src="assets/screen/iphone14/backup.png" alt="Backup em nuvem" width="220" style="border-radius: 16px; box-shadow: 0 4px 12px rgba(0,0,0,0.12);" />
        <br />
        <strong>Backup em Nuvem</strong>
        <br />
        <small>Sincronização contínua com Supabase para garantir continuidade.</small>
      </td>
    </tr>
  </table>
</div>

### 🤖 Inteligência e Análises

<div align="center">
  <table>
    <tr>
      <td align="center">
        <img src="assets/screen/iphone14/ia.png" alt="Hub de inteligência" width="220" style="border-radius: 16px; box-shadow: 0 4px 12px rgba(0,0,0,0.12);" />
        <br />
        <strong>Hub de IA</strong>
        <br />
        <small>Painel central para automações e insights orientados.</small>
      </td>
      <td align="center">
        <img src="assets/screen/iphone14/ia-analise.png" alt="Análise de IA" width="220" style="border-radius: 16px; box-shadow: 0 4px 12px rgba(0,0,0,0.12);" />
        <br />
        <strong>Análises Preditivas</strong>
        <br />
        <small>Projeções de demanda e recomendações automáticas.</small>
      </td>
      <td align="center">
        <img src="assets/screen/iphone14/ia-perguntas.png" alt="Perguntas por IA" width="220" style="border-radius: 16px; box-shadow: 0 4px 12px rgba(0,0,0,0.12);" />
        <br />
        <strong>Perguntas Guiadas</strong>
        <br />
        <small>Interação conversacional para decisões baseadas em dados.</small>
      </td>
    </tr>
    <tr>
      <td align="center">
        <img src="assets/screen/iphone14/relatorio.png" alt="Relatórios gerenciais" width="220" style="border-radius: 16px; box-shadow: 0 4px 12px rgba(0,0,0,0.12);" />
        <br />
        <strong>Relatórios Gerenciais</strong>
        <br />
        <small>Foco no desempenho diário com filtros por período e categoria.</small>
      </td>
      <td align="center">
        <img src="assets/screen/iphone14/relatorio-metricas.png" alt="Métricas detalhadas" width="220" style="border-radius: 16px; box-shadow: 0 4px 12px rgba(0,0,0,0.12);" />
        <br />
        <strong>Métricas Detalhadas</strong>
        <br />
        <small>KPIs de giro, desperdício e margem monitorados em tempo real.</small>
      </td>
      <td align="center" style="visibility: hidden;">
        <div style="width: 220px; height: 0;">&nbsp;</div>
      </td>
    </tr>
  </table>
</div>

### 📋 Resumo das Funcionalidades Mostradas

| Categoria | Funcionalidades | Status |
|-----------|-----------------|--------|
| 🏠 **Visão Geral** | Home operacional, indicadores, ações rápidas | ✅ **Disponível** |
| 🔐 **Acesso e Alertas** | Login seguro, central de notificações, configurações | ✅ **Disponível** |
| 📦 **Gestão de Estoque** | Cadastro orientado, movimentações auditáveis, níveis críticos | ✅ **Disponível** |
| 🤝 **Suprimentos** | Cardápio integrado, relação de fornecedores, backup contínuo | ✅ **Disponível** |
| 🤖 **Inteligência** | Hub de IA, análises preditivas, perguntas guiadas | ✅ **Disponível** |
| 📊 **Relatórios** | Relatórios gerenciais e métricas de performance | ✅ **Disponível** |

---

## 🔭 Roadmap

- Integração com balanças eletrônicas e leitores fiscais
- Módulo financeiro com conciliação automática
- Dashboard dedicado para vendedores externos
- API pública para integrações personalizadas

---

## 🤝 Contribuição

1. Faça um fork do repositório
2. Crie uma branch (`feature/minha-feature`)
3. Commit seguindo Conventional Commits
4. Abra um Pull Request descrevendo contexto e testes realizados

> Sempre inclua atualizações de documentação e testes quando alterar regras de negócio.

---

## 📌 Contato

- **Suporte técnico:** [suporte@gestaozesystem.com](mailto:suporte@gestaozesystem.com)
- **Website oficial:** [https://gestaozesystem.com](https://gestaozesystem.com)
- **WhatsApp comercial:** [+55 (11) 99999-9999](https://wa.me/5511999999999)
- **LinkedIn:** [linkedin.com/company/gestaozesystem](https://www.linkedin.com/company/gestaozesystem)

Se este projeto contribuiu para o seu negócio, considere deixar uma ⭐ no repositório.

---

## 📁 Estrutura de pastas

```text
src/       telas, componentes e serviços
database/  esquema e rotinas SQL do Supabase
assets/    logo, ícones e abertura
doc/       documentos de apoio
ios/       projeto nativo do iOS
scripts/   utilitários
```

---

## ❓ Perguntas frequentes

**É o mesmo sistema de estoque.restpedacinhodoceu.com.br?**
Não. Aquele é um sistema web em Vue, no repositório `gestao-empresarial`. Este é o aplicativo de celular.

**Preciso de uma conta no Supabase?**
Sim: crie um projeto, rode os arquivos de `database/` e preencha o `.env`.

---

## 📄 Licença

MIT, conforme declarado no projeto.

---

<div align="center">

Feito por [Estevam Souza](https://www.estevamsouza.com.br)

</div>
