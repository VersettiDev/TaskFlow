# TaskFlow

Plataforma web moderna para gerenciamento de projetos, tarefas, equipes e fluxos Kanban, desenvolvida com arquitetura 100% frontend, persistência local via LocalStorage e sem dependência de serviços externos.

## Funcionalidades Implementadas

- **Interface Workspace & Kanban**: topbar com busca em tempo real, abas contextuais, sidebar responsiva com equipes e projetos, abas de visualização e quadro Kanban em 4 colunas (`Pendente`, `A fazer`, `Em andamento`, `Concluído`).
- **Gerenciamento Completo de Tarefas (CRUD)**:
  - Criação de tarefas pelo cabeçalho do projeto ou diretamente por qualquer coluna do Kanban.
  - Edição completa de título, descrição, status, prioridade, organização/cliente, prazo, responsáveis e lista interativa de subtarefas.
  - Duplicação e exclusão de tarefas com modal de confirmação dedicada.
  - Menu contextual em cada cartão para editar, duplicar, alterar status, alterar prioridade e excluir.
  - Validação de formulários em português brasileiro, atualização automática dos contadores das colunas e feedback visual por notificações toast.
- **Persistência Local**: gerenciamento de estado global com Zustand (`persist`) armazenado em `LocalStorage`, com reidratação segura no Next.js App Router sem recriar tarefas excluídas.

## Tecnologias e Versões

| Tecnologia | Versão | Finalidade |
| --- | --- | --- |
| **Next.js (App Router)** | `16.5.1` | Framework React e roteamento App Router |
| **React / React DOM** | `19.3.1` | Biblioteca de interface de usuário |
| **TypeScript** | `5.9.3` | Tipagem estática rigorosa |
| **Tailwind CSS** | `4.3.5` | Estilização utilitária e tokens visuais |
| **Zustand** | `5.1.0` | Estado global e persistência em `LocalStorage` |
| **Lucide React** | `1.89.0` | Conjunto de ícones vetoriais |
| **Motion** | `15.0.2` | Transições e microinterações |
| **ESLint** | `9.39.5` | Análise estática e qualidade de código |

## Requisitos

- **Node.js**: `20.x` ou superior (validado em `v24.21.0`)
- **npm**: `10.x` ou superior (validado em `11.19.0`)

## Estrutura do Projeto

```text
src/
├── app/
│   ├── globals.css          # Tokens de tema escuro e configuração Tailwind v4
│   ├── layout.tsx           # Layout raiz (pt-BR) sem dependências externas
│   └── page.tsx             # Página principal do workspace
├── components/
│   ├── board/               # Cabeçalho, abas, quadro Kanban, modais de tarefa e exclusão
│   ├── layout/              # Topbar, Sidebar responsiva e AppShell
│   ├── ui/                  # Componentes atômicos reutilizáveis (logo, avatares, badges, toast)
│   └── views/               # Estados de visualização secundária da navegação
├── data/
│   └── mock-data.ts         # Dados demonstrativos iniciais em português brasileiro
├── lib/
│   └── date-utils.ts        # Conversão e formatação de datas para exibição e formulário
├── store/
│   └── useTaskStore.ts      # Store Zustand com ações CRUD e persistência em LocalStorage
└── types/
    └── taskflow.ts          # Definições de tipos TypeScript do domínio
```

## Instalação e Execução

1. Clone o repositório e acesse o diretório do projeto:

```bash
git clone https://github.com/VersettiDev/TaskFlow.git
cd TaskFlow
```

2. Instale as dependências:

```bash
npm install
```

3. Inicie o servidor de desenvolvimento:

```bash
npm run dev
```

4. Acesse a aplicação em [http://localhost:3000](http://localhost:3000).

## Scripts Disponíveis

- `npm run dev` — Inicia o ambiente de desenvolvimento com Turbopack.
- `npm run build` — Gera o build de produção otimizado.
- `npm run start` — Inicia o servidor de produção após o build.
- `npm run lint` — Executa a verificação de lint com ESLint.
- `npm run typecheck` — Executa a verificação de tipos com `tsc --noEmit`.
