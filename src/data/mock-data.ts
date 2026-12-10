import type {
  Assignee,
  KanbanColumnConfig,
  ProjectItem,
  TaskItem,
  TeamItem,
  TopbarTab,
} from "@/types/taskflow";

export const DEMO_ASSIGNEES: Record<string, Assignee> = {
  lucas: {
    id: "lucas",
    name: "Lucas Andrade",
    initials: "LA",
    avatarBg: "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)",
  },
  marina: {
    id: "marina",
    name: "Marina Costa",
    initials: "MC",
    avatarBg: "linear-gradient(135deg, #6366f1 0%, #4338ca 100%)",
  },
  rafael: {
    id: "rafael",
    name: "Rafael Mendes",
    initials: "RM",
    avatarBg: "linear-gradient(135deg, #ec4899 0%, #be185d 100%)",
  },
  camila: {
    id: "camila",
    name: "Camila Rocha",
    initials: "CR",
    avatarBg: "linear-gradient(135deg, #10b981 0%, #047857 100%)",
  },
  bruno: {
    id: "bruno",
    name: "Bruno Silva",
    initials: "BS",
    avatarBg: "linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)",
  },
  julia: {
    id: "julia",
    name: "Júlia Ferreira",
    initials: "JF",
    avatarBg: "linear-gradient(135deg, #f43f5e 0%, #be123c 100%)",
  },
};

export const ASSIGNEE_LIST: Assignee[] = Object.values(DEMO_ASSIGNEES);

export const INITIAL_TOPBAR_TABS: TopbarTab[] = [
  { id: "dev", label: "Desenvolvedor", icon: "code" },
  { id: "design", label: "Designer", icon: "tag" },
];

export const INITIAL_TEAMS: TeamItem[] = [
  {
    id: "developer",
    memberIds: ["lucas", "rafael", "bruno"],
    name: "Desenvolvedor",
    orbStyle:
      "radial-gradient(circle at 30% 30%, #ff9eb5 0%, #e14d7b 55%, #8a1f47 100%)",
  },
  {
    id: "designer",
    memberIds: ASSIGNEE_LIST.map((member) => member.id),
    name: "Designer",
    orbStyle:
      "radial-gradient(circle at 30% 30%, #ffd09b 0%, #ee7a35 55%, #9a3812 100%)",
  },
  {
    id: "pm",
    memberIds: ["marina", "bruno"],
    name: "Gerente de Produto",
    orbStyle:
      "radial-gradient(circle at 30% 30%, #d4fcb3 0%, #59c97b 55%, #1d6f42 100%)",
  },
];

export const INITIAL_PROJECTS: ProjectItem[] = [
  {
    id: "ui-preview",
    name: "TaskFlow Preview",
    description: "",
    teamId: "developer",
    ownerId: null,
  },
  {
    id: "minimal-finance",
    name: "Projeto Finanças Mínimas",
    description: "",
    teamId: "designer",
    ownerId: null,
  },
  {
    id: "relume-ai",
    name: "Projeto Automação IA",
    description: "",
    teamId: "pm",
    ownerId: null,
  },
];

export const KANBAN_COLUMNS: KanbanColumnConfig[] = [
  {
    id: "pending",
    title: "Pendente",
    dotColor: "#9ca0ad",
    badgeClassName: "bg-[#23252c] text-[#9ea3b0]",
  },
  {
    id: "todo",
    title: "A fazer",
    dotColor: "#5b6cff",
    badgeClassName: "bg-[#20233a] text-[#7080ff]",
    showInlineAddButton: true,
  },
  {
    id: "in_progress",
    title: "Em andamento",
    dotColor: "#e5954b",
    badgeClassName: "bg-[#2c231a] text-[#e5954b]",
  },
  {
    id: "done",
    title: "Concluído",
    dotColor: "#34b37e",
    badgeClassName: "bg-[#192b24] text-[#45c48e]",
  },
];

