# TaskFlow

Plataforma web moderna para gerenciamento de projetos, tarefas, equipes e fluxos Kanban, desenvolvida com arquitetura 100% frontend, persistência local via LocalStorage e sem dependência de serviços externos.

## Funcionalidades Implementadas

- **Interface Workspace & Kanban**: topbar com busca instantânea, abas contextuais, sidebar responsiva com equipes e projetos, abas de visualização e quadro Kanban em 4 colunas (`Pendente`, `A fazer`, `Em andamento`, `Concluído`).
- **Gerenciamento Completo de Tarefas (CRUD)**:
  - Criação de tarefas pelo cabeçalho do projeto ou diretamente por qualquer coluna do Kanban.
  - Edição completa de título, descrição, status, prioridade, organização/cliente, prazo, responsáveis e lista interativa de subtarefas.
  - Duplicação e exclusão de tarefas com modal de confirmação dedicado.
  - Menu contextual em cada cartão para editar, duplicar, alterar status, alterar prioridade e excluir.
  - Validação de formulários em português brasileiro, atualização automática dos contadores e notificações toast.
- **Drag and Drop Interativo (Dnd Kit)**:
  - Movimentação de tarefas entre todas as colunas, incluindo colunas vazias.
  - Reordenação de tarefas dentro da mesma coluna com `DragOverlay`, transições suaves e rolagem automática do quadro.
  - Ativação por distância de ponteiro (`6px`) e isolamento de eventos em botões para não interferir em cliques e menus contextuais.
  - Teclado: `Espaço` inicia e finaliza o arraste; setas movimentam a tarefa. `Esc` ou soltar fora das colunas cancela a operação sem salvar a prévia.
  - Movimentação com busca ou filtros ativos preserva todas as tarefas ocultas; tarefas que deixam de corresponder ao status filtrado reaparecem ao limpar o filtro.
- **Filtros Combináveis e Pesquisa Global**:
  - Barra de filtros combináveis por status, prioridade, responsável e prazo (atrasadas, hoje, próximos 7 dias, este mês ou data específica), com chips indicadores e ação para limpar todos os filtros.
  - Pesquisa por título, identificador, descrição e organização tanto no campo de busca da topbar quanto na paleta global via `Ctrl + K` / `Cmd + K` (ou botão `Ações rápidas ⌘K`), abrindo diretamente o modal de edição ao selecionar um resultado.
  - A pesquisa global consulta todas as tarefas, independentemente dos filtros do quadro, com navegação por setas e `Enter`, estado sem resultados, foco contido no diálogo e retorno do foco ao fechar. Os atalhos não sobrepõem formulários ou confirmações de exclusão abertos.
- **Persistência Local**: gerenciamento de estado global com Zustand (`persist`) armazenado em `LocalStorage`, mantendo status, posição/ordenação e exclusões após recarregar a página, com reidratação segura no Next.js App Router.

## Tecnologias e Versões

| Tecnologia | Versão | Finalidade |
| --- | --- | --- |
| **Next.js (App Router)** | `16.5.1` | Framework React e roteamento App Router |
| **React / React DOM** | `19.3.1` | Biblioteca de interface de usuário |
| **TypeScript** | `5.9.3` | Tipagem estática rigorosa |
| **Tailwind CSS** | `4.3.5` | Estilização utilitária e tokens visuais |
| **Zustand** | `5.1.0` | Estado global e persistência em `LocalStorage` |
| **Dnd Kit (`@dnd-kit/core`, `sortable`, `utilities`)** | `6.3.1` / `10.0.0` / `3.2.2` | Drag and drop, reordenação e rolagem automática |
| **Lucide React** | `1.89.0` | Conjunto de ícones vetoriais |
| **Motion** | `15.0.2` | Transições e microinterações |
| **ESLint** | `9.39.5` | Análise estática e qualidade de código |
| **Playwright Test** (desenvolvimento) | `1.66.0` | Testes dos fluxos da terceira fase em Chromium |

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
│   ├── board/               # Cabeçalho, abas, filtros, quadro Kanban Dnd Kit e modais
│   ├── layout/              # Topbar com busca rápida, Sidebar responsiva e AppShell
│   ├── search/              # Modal de pesquisa global (Ctrl/Cmd + K)
│   ├── ui/                  # Componentes atômicos reutilizáveis (logo, avatares, badges, toast)
│   └── views/               # Estados de visualização secundária da navegação
├── data/
│   └── mock-data.ts         # Dados demonstrativos iniciais em português brasileiro
├── lib/
│   ├── date-utils.ts        # Conversão e formatação de datas para exibição e formulário
│   ├── kanban-reorder.ts    # Lógica pura de movimentação e reordenação entre colunas
│   └── task-filters.ts      # Predicados de busca e filtros combináveis
├── store/
│   └── useTaskStore.ts      # Store Zustand com ações CRUD, reordenação e LocalStorage
└── types/
    └── taskflow.ts          # Definições de tipos TypeScript do domínio

tests/
└── phase3.spec.ts           # Testes de navegador para arraste, persistência, pesquisa e filtros
playwright.config.ts        # Chromium e servidor local de produção para os testes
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
- `npm run test:e2e` — Executa os testes de navegador da terceira fase sobre o build de produção.

## Comportamento dos Filtros e Persistência

- Os grupos de status, prioridade, responsável e prazo são combinados com **E**. Múltiplos valores dentro de um mesmo grupo são combinados com **OU**. A busca da topbar também restringe o quadro.
- Os prazos usam o dia local do navegador: atrasadas são anteriores a hoje; hoje corresponde à data atual; próximos 7 dias inclui hoje e o limite de hoje + 7 dias; este mês inclui todo o mês corrente. A data específica começa no dia local e pode ser alterada ou apagada.
- Chips permitem remover cada seleção; **Limpar filtros** também limpa a busca da topbar. Busca e filtros são temporários e reiniciam ao recarregar.
- A chave `taskflow-tasks-storage` mantém o esquema Zustand na versão `1`. A posição no array de tarefas define a ordem de cada coluna; status e ordem são salvos juntos somente ao concluir um arraste válido. Os dados persistidos das fases anteriores são preservados.

## Validação da Terceira Fase

Instale o navegador de testes uma vez e execute:

```bash
npx playwright install chromium
npm run lint
npm run typecheck
npm run build
npm run test:e2e
```

O Playwright inicia e encerra um servidor de produção local em `http://127.0.0.1:3100`. Para usar um servidor já iniciado em outra URL, configure `PLAYWRIGHT_BASE_URL`. Os testes utilizam contextos isolados e dados próprios no LocalStorage, sem modificar os dados do seu navegador habitual. As verificações de prazo fixam o relógio em 10/12/2026 para conferir os limites de dia, semana e mês de forma reproduzível.

Os 23 cenários cobrem reordenação nos dois sentidos, inserção entre colunas, todas as colunas vazias, persistência após recarregar, cancelamento, tarefas ocultas por filtros, rolagem horizontal, teclado e menus, `Ctrl + K` e `Cmd + K`, busca por título/código/descrição/organização, foco e estados vazios da pesquisa, combinação de filtros, remoção de chips e limites de prazo. A suíte também verifica erros JavaScript e de hidratação no console do navegador. Falhas geram captura de tela e trace em `test-results/`.

Validação em 10/12/2026: lint, typecheck e build aprovados; **23/23 cenários de navegador aprovados** sobre o build de produção, sem erros JavaScript ou de hidratação no console.

O escopo concluído termina na terceira fase: a aplicação continua 100% frontend, e as visualizações secundárias mantêm os avisos existentes de implementação futura.
