# TaskFlow

Plataforma web moderna para gerenciamento de projetos, tarefas, equipes, Kanban, indicadores, listas e calendários, desenvolvida com arquitetura 100% frontend, persistência local via LocalStorage e sem dependência de serviços externos.

## Funcionalidades Implementadas

- **Interface Workspace & Kanban**: topbar com busca instantânea, abas contextuais, sidebar responsiva com equipes e projetos, abas de visualização e quadro Kanban em 4 colunas (`Pendente`, `A fazer`, `Em andamento`, `Concluído`).
- **Gerenciamento de Projetos, Equipes e Membros**:
  - Criação, edição e exclusão de projetos e equipes pelos botões e menus da sidebar, utilizando os mesmos tokens, cores e padrões dos modais existentes.
  - Projetos com nome, descrição, equipe e responsável; cabeçalho, sidebar, abas e contadores atualizados em tempo real.
  - Cadastro, edição e exclusão de membros locais em **Configurações**, também acessível pela informação da equipe no cabeçalho do projeto. Equipes possuem cor e seleção de membros.
  - Responsáveis das tarefas selecionados entre membros da equipe do projeto. Responsáveis já atribuídos continuam disponíveis ao editar ou transferir uma tarefa, mesmo que sua equipe tenha mudado.
  - Tarefas vinculadas a um projeto, com seletor de projeto no formulário para transferências. Duplicações mantêm o vínculo original.
- **Navegação e Isolamento por Projeto**:
  - A sidebar abre e alterna projetos. A topbar permite abrir projetos existentes pelo botão `+`, criar novos pelo seletor, alternar abas e fechá-las sem excluir dados.
  - Fechar a aba ativa seleciona uma aba vizinha; fechar a última apresenta um estado vazio, permitindo reabrir qualquer projeto. Abas já abertas não são duplicadas.
  - Visão geral, lista, calendário, Kanban, busca da topbar, pesquisa global, filtros e contadores consultam exclusivamente o projeto ativo. O arraste altera apenas a ordem e o status das tarefas desse projeto.
  - Projeto ativo, abas abertas, seção, visualização, expansão das seções da sidebar, busca e filtros de cada projeto persistem no LocalStorage.
- **Visão Geral do Projeto**:
  - Total de tarefas, contagens por status e prioridade e percentual de conclusão (`concluídas / total`), com estado vazio em 0%.
  - Tarefas em aberto atrasadas e próximas entregas, incluindo hoje e o limite de hoje + 7 dias. Tarefas concluídas e datas inválidas não entram nessas listas.
  - Gráficos de barras e anel feitos com SVG, CSS e Motion, com detalhes por mouse/teclado e abertura da lista ao selecionar uma distribuição ou segmento de progresso.
  - Indicadores resumem **todas as tarefas do projeto ativo**, independentemente da busca e dos filtros salvos. Selecionar um gráfico aplica apenas a distribuição escolhida à lista e limpa restrições anteriores.
  - Progresso representa a conclusão atual; não há série histórica simulada nem indicadores independentes da store.
- **Lista de Tarefas**:
  - Tabela com código, título, status, prioridade, responsáveis, organização, prazo, subtarefas e ações.
  - Ordenação crescente/decrescente por código, título, status, prioridade, responsáveis, organização e prazo. Datas inválidas ficam ao final. A ordenação é local à visualização e não altera a ordem manual do Kanban; pode ser restaurada pelo botão **Restaurar ordem do quadro**.
  - Edição rápida de status e prioridade; título abre o formulário existente. O mesmo menu contextual do Kanban permite editar, duplicar, mudar status/prioridade e excluir com confirmação.
  - Pesquisa e filtros combináveis compartilhados com o quadro e o calendário.