export const INITIAL_TASKS: TaskItem[] = [
  // Pendente (4)
  {
    id: "task-1",
    code: "TF-01",
    title: "Preparar Plano de Wireframe da Página Inicial",
    description:
      "Estruturar os fluxos principais da página inicial com foco em conversão e clareza da proposta de valor.",
    status: "pending",
    assignees: [DEMO_ASSIGNEES.lucas, DEMO_ASSIGNEES.marina],
    extraAssigneesCount: 5,
    organization: "Alamaik Inovações Ltda.",
    dueDate: "05 nov, 2026",
    dueDateISO: "2026-11-05",
    priority: "alta",
    subtasksCount: 3,
    subtasks: [
      { id: "sub-1-1", title: "Mapear objetivos principais", completed: true },
      {
        id: "sub-1-2",
        title: "Definir hierarquia de blocos",
        completed: false,
      },
      { id: "sub-1-3", title: "Validar com stakeholders", completed: false },
    ],
  },
  {
    id: "task-2",
    code: "NOVA-02",
    title: "Coletar Referências para Design da Página Inicial",
    description:
      "Levantar benchmarks visuais de produtos financeiros modernos com foco em simplicidade e legibilidade.",
    status: "pending",
    assignees: [DEMO_ASSIGNEES.rafael, DEMO_ASSIGNEES.camila],
    organization: "Nova Soluções S.A.",
    dueDate: "06 nov, 2026",
    dueDateISO: "2026-11-06",
    priority: "media",
    subtasksCount: 2,
    subtasks: [
      {
        id: "sub-2-1",
        title: "Selecionar 6 referências de UI",
        completed: true,
      },
      { id: "sub-2-2", title: "Documentar padrões de cor", completed: false },
    ],
  },
  {
    id: "task-3",
    code: "SKY-03",
    title: "Definir Seções de Conteúdo (Hero, Recursos, CTA)",
    description:
      "Alinhar textos, chamadas de ação e divisão modular das seções para desktop e mobile.",
    status: "pending",
    assignees: [
      DEMO_ASSIGNEES.marina,
      DEMO_ASSIGNEES.lucas,
      DEMO_ASSIGNEES.julia,
    ],
    organization: "Skyward Digital Ltda.",
    dueDate: "07 nov, 2026",
    dueDateISO: "2026-11-07",
    priority: "baixa",
    subtasksCount: 4,
    subtasks: [
      { id: "sub-3-1", title: "Redigir headline da Hero", completed: true },
      { id: "sub-3-2", title: "Listar 4 recursos chave", completed: false },
      { id: "sub-3-3", title: "Definir CTA secundário", completed: false },
      { id: "sub-3-4", title: "Revisar tom de voz", completed: false },
    ],
  },
  {
    id: "task-4",
    code: "TF-04",
    title: "Validar Fluxo de Navegação e Arquitetura",
    description:
      "Confirmar rotas principais, pontos de entrada e consistência da árvore de menus.",
    status: "pending",
    assignees: [DEMO_ASSIGNEES.bruno, DEMO_ASSIGNEES.camila],
    organization: "GreenTech Inovações Ltda.",
    dueDate: "08 nov, 2026",
    dueDateISO: "2026-11-08",
    priority: "media",
    subtasksCount: 2,
    subtasks: [
      { id: "sub-4-1", title: "Testar mapa de navegação", completed: false },
      { id: "sub-4-2", title: "Aprovar fluxograma final", completed: false },
    ],
  },

  // A fazer (2)
  {
    id: "task-5",
    code: "NOVA-05",
    title: "Esboçar Wireframe de Cabeçalho e Navegação",
    description:
      "Criar variação responsiva de cabeçalho com menu rápido e busca integrada.",
    status: "todo",
    assignees: [
      DEMO_ASSIGNEES.bruno,
      DEMO_ASSIGNEES.rafael,
      DEMO_ASSIGNEES.lucas,
    ],
    organization: "Nova Soluções S.A.",
    dueDate: "03 nov, 2026",
    dueDateISO: "2026-11-03",
    priority: "media",
    subtasksCount: 1,
    subtasks: [
      { id: "sub-5-1", title: "Prototipar estados de hover", completed: false },
    ],
  },
  {
    id: "task-6",
    code: "TF-06",
    title: "Projetar Layout da Seção Principal (Hero)",
    description:
      "Desenvolver composição visual da dobra inicial com destaque para métricas financeiras.",
    status: "todo",
    assignees: [DEMO_ASSIGNEES.camila, DEMO_ASSIGNEES.lucas],
    extraAssigneesCount: 5,
    organization: "GreenTech Inovações Ltda.",
    dueDate: "02 nov, 2026",
    dueDateISO: "2026-11-02",
    priority: "alta",
    subtasksCount: 4,
    subtasks: [
      { id: "sub-6-1", title: "Ajustar grid de 12 colunas", completed: true },
      { id: "sub-6-2", title: "Inserir mockup do painel", completed: true },
      {
        id: "sub-6-3",
        title: "Definir contraste dos botões",
        completed: false,
      },
      { id: "sub-6-4", title: "Revisar versão mobile", completed: false },
    ],
  },

  // Em andamento (3)
  {
    id: "task-7",
    code: "ALPHA-07",
    title: "Revisar Rascunho de Wireframe com Gerente de Produto",
    description:
      "Sessão de alinhamento para validar prioridades do backlog e escopo da primeira entrega.",
    status: "in_progress",
    assignees: [DEMO_ASSIGNEES.marina, DEMO_ASSIGNEES.bruno],
    organization: "Alpha Sistemas Co.",
    dueDate: "30 out, 2026",
    dueDateISO: "2026-10-30",
    priority: "baixa",
    subtasksCount: 5,
    subtasks: [
      { id: "sub-7-1", title: "Preparar pauta da reunião", completed: true },
      { id: "sub-7-2", title: "Apresentar fluxo principal", completed: true },
      { id: "sub-7-3", title: "Registrar feedbacks", completed: true },
      { id: "sub-7-4", title: "Priorizar ajustes", completed: false },
      { id: "sub-7-5", title: "Publicar ata no workspace", completed: false },
    ],
  },
  {
    id: "task-8",
    code: "SKY-08",
    title: "Ajustar Layout da Seção de Funcionalidades",
    description:
      "Refinar espaçamento interno dos cards de recursos e padronizar ícones.",
    status: "in_progress",
    assignees: [
      DEMO_ASSIGNEES.rafael,
      DEMO_ASSIGNEES.julia,
      DEMO_ASSIGNEES.lucas,
    ],
    organization: "Skyward Digital Ltda.",
    dueDate: "01 nov, 2026",
    dueDateISO: "2026-11-01",
    priority: "media",
    subtasksCount: 3,
    subtasks: [
      { id: "sub-8-1", title: "Padronizar ícones Lucide", completed: true },
      { id: "sub-8-2", title: "Equilibrar altura dos cards", completed: false },
      { id: "sub-8-3", title: "Testar em telas 1280px", completed: false },
    ],
  },
  {
    id: "task-9",
    code: "NOVA-09",
    title: "Wireframe de Rodapé e Seção de Contato",
    description:
      "Organizar links institucionais, formulário de contato e informações legais.",
    status: "in_progress",
    assignees: [DEMO_ASSIGNEES.marina, DEMO_ASSIGNEES.camila],
    extraAssigneesCount: 5,
    organization: "Nova Soluções S.A.",
    dueDate: "02 nov, 2026",
    dueDateISO: "2026-11-02",
    priority: "alta",
    subtasksCount: 2,
    subtasks: [
      { id: "sub-9-1", title: "Estruturar colunas do rodapé", completed: true },
      {
        id: "sub-9-2",
        title: "Validar formulário de contato",
        completed: false,
      },
    ],
  },

  // Concluído (2)
  {
    id: "task-10",
    code: "TF-10",
    title: "Preparar Estrutura Base de Componentes",
    description:
      "Configurar componentes reutilizáveis de botões, badges e tipografia do design system.",
    status: "done",
    assignees: [DEMO_ASSIGNEES.bruno, DEMO_ASSIGNEES.marina],
    extraAssigneesCount: 5,
    organization: "GreenTech Inovações Ltda.",
    dueDate: "27 out, 2026",
    dueDateISO: "2026-10-27",
    priority: "baixa",
    subtasksCount: 3,
    subtasks: [
      { id: "sub-10-1", title: "Criar tokens de cores", completed: true },
      { id: "sub-10-2", title: "Implementar PriorityBadge", completed: true },
      { id: "sub-10-3", title: "Implementar AvatarGroup", completed: true },
    ],
  },
  {
    id: "task-11",
    code: "SKY-11",
    title: "Definir Sistema de Grid e Espaçamentos",
    description:
      "Estabelecer escala de espaçamentos e breakpoints para o quadro Kanban.",
    status: "done",
    assignees: [DEMO_ASSIGNEES.lucas, DEMO_ASSIGNEES.camila],
    extraAssigneesCount: 5,
    organization: "Skyward Digital Ltda.",
    dueDate: "28 out, 2026",
    dueDateISO: "2026-10-28",
    priority: "media",
    subtasksCount: 2,
    subtasks: [
      { id: "sub-11-1", title: "Definir largura das colunas", completed: true },
      { id: "sub-11-2", title: "Ajustar padding responsivo", completed: true },
    ],
  },
];
