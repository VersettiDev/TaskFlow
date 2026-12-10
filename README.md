# TaskFlow

**Projetos, tarefas e equipes em um workspace local.**

[![Versão 1.0.0](https://img.shields.io/badge/vers%C3%A3o-1.0.0-5465ff)](https://github.com/VersettiDev/TaskFlow/tree/v1.0.0)
[![Next.js 16.5.1](https://img.shields.io/badge/Next.js-16.5.1-000000?logo=nextdotjs&logoColor=white)](package.json)
[![React 19.3.1](https://img.shields.io/badge/React-19.3.1-149eca?logo=react&logoColor=white)](package.json)
[![TypeScript 5.9.3](https://img.shields.io/badge/TypeScript-5.9.3-3178c6?logo=typescript&logoColor=white)](package.json)

![Quadro Kanban do TaskFlow com o projeto demonstrativo Finanças Mínimas](docs/screenshots/kanban-desktop.png)

[Produto](#o-produto) · [Funcionalidades](#funcionalidades) · [Screenshots](#galeria) · [Instalação](#instalação-e-execução-local) · [Arquitetura](#arquitetura) · [Testes](#testes-e-validações)

## O produto

O TaskFlow é uma plataforma de gerenciamento de projetos e produtividade que reúne planejamento, acompanhamento e organização de tarefas. A versão **1.0.0** oferece quatro visualizações do mesmo projeto — quadro Kanban, visão geral, lista e calendário — com atualização imediata a partir de uma única store Zustand.

O workspace funciona no navegador, com interface em português brasileiro, tema escuro e navegação responsiva. Projetos, equipes e membros são cadastros locais. Os dados permanecem no LocalStorage e podem ser exportados em JSON, sem conta, autenticação ou envio a serviços externos.

Na primeira utilização, a aplicação apresenta dados demonstrativos: **3 projetos, 3 equipes, 6 membros e 11 tarefas**. É possível editar esses dados ou restaurar a demonstração nas configurações, mediante confirmação.

## Funcionalidades

| Área | Recursos disponíveis |
| --- | --- |
| **Projetos** | Criação, edição, exclusão, descrição, equipe e responsável. Transferência obrigatória das tarefas antes de excluir um projeto que as contenha. |
| **Equipes e membros** | Cadastro e edição, composição de equipes, atribuição de responsáveis e substituição de membros com vínculos ativos. Excluir uma equipe preserva seus projetos e tarefas. |
| **Tarefas e subtarefas** | Criar, editar, duplicar, excluir com confirmação e transferir entre projetos. Título, descrição, status, prioridade, organização, prazo, responsáveis e checklist de subtarefas. |
| **Kanban** | Quatro colunas: Pendente, A fazer, Em andamento e Concluído. Arraste com ponteiro ou teclado, reordenação, movimentação para colunas vazias e persistência da ordem. |
| **Visão geral** | Contagens por status e prioridade, percentual de conclusão, tarefas atrasadas e próximas entregas. Gráficos interativos derivados dos dados do projeto. |
| **Lista** | Tabela ordenável, edição rápida de status e prioridade, abertura do formulário e menu contextual compartilhado com o quadro. |
| **Calendário** | Visualização mensal por prazo, navegação entre meses, retorno a hoje, criação pelo dia selecionado e edição de tarefas existentes. |
| **Pesquisa e filtros** | Busca por título, código, descrição e organização; pesquisa global com `Ctrl + K` ou `Cmd + K`; filtros combináveis por status, prioridade, responsável e prazo. |
| **Navegação** | Alternância de projetos pela sidebar; abertura, alternância e fechamento de abas na topbar. Projeto ativo, abas, visualização, buscas e filtros persistidos. |
| **Preferências** | Visualização padrão, status e prioridade iniciais, primeiro dia da semana, redução de movimento e opções de avisos locais. |
| **Backup e recuperação** | Exportação completa, importação validada com prévia, cópia anterior recuperável e restauração da demonstração com confirmação. |
| **Compartilhar** | Exportação JSON do projeto ativo com suas tarefas, equipe e membros relacionados. A importação adiciona o projeto como cópia, sem sobrescrever os projetos existentes. |
| **Avisos e ajuda** | Notificações locais de atrasos e próximas entregas, leitura e dispensa persistidas, abertura da tarefa e modal de instruções e atalhos. |

Quadro, lista, calendário e pesquisas respeitam o **projeto ativo**. A visão geral resume todas as tarefas desse projeto, mesmo com filtros salvos; selecionar um gráfico abre a lista com a distribuição escolhida. A pesquisa global também consulta todas as tarefas do projeto ativo, independentemente dos filtros visíveis. O sino reúne avisos de todos os projetos.

Filtros de grupos diferentes são combinados com **E**; múltiplas seleções no mesmo grupo, com **OU**. Prazos seguem o dia local do navegador. Próximos 7 dias inclui hoje e o limite de hoje + 7 dias. Mês exibido no calendário e ordenação da lista são estados temporários da visualização; a ordenação da lista não altera a ordem manual do quadro.

### Atalhos

| Atalho | Ação |
| --- | --- |
| `Ctrl + K` / `Cmd + K` | Abrir ou fechar a pesquisa global, quando não houver outro formulário ou diálogo aberto. |
| `↑` / `↓` e `Enter` | Navegar pelos resultados da pesquisa e abrir a tarefa selecionada. |
| `Espaço` e setas | Iniciar o arraste de um cartão focado, movimentá-lo e confirmar com `Espaço`. |
| `Esc` | Cancelar o arraste ou fechar o diálogo, menu ou sidebar mobile aberto. |
| `Tab` / `Shift + Tab` | Navegar pelos controles; o foco permanece dentro dos modais abertos. |

## Galeria

Capturas reais do build de produção, feitas em **10/12/2026**, com os dados demonstrativos originais no Chromium **160.0.8195.19**. As telas desktop têm **1920 × 1080 px**; a tela mobile tem **390 × 844 px**. O calendário foi navegado até novembro de 2026, mês que contém os prazos da demonstração. Os indicadores refletem os dados e a data da captura.

| Quadro Kanban | Visão geral |
| --- | --- |
| ![Kanban com quatro colunas e tarefas demonstrativas](docs/screenshots/kanban-desktop.png) | ![Indicadores, distribuições por status e prioridade e progresso do projeto](docs/screenshots/visao-geral-desktop.png) |

| Lista de tarefas | Calendário |
| --- | --- |
| ![Tabela de tarefas com edição rápida, responsáveis e prazos](docs/screenshots/lista-tarefas-desktop.png) | ![Calendário mensal com as tarefas de novembro de 2026](docs/screenshots/calendario-desktop.png) |

| Edição de tarefa | Pesquisa global |
| --- | --- |
| ![Modal de edição com responsáveis e subtarefas](docs/screenshots/modal-tarefa-desktop.png) | ![Pesquisa global mostrando resultados para Wireframe](docs/screenshots/pesquisa-global-desktop.png) |

| Configurações | Interface mobile |
| --- | --- |
| ![Preferências locais e opções de notificações](docs/screenshots/configuracoes-desktop.png) | <img src="docs/screenshots/interface-mobile.png" alt="Visão geral responsiva em uma tela de 390 por 844 pixels" width="220"> |

As imagens originais estão em [docs/screenshots](docs/screenshots).

## Tecnologias e versões

Versões instaladas e verificadas com `npm ci` e `npm ls --depth=0`, conforme o [package-lock.json](package-lock.json):

| Tecnologia | Versão | Uso |
| --- | --- | --- |
| Next.js / eslint-config-next | 16.5.1 | App Router, desenvolvimento e build de produção. |
| React / React DOM | 19.3.1 | Interface e componentes. |
| TypeScript | 5.9.3 | Tipagem estática. |
| Tailwind CSS / @tailwindcss/postcss | 4.3.5 | Estilização e tokens visuais. |
| Zustand | 5.1.0 | Estado compartilhado e persistência local. |
| @dnd-kit/core | 6.3.1 | Arraste de tarefas. |
| @dnd-kit/sortable | 10.0.0 | Reordenação do Kanban. |
| @dnd-kit/utilities | 3.2.2 | Transformações do arraste. |
| Motion | 15.0.2 | Animações e transições. |
| Lucide React | 1.89.0 | Ícones vetoriais. |
| ESLint | 9.39.5 | Análise estática. |
| Playwright Test | 1.66.0 | Testes de lógica e fluxos no Chromium. |

Os gráficos utilizam SVG, CSS e Motion, sem biblioteca adicional de gráficos. As faixas de dependências ficam no [package.json](package.json); o lockfile registra as versões resolvidas para instalações reproduzíveis.

## Requisitos de ambiente

- **Node.js 20.9.0 ou superior**, conforme o requisito do Next.js instalado.
- **npm** compatível com a versão de Node escolhida. Ambiente validado: **Node.js 24.21.0 e npm 11.19.0**, no Windows.
- Git para clonar o repositório; acesso à rede para baixar as dependências e o navegador de testes.
- Navegador moderno com JavaScript e LocalStorage disponíveis.
- Chromium do Playwright para executar a suíte automatizada.

Não é necessário configurar variáveis de ambiente, credenciais ou serviços externos para executar a aplicação.

## Instalação e execução local

```bash
git clone https://github.com/VersettiDev/TaskFlow.git
cd TaskFlow
npm ci
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000). Para obter especificamente a versão estável, execute `git checkout v1.0.0` antes de `npm ci`.

Para executar o build de produção, encerre o servidor de desenvolvimento e rode:

```bash
npm run build
npm run start
```

### Comandos disponíveis

| Comando | Finalidade |
| --- | --- |
| `npm ci` | Instalar as dependências exatamente a partir do lockfile. |
| `npm run dev` | Iniciar o servidor de desenvolvimento com Turbopack. |
| `npm run build` | Gerar o build de produção. |
| `npm run start` | Servir o build de produção na porta 3000. |
| `npm run lint` | Executar o ESLint. |
| `npm run typecheck` | Executar `tsc --noEmit`. |
| `npm run test:e2e` | Executar as cinco suítes Playwright, incluindo testes de lógica. |
| `npx playwright install chromium` | Instalar o navegador necessário aos testes. |

## Arquitetura

```text
src/
├── app/                    # Entrada App Router, layout e estilos globais
├── components/
│   ├── board/              # Kanban, filtros e formulários de tarefas
│   ├── layout/             # AppShell, sidebar e topbar
│   ├── search/             # Pesquisa global
│   ├── ui/                 # Avatares, badges, logo e toasts
│   ├── views/              # Visão geral, gráficos, lista e calendário
│   └── workspace/          # Projetos, equipes, membros, dados e preferências
├── data/mock-data.ts       # Demonstração inicial
├── lib/                    # Regras puras, datas, migração, backup e hooks
├── store/useTaskStore.ts   # Store Zustand e ações do domínio
└── types/taskflow.ts       # Tipos de tarefas e workspace
tests/                     # Cinco suítes e fixtures isoladas
docs/screenshots/          # Capturas reais da versão 1.0.0
playwright.config.ts       # Chromium e servidor de produção dos testes
package-lock.json          # Versões resolvidas das dependências
```

As visualizações compartilham os dados e as ações da store. Regras de ordenação, filtros, indicadores, calendário, notificações e transferência de dados ficam em `src/lib`. A reidratação ocorre no cliente, preservando a renderização inicial do Next.js. Não há rotas de API nem backend de negócio.

## Persistência e privacidade

Os dados ficam no **LocalStorage da origem e do perfil de navegador utilizados**, na chave `taskflow-tasks-storage`. O esquema persistido é a versão **2** e inclui tarefas, subtarefas, ordem, projetos, equipes, membros, navegação, preferências e estado dos avisos. Snapshots antigos das versões 0 e 1 são migrados; snapshots v2 anteriores recebem os padrões de preferências compatíveis.

A aplicação não envia os dados do workspace a servidores ou serviços externos. Os arquivos JSON são gerados e lidos no navegador. Os dados locais não são criptografados pela aplicação e ficam acessíveis a quem utiliza o mesmo perfil do navegador. **Limpar os dados do site ou trocar de origem, navegador ou dispositivo pode tornar o workspace indisponível; mantenha backups exportados.**

### Backup, importação e recuperação

Em **Configurações → Dados**, exporte o workspace completo, importe um arquivo ou restaure a demonstração. O botão **Compartilhar** exporta somente o projeto ativo e seus vínculos, incluindo as tarefas ocultas pelos filtros.

- **Backup completo:** prévia e confirmação explícita antes de substituir o estado atual.
- **Projeto compartilhado:** importação como cópia, com remapeamento de IDs e códigos para preservar os dados existentes e as preferências pessoais.
- **Validação:** arquivos de até **10 MiB**, com checagem de formato, versões, tipos, IDs, códigos e referências. Arquivos inválidos são rejeitados antes de gravar ou alterar a store.
- **Compatibilidade:** formato TaskFlow com `formatVersion: 1`, `schemaVersion: 2` e escopo `workspace` ou `project`; snapshots Zustand v0/v1/v2 e objetos completos de estado v2 também são aceitos. Datas legadas inválidas são sinalizadas, sem descartar tarefas nem inventar prazos.
- **Recuperação:** antes de importar ou restaurar, o estado anterior é salvo em `taskflow-recovery-storage`. A opção **Exportar cópia anterior** permite baixar esse estado e reimportá-lo mediante confirmação. A chave mantém somente a cópia anterior à última substituição.
- **Falhas de gravação:** se não for possível guardar a cópia anterior ou o novo estado, a substituição é bloqueada e os dados atuais permanecem intactos. O limite aceito pelo importador não garante espaço disponível no navegador.
- **Demonstração:** restauração mediante confirmação, preservando as preferências pessoais.

Migrações tentam manter uma cópia opcional do snapshot original em `taskflow-tasks-storage-v0-backup` ou `taskflow-tasks-storage-v1-backup`, sem sobrescrever uma cópia existente. A falta de espaço para essa cópia opcional não impede a migração. Cópias operacionais de recuperação e migração não integram o backup completo do estado atual.

Exclusões preservam a integridade dos vínculos: projetos com tarefas exigem outro projeto de destino, equipes são desvinculadas sem apagar seus projetos e membros com atribuições exigem um substituto. Fechar uma aba não exclui dados.

## Testes e validações

Para reproduzir as verificações após `npm ci`:

```bash
npx playwright install chromium
npm run lint
npm run build
npm run typecheck
npm run test:e2e
```

Execute o build antes do typecheck em uma instalação nova, pois ele gera os tipos de rotas do Next.js. Reserve a porta **3100** para o servidor de produção iniciado pelo Playwright. A variável opcional `PLAYWRIGHT_BASE_URL` permite testar um servidor já iniciado em outra URL.

Os testes usam contextos de navegador e dados isolados, sem alterar o LocalStorage do seu navegador habitual. Casos de prazo fixam a data em 10/12/2026 para verificar limites de dia, semana e mês. Falhas preservam screenshots e traces em `test-results/`.

### Resultado da validação da versão 1.0.0

Verificação realizada em **10/12/2026**, em uma cópia nova do repositório, sem `node_modules` nem `.next` prévios, com Node.js **24.21.0** e npm **11.19.0**:

| Verificação | Resultado |
| --- | --- |
| Instalação limpa — `npm ci` | Aprovada; 0 vulnerabilidades reportadas pela auditoria do npm. |
| `npm run lint` | Aprovado. |
| `npm run typecheck` | Aprovado. |
| `npm run build` | Aprovado; página principal e página de erro geradas como conteúdo estático. |
| `tests/data-transfer.spec.ts` | **38/38** — lógica de transferência, validação, compatibilidade e avisos. |
| `tests/phase3.spec.ts` | **23/23** — arraste, reordenação, persistência, pesquisa e filtros. |
| `tests/phase4.spec.ts` | **21/21** — projetos, equipes, membros, migrações, abas e isolamento. |
| `tests/phase5.spec.ts` | **26/26** — indicadores, gráficos, lista, calendário e sincronização. |
| `tests/phase6.spec.ts` | **32/32** — preferências, exportação, importação, recuperação, avisos, ajuda e responsividade. |
| **Total das cinco suítes** | **140/140 aprovados: 38 testes de lógica e 102 de navegador.** |
| Capturas e inspeção visual | **8 screenshots reais**, com dados demonstrativos preservados, sem erros no console nem requisições a serviços externos durante a captura. |

Os cenários de navegador também verificam erros JavaScript e de hidratação no console. Os testes incluem larguras de 320, 390 e 768 px, cancelamento de operações, falhas de armazenamento e rejeição de importações inválidas sem perda do estado atual.

O npm emitiu um aviso de suporte descontinuado para o ESLint 9.39.5 durante a instalação; o comando de lint concluiu com sucesso. As dependências e o lockfile existentes foram preservados nesta finalização.

## Limitações da versão atual

- Uso local, sem autenticação, permissões por pessoa, colaboração remota, backend, APIs ou sincronização entre dispositivos. Equipes e responsáveis são cadastros organizacionais locais.
- Compartilhar gera um arquivo JSON; não cria links públicos nem sincronização em tempo real.
- Avisos aparecem dentro da aplicação enquanto ela está aberta. Não há notificações do sistema nem execução em segundo plano com a aplicação fechada.
- LocalStorage depende da disponibilidade e da cota do navegador. A aplicação não oferece backup remoto automático; exporte seus dados regularmente.
- Os gráficos mostram a distribuição e a conclusão atuais, sem histórico temporal de produtividade.
- Tabelas e calendário usam rolagem interna em telas estreitas. A validação automatizada desta versão foi feita em Chromium; Firefox e Safari não integram a suíte atual.
