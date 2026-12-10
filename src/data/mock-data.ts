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

export const INITIAL_TOPBAR_TABS: TopbarTab[] = [
  { id: "dev", label: "Desenvolvedor", icon: "code" },
  { id: "design", label: "Designer", icon: "tag" },
];

export const INITIAL_TEAMS: TeamItem[] = [
  {
    id: "developer",
    name: "Desenvolvedor",
    orbStyle:
      "radial-gradient(circle at 30% 30%, #ff9eb5 0%, #e14d7b 55%, #8a1f47 100%)",
  },
  {
    id: "designer",
    name: "Designer",
    orbStyle:
      "radial-gradient(circle at 30% 30%, #ffd09b 0%, #ee7a35 55%, #9a3812 100%)",
  },
  {
    id: "pm",
    name: "Gerente de Produto",
    orbStyle:
      "radial-gradient(circle at 30% 30%, #d4fcb3 0%, #59c97b 55%, #1d6f42 100%)",
  },
];

export const INITIAL_PROJECTS: ProjectItem[] = [
  { id: "ui-preview", name: "TaskFlow Preview" },
  { id: "minimal-finance", name: "Projeto Finanças Mínimas" },
  { id: "relume-ai", name: "Projeto Automação IA" },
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
    status: "pending",
    assignees: [DEMO_ASSIGNEES.lucas, DEMO_ASSIGNEES.marina],
    extraAssigneesCount: 5,
    organization: "Alamaik Inovações Ltda.",
    dueDate: "05 nov, 2026",
    priority: "alta",
    subtasksCount: 3,
  },
  {
    id: "task-2",
    code: "NOVA-02",
    title: "Coletar Referências para Design da Página Inicial",
    status: "pending",
    assignees: [DEMO_ASSIGNEES.rafael, DEMO_ASSIGNEES.camila],
    organization: "Nova Soluções S.A.",
    dueDate: "06 nov, 2026",
    priority: "media",
    subtasksCount: 2,
  },
  {
    id: "task-3",
    code: "SKY-03",
    title: "Definir Seções de Conteúdo (Hero, Recursos, CTA)",
    status: "pending",
    assignees: [
      DEMO_ASSIGNEES.marina,
      DEMO_ASSIGNEES.lucas,
      DEMO_ASSIGNEES.julia,
    ],
    organization: "Skyward Digital Ltda.",
    dueDate: "07 nov, 2026",
    priority: "baixa",
    subtasksCount: 4,
  },
  {
    id: "task-4",
    code: "TF-04",
    title: "Validar Fluxo de Navegação e Arquitetura",
    status: "pending",
    assignees: [DEMO_ASSIGNEES.bruno, DEMO_ASSIGNEES.camila],
    organization: "GreenTech Inovações Ltda.",
    dueDate: "08 nov, 2026",
    priority: "media",
    subtasksCount: 2,
  },

  // A fazer (2)
  {
    id: "task-5",
    code: "NOVA-05",
    title: "Esboçar Wireframe de Cabeçalho e Navegação",
    status: "todo",
    assignees: [
      DEMO_ASSIGNEES.bruno,
      DEMO_ASSIGNEES.rafael,
      DEMO_ASSIGNEES.lucas,
    ],
    organization: "Nova Soluções S.A.",
    dueDate: "03 nov, 2026",
    priority: "media",
    subtasksCount: 1,
  },
  {
    id: "task-6",
    code: "TF-06",
    title: "Projetar Layout da Seção Principal (Hero)",
    status: "todo",
    assignees: [DEMO_ASSIGNEES.camila, DEMO_ASSIGNEES.lucas],
    extraAssigneesCount: 5,
    organization: "GreenTech Inovações Ltda.",
    dueDate: "02 nov, 2026",
    priority: "alta",
    subtasksCount: 4,
  },

  // Em andamento (3)
  {
    id: "task-7",
    code: "ALPHA-07",
    title: "Revisar Rascunho de Wireframe com Gerente de Produto",
    status: "in_progress",
    assignees: [DEMO_ASSIGNEES.marina, DEMO_ASSIGNEES.bruno],
    organization: "Alpha Sistemas Co.",
    dueDate: "30 out, 2026",
    priority: "baixa",
    subtasksCount: 5,
  },
  {
    id: "task-8",
    code: "SKY-08",
    title: "Ajustar Layout da Seção de Funcionalidades",
    status: "in_progress",
    assignees: [
      DEMO_ASSIGNEES.rafael,
      DEMO_ASSIGNEES.julia,
      DEMO_ASSIGNEES.lucas,
    ],
    organization: "Skyward Digital Ltda.",
    dueDate: "01 nov, 2026",
    priority: "media",
    subtasksCount: 3,
  },
  {
    id: "task-9",
    code: "NOVA-09",
    title: "Wireframe de Rodapé e Seção de Contato",
    status: "in_progress",
    assignees: [DEMO_ASSIGNEES.marina, DEMO_ASSIGNEES.camila],
    extraAssigneesCount: 5,
    organization: "Nova Soluções S.A.",
    dueDate: "02 nov, 2026",
    priority: "alta",
    subtasksCount: 2,
  },

  // Concluído (2)
  {
    id: "task-10",
    code: "TF-10",
    title: "Preparar Estrutura Base de Componentes",
    status: "done",
    assignees: [DEMO_ASSIGNEES.bruno, DEMO_ASSIGNEES.marina],
    extraAssigneesCount: 5,
    organization: "GreenTech Inovações Ltda.",
    dueDate: "27 out, 2026",
    priority: "baixa",
    subtasksCount: 3,
  },
  {
    id: "task-11",
    code: "SKY-11",
    title: "Definir Sistema de Grid e Espaçamentos",
    status: "done",
    assignees: [DEMO_ASSIGNEES.lucas, DEMO_ASSIGNEES.camila],
    extraAssigneesCount: 5,
    organization: "Skyward Digital Ltda.",
    dueDate: "28 out, 2026",
    priority: "media",
    subtasksCount: 2,
  },
];