- **Calendário Mensal**:
  - Grade de seis semanas, de domingo a sábado, posicionando as tarefas por prazo, com dias adjacentes e destaque do dia atual.
  - Navegação entre meses/anos e botão **Hoje**; todas as tarefas de cada dia ficam acessíveis pela rolagem da célula.
  - Selecionar um dia abre o formulário de criação com prazo e projeto preenchidos. Selecionar uma tarefa abre sua edição; alterar o prazo reposiciona o evento automaticamente.
  - Acesso pela aba do projeto ou pela seção **Calendário** da sidebar, respeitando a busca e os filtros do projeto ativo.
  - Tarefas sem prazo válido são sinalizadas e preservadas, sem atribuir datas fictícias. Formulários novos usam o dia atual quando abertos pelo cabeçalho ou Kanban.
- **Gerenciamento Completo de Tarefas (CRUD)**:
  - Criação de tarefas pelo cabeçalho do projeto ou diretamente por qualquer coluna do Kanban.
  - Edição completa de título, descrição, status, prioridade, organização/cliente, prazo, responsáveis e lista interativa de subtarefas.
  - Duplicação e exclusão de tarefas com modal de confirmação dedicado.
  - Menu contextual compartilhado entre cartões e linhas da lista para editar, duplicar, alterar status, alterar prioridade e excluir.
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
  - A pesquisa global consulta todas as tarefas **do projeto ativo**, independentemente dos filtros do quadro, com navegação por setas e `Enter`, estado sem resultados, foco contido no diálogo e retorno do foco ao fechar. Os atalhos não sobrepõem formulários, confirmações ou gerenciamento de membros abertos.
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
| **Playwright Test** (desenvolvimento) | `1.66.0` | Testes dos fluxos das etapas 3, 4 e 5 em Chromium |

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
│   ├── workspace/           # Modais de projetos, equipes, membros, seletor e menus
│   ├── ui/                  # Componentes atômicos reutilizáveis (logo, avatares, badges, toast)
│   └── views/               # Visão geral, gráficos, lista, calendário e avisos das demais abas
├── data/
│   └── mock-data.ts         # Dados demonstrativos iniciais em português brasileiro
├── lib/
│   ├── date-utils.ts        # Conversão e formatação de datas para exibição e formulário
│   ├── kanban-reorder.ts    # Lógica pura de movimentação e reordenação entre colunas
│   ├── task-filters.ts      # Predicados de busca e filtros combináveis
│   ├── task-views.ts        # Indicadores, ordenação sem mutação e grade mensal
│   └── workspace-state.ts   # Migração, integridade de referências e membros por projeto
├── store/
│   └── useTaskStore.ts      # Store Zustand de tarefas, projetos, equipes, membros e navegação
└── types/
    └── taskflow.ts          # Definições de tipos TypeScript do domínio

tests/
├── phase3.spec.ts           # Regressão: arraste, persistência, pesquisa e filtros
├── phase4.spec.ts           # Projetos, equipes, membros, migrações, navegação e isolamento
└── phase5.spec.ts           # Indicadores, gráficos, lista, calendário e sincronização entre visões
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
- `npm run test:e2e` — Executa os testes de navegador das etapas 3, 4 e 5 sobre o build de produção.

## Comportamento dos Filtros e Persistência

- Os grupos de status, prioridade, responsável e prazo são combinados com **E**. Múltiplos valores dentro de um mesmo grupo são combinados com **OU**. A busca da topbar também restringe quadro, lista e calendário. A visão geral mantém o resumo completo do projeto, identificado na própria tela.
- Os prazos usam o dia local do navegador: atrasadas são anteriores a hoje; hoje corresponde à data atual; próximos 7 dias inclui hoje e o limite de hoje + 7 dias; este mês inclui todo o mês corrente. A data específica começa no dia local e pode ser alterada ou apagada.
- Chips permitem remover cada seleção; **Limpar filtros** também limpa a busca da topbar. Busca e filtros são independentes por projeto e agora são restaurados ao alternar projetos ou recarregar.
- A chave `taskflow-tasks-storage` mantém o esquema Zustand na versão **`2`**. A posição no array de tarefas define a ordem de cada coluna; status e ordem são salvos juntos somente ao concluir um arraste válido, preservando as tarefas de outros projetos.

## Migração e Exclusões Seguras

- Dados das versões `0` e `1` são migrados automaticamente na mesma chave. Tarefas antigas sem projeto são associadas ao **Projeto Finanças Mínimas**, que já era o projeto ativo nas etapas anteriores. IDs, conteúdo, exclusões, subtarefas, ordem, status, responsáveis personalizados e sequência dos códigos são preservados.
- Antes da migração, a store tenta guardar uma cópia do conteúdo original em `taskflow-tasks-storage-v0-backup` ou `taskflow-tasks-storage-v1-backup`, sem sobrescrever uma cópia existente. Se não houver espaço para essa cópia opcional, a migração continua carregando os dados originais.
- Projetos, equipes, membros e tarefas intencionalmente vazios continuam vazios após recarregar. Referências a equipes removidas são desvinculadas; tarefas com um projeto inexistente recebem um projeto recuperado. Membros presentes em atribuições antigas são recuperados no cadastro.
- **Excluir projeto com tarefas exige escolher outro projeto de destino**. As tarefas são transferidas com seus dados e responsáveis. A exclusão do último projeto com tarefas fica bloqueada até existir outro destino. Projetos vazios podem ser excluídos, inclusive o último.
- **Excluir equipe** desvincula seus projetos e preserva projetos, membros, responsáveis e tarefas. Remover membros de uma equipe ou alterar a equipe de um projeto também preserva as atribuições já existentes.
- **Excluir membro responsável por tarefas ou projetos exige um substituto**. A substituição atualiza atribuições, equipes, responsáveis de projetos e filtros salvos. Membros sem atribuições podem ser removidos sem substituição.
- Renomear um membro atualiza os avatares e nomes das atribuições existentes. Fechar abas preserva todos os dados; excluir projetos limpa suas abas e preferências para evitar referências inválidas.

## Validação das Etapas 3, 4 e 5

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

Os 21 cenários adicionais cobrem migrações das versões 0 e 1, cópia opcional sem espaço, referências inválidas, dados vazios, CRUD de projetos/equipes/membros, substituição de responsáveis, transferência e isolamento de tarefas, abas e preferências persistidas, validações e cancelamento dos formulários, navegação por teclado e fluxo mobile. Incluem o fluxo completo de cadastrar um membro, criar sua equipe e projeto e atribuir uma nova tarefa.

Validação das etapas 3 e 4 em 10/12/2026: **44/44 cenários de navegador aprovados**, além de lint, typecheck e build, sem erros JavaScript ou de hidratação no console.

Na quinta etapa, os 26 novos cenários validam indicadores e limites de prazo, gráficos com mouse e teclado, abertura de listas filtradas, edição em tempo real, projetos vazios, ordenação sem mutação, edição rápida e menu compartilhado, pesquisa/filtros entre visões, navegação mensal/anual, ano bissexto, criação por dia, cancelamento, edição e transferência de tarefas, persistência e rolagem mobile. Dados legados com data de exibição válida continuam funcionando sem `dueDateISO`.

Validação final da quinta etapa em 10/12/2026: **70/70 cenários aprovados** (44 de regressão e 26 novos), além de **lint, typecheck e build aprovados**. Sem erros JavaScript ou de hidratação no console. Inspeção visual em desktop e mobile confirmou a identidade existente e a rolagem contida na tabela/calendário. O cenário antigo de arraste por teclado passou em 10 repetições consecutivas após sincronizar a confirmação com a prévia visível, preservando as verificações de ordem e menu.

A quinta etapa mantém o esquema de persistência na versão **2**, sem migração adicional nem novas dependências. Os mesmos dados e ações Zustand alimentam todas as visualizações. A aba escolhida continua persistida; mês exibido e ordenação da lista são estados locais da visualização e começam no mês atual e na ordem do quadro ao reabri-la.

O escopo termina na quinta etapa: a aplicação continua 100% frontend, sem autenticação, colaboração remota, backend, APIs ou serviços externos. Carga de trabalho, Fluxo, Mensagens, Arquivos e demais seções futuras mantêm os avisos existentes.
