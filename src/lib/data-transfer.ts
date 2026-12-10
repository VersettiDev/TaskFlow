import { isValidISODate } from "@/lib/date-utils";
import { appSnapshot, STORAGE_VERSION } from "@/lib/local-persistence";
import { normalizeLocalSettings } from "@/lib/local-preferences";
import { DEFAULT_TASK_FILTERS, getTaskDueDateISO } from "@/lib/task-filters";
import {
  initialNavigation,
  normalizeWorkspaceState,
} from "@/lib/workspace-state";
import type {
  Assignee,
  PersistedAppState,
  ProjectItem,
  TaskFilters,
  TaskItem,
  TeamItem,
  WorkspaceNavigation,
} from "@/types/taskflow";

export const MAX_IMPORT_BYTES = 10 * 1024 * 1024;
export interface ImportPreview {
  data: PersistedAppState;
  scope: "workspace" | "project";
  warnings: string[];
}
export interface TaskFlowExport {
  format: "taskflow";
  formatVersion: 1;
  schemaVersion: 2;
  scope: "workspace" | "project";
  exportedAt: string;
  data: PersistedAppState;
}

const reserved = new Set(["__proto__", "prototype", "constructor"]);
function invalid(label: string): never {
  throw new Error(
    `Arquivo inválido: ${label}. Os dados atuais foram preservados.`,
  );
}
function object(value: unknown, label: string): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value))
    return invalid(`${label} deve ser um objeto`);
  return value as Record<string, unknown>;
}
function list(value: unknown, label: string): unknown[] {
  if (!Array.isArray(value)) return invalid(`${label} deve ser uma lista`);
  return value;
}
function string(value: unknown, label: string, required = false): string {
  if (typeof value !== "string" || (required && !value.trim()))
    return invalid(`${label} deve ser um texto${required ? " não vazio" : ""}`);
  return value;
}
function id(value: unknown, label: string): string {
  const result = string(value, label, true);
  if (reserved.has(result) || /[\u0000-\u001f]/.test(result))
    return invalid(`${label} não é um identificador permitido`);
  return result;
}
function integer(value: unknown, label: string): number {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0)
    return invalid(`${label} deve ser um inteiro não negativo`);
  return value;
}
function boolean(value: unknown, label: string): boolean {
  if (typeof value !== "boolean")
    return invalid(`${label} deve ser verdadeiro ou falso`);
  return value;
}
function option<const T extends string>(
  value: unknown,
  options: readonly T[],
  label: string,
): T {
  if (typeof value !== "string" || !options.includes(value as T))
    return invalid(`${label} não é reconhecido`);
  return value as T;
}
function unique(values: string[], label: string): string[] {
  if (new Set(values).size !== values.length)
    return invalid(`há identificadores duplicados em ${label}`);
  return values;
}
function ids(value: unknown, label: string): string[] {
  return unique(
    list(value, label).map((value) => id(value, label)),
    label,
  );
}
function color(value: unknown, label: string): string {
  const result = string(value, label, true);
  // Apenas cores/gradientes locais; nunca imagens, URLs ou variáveis CSS externas.
  if (
    !/^(?:#[\da-f]{3,4}|#[\da-f]{6}|#[\da-f]{8}|[a-z]+|(?:rgba?|hsla?|linear-gradient|radial-gradient)\([a-z\d#(),.%\s+\-]+\))$/i.test(
      result,
    ) ||
    /url\s*\(|var\s*\(|image|expression/i.test(result)
  )
    return invalid(`${label} não é uma cor ou gradiente local válido`);
  return result;
}
function member(value: unknown): Assignee {
  const raw = object(value, "membro");
  return {
    id: id(raw.id, "ID do membro"),
    name: string(raw.name, "nome do membro", true),
    initials: string(raw.initials, "iniciais do membro", true),
    avatarBg: color(raw.avatarBg, "cor do membro"),
    ...(raw.accentDot !== undefined
      ? { accentDot: color(raw.accentDot, "cor de destaque") }
      : {}),
  };
}
function task(value: unknown): TaskItem {
  const raw = object(value, "tarefa");
  const assignees = list(raw.assignees, "responsáveis da tarefa").map(member);
  unique(
    assignees.map((item) => item.id),
    "responsáveis da tarefa",
  );
  const subtasks =
    raw.subtasks === undefined
      ? undefined
      : list(raw.subtasks, "subtarefas").map((value) => {
          const sub = object(value, "subtarefa");
          return {
            id: id(sub.id, "ID da subtarefa"),
            title: string(sub.title, "título da subtarefa"),
            completed: boolean(sub.completed, "conclusão da subtarefa"),
          };
        });
  if (subtasks)
    unique(
      subtasks.map((sub) => sub.id),
      "subtarefas da tarefa",
    );
  return {
    id: id(raw.id, "ID da tarefa"),
    code: string(raw.code, "código da tarefa", true),
    title: string(raw.title, "título da tarefa", true),
    status: option(
      raw.status,
      ["pending", "todo", "in_progress", "done"],
      "status",
    ),
    priority: option(raw.priority, ["alta", "media", "baixa"], "prioridade"),
    organization: string(raw.organization, "organização"),
    dueDate: string(raw.dueDate, "prazo"),
    assignees,
    subtasksCount: integer(raw.subtasksCount, "contagem de subtarefas"),
    ...(raw.projectId !== undefined
      ? { projectId: id(raw.projectId, "projeto da tarefa") }
      : {}),
    ...(raw.description !== undefined
      ? { description: string(raw.description, "descrição") }
      : {}),
    ...(raw.dueDateISO !== undefined
      ? { dueDateISO: string(raw.dueDateISO, "data ISO") }
      : {}),
    ...(raw.extraAssigneesCount !== undefined
      ? {
          extraAssigneesCount: integer(
            raw.extraAssigneesCount,
            "responsáveis adicionais",
          ),
        }
      : {}),
    ...(subtasks ? { subtasks } : {}),
  };
}
function filters(value: unknown, memberIds: Set<string>): TaskFilters {
  const raw = object(value, "filtros");
  const statuses = list(raw.statuses, "status dos filtros").map((value) =>
    option(
      value,
      ["pending", "todo", "in_progress", "done"],
      "status dos filtros",
    ),
  );
  const priorities = list(raw.priorities, "prioridades dos filtros").map(
    (value) =>
      option(value, ["alta", "media", "baixa"], "prioridade dos filtros"),
  );
  const assigneeIds = ids(raw.assigneeIds, "responsáveis dos filtros");
  unique(statuses, "status dos filtros");
  unique(priorities, "prioridades dos filtros");
  if (assigneeIds.some((id) => !memberIds.has(id)))
    return invalid("filtro referencia um membro inexistente");
  const customDateISO = string(raw.customDateISO, "data do filtro");
  if (customDateISO && !isValidISODate(customDateISO))
    return invalid("data do filtro não existe");
  return {
    statuses,
    priorities,
    assigneeIds,
    customDateISO,
    deadlinePreset: option(
      raw.deadlinePreset,
      ["all", "overdue", "today", "next7", "this_month", "custom"],
      "filtro de prazo",
    ),
  };
}
function checkSettings(raw: Record<string, unknown>) {
  if (raw.preferences !== undefined) {
    const pref = object(raw.preferences, "preferências");
    for (const key of [
      "reduceMotion",
      "notificationsEnabled",
      "notifyOverdue",
      "notifyUpcoming",
    ])
      if (pref[key] !== undefined) boolean(pref[key], key);
    if (pref.defaultView !== undefined)
      option(
        pref.defaultView,
        ["overview", "list", "board", "calendar"],
        "visualização padrão",
      );
    if (pref.taskStatus !== undefined)
      option(
        pref.taskStatus,
        ["pending", "todo", "in_progress", "done"],
        "status padrão",
      );
    if (pref.taskPriority !== undefined)
      option(
        pref.taskPriority,
        ["alta", "media", "baixa"],
        "prioridade padrão",
      );
    if (
      pref.weekStartsOn !== undefined &&
      pref.weekStartsOn !== 0 &&
      pref.weekStartsOn !== 1
    )
      invalid("início da semana não é reconhecido");
    if (
      pref.upcomingDays !== undefined &&
      ![1, 3, 7].includes(pref.upcomingDays as number)
    )
      invalid("antecedência das notificações não é reconhecida");
  }
  if (raw.notifications !== undefined) {
    const notifications = object(raw.notifications, "notificações");
    for (const key of ["readKeys", "dismissedKeys"])
      ids(notifications[key], "estado das notificações");
  }
}

/** Valida tudo em memória antes de qualquer gravação, com projeção dos campos conhecidos. */
export function parseImport(text: string): ImportPreview {
  if (new TextEncoder().encode(text).length > MAX_IMPORT_BYTES)
    throw new Error(
      "O arquivo excede o limite de 10 MB. Os dados atuais foram preservados.",
    );
  let parsed: unknown;
  try {
    parsed = JSON.parse(text.replace(/^\uFEFF/, ""));
  } catch {
    throw new Error(
      "Não foi possível ler o JSON. Os dados atuais foram preservados.",
    );
  }
  const pending = [{ value: parsed, depth: 0 }];
  while (pending.length) {
    const { value, depth } = pending.pop()!;
    if (depth > 30) invalid("estrutura aninhada demais");
    if (value && typeof value === "object")
      for (const [key, child] of Object.entries(value)) {
        if (reserved.has(key)) invalid("chave reservada na estrutura");
        if (child && typeof child === "object")
          pending.push({ value: child, depth: depth + 1 });
      }
  }
  const envelope = object(parsed, "conteúdo");
  let scope: ImportPreview["scope"] = "workspace",
    version = STORAGE_VERSION,
    raw: Record<string, unknown>;
  if (envelope.format !== undefined) {
    if (
      envelope.format !== "taskflow" ||
      envelope.formatVersion !== 1 ||
      envelope.schemaVersion !== STORAGE_VERSION
    )
      throw new Error(
        "Formato ou versão de backup incompatível. Os dados atuais foram preservados.",
      );
    scope = option(
      envelope.scope,
      ["workspace", "project"],
      "escopo do backup",
    );
    raw = object(envelope.data, "dados do backup");
  } else if (envelope.state !== undefined) {
    if (![0, 1, 2].includes(envelope.version as number))
      throw new Error(
        "Versão de dados incompatível. Os dados atuais foram preservados.",
      );
    version = envelope.version as number;
    raw = object(envelope.state, "estado salvo");
  } else raw = envelope;
  const tasks = list(raw.tasks, "tarefas").map(task);
  unique(
    tasks.map((task) => task.id),
    "tarefas",
  );
  unique(
    tasks.map((task) => task.code),
    "códigos de tarefas",
  );
  const nextCodeNumber =
    raw.nextCodeNumber === undefined && version < 2
      ? 12
      : integer(raw.nextCodeNumber, "sequência de códigos");
  let data: PersistedAppState;
  const warnings: string[] = [];
  if (
    version < 2 &&
    !["projects", "teams", "members", "navigation"].some(
      (key) => raw[key] !== undefined,
    )
  ) {
    data = {
      ...normalizeWorkspaceState({ tasks, nextCodeNumber }),
      ...normalizeLocalSettings(undefined),
    };
    warnings.push(
      "Dados antigos serão migrados, preservando tarefas, ordem e responsáveis.",
    );
  } else {
    const members = list(raw.members, "membros").map(member);
    const memberIds = new Set(
      unique(
        members.map((item) => item.id),
        "membros",
      ),
    );
    const teams: TeamItem[] = list(raw.teams, "equipes").map((value) => {
      const team = object(value, "equipe");
      const memberIdsInTeam = ids(team.memberIds, "membros da equipe");
      if (memberIdsInTeam.some((id) => !memberIds.has(id)))
        invalid("equipe referencia um membro inexistente");
      return {
        id: id(team.id, "ID da equipe"),
        name: string(team.name, "nome da equipe", true),
        orbStyle: color(team.orbStyle, "cor da equipe"),
        memberIds: memberIdsInTeam,
      };
    });
    const teamIds = new Set(
      unique(
        teams.map((team) => team.id),
        "equipes",
      ),
    );
    const projects: ProjectItem[] = list(raw.projects, "projetos").map(
      (value) => {
        const project = object(value, "projeto");
        const teamId =
          project.teamId === null
            ? null
            : id(project.teamId, "equipe do projeto");
        const ownerId =
          project.ownerId === null
            ? null
            : id(project.ownerId, "responsável do projeto");
        if (teamId && !teamIds.has(teamId))
          invalid("projeto referencia uma equipe inexistente");
        if (ownerId && !memberIds.has(ownerId))
          invalid("projeto referencia um responsável inexistente");
        return {
          id: id(project.id, "ID do projeto"),
          name: string(project.name, "nome do projeto", true),
          description: string(project.description, "descrição do projeto"),
          teamId,
          ownerId,
        };
      },
    );
    const projectIds = new Set(
      unique(
        projects.map((project) => project.id),
        "projetos",
      ),
    );
    if (scope === "project" && projects.length !== 1)
      invalid("um arquivo de projeto deve conter exatamente um projeto");
    for (const task of tasks) {
      if (!task.projectId || !projectIds.has(task.projectId))
        invalid("tarefa referencia um projeto inexistente");
      if (task.assignees.some((member) => !memberIds.has(member.id)))
        invalid("tarefa referencia um membro inexistente");
    }
    const nav = object(raw.navigation, "navegação");
    const activeProjectId =
      nav.activeProjectId === null
        ? null
        : id(nav.activeProjectId, "projeto ativo");
    const openProjectIds = ids(nav.openProjectIds, "abas abertas");
    if (
      openProjectIds.some((id) => !projectIds.has(id)) ||
      (activeProjectId &&
        (!projectIds.has(activeProjectId) ||
          !openProjectIds.includes(activeProjectId)))
    )
      invalid("navegação referencia um projeto inexistente ou uma aba fechada");
    const activeNav = option(
      nav.activeNav,
      ["home", "calendar", "tasks", "integration", "documents"],
      "seção ativa",
    );
    const activeViewTab = option(
      nav.activeViewTab,
      [
        "overview",
        "list",
        "board",
        "calendar",
        "workload",
        "workflow",
        "messages",
        "files",
      ],
      "visualização ativa",
    );
    const projectPreferences = Object.fromEntries(
      Object.entries(
        object(nav.projectPreferences, "preferências de projetos"),
      ).map(([key, value]) => {
        if (!projectIds.has(key))
          invalid("preferências referenciam um projeto inexistente");
        const pref = object(value, "preferência do projeto");
        return [
          key,
          {
            searchQuery: string(pref.searchQuery, "pesquisa salva"),
            filters: filters(pref.filters, memberIds),
          },
        ];
      }),
    );
    if (
      ["integration", "documents"].includes(activeNav) ||
      ["workload", "workflow", "messages", "files"].includes(activeViewTab)
    )
      warnings.push(
        "Áreas antigas sem implementação serão redirecionadas ao Quadro.",
      );
    const navigation: WorkspaceNavigation = {
      activeProjectId,
      openProjectIds,
      activeNav: ["home", "calendar", "tasks"].includes(activeNav)
        ? (activeNav as WorkspaceNavigation["activeNav"])
        : "tasks",
      activeViewTab: ["overview", "list", "board", "calendar"].includes(
        activeViewTab,
      )
        ? (activeViewTab as WorkspaceNavigation["activeViewTab"])
        : "board",
      teamsExpanded: boolean(nav.teamsExpanded, "expansão de equipes"),
      projectsExpanded: boolean(nav.projectsExpanded, "expansão de projetos"),
      projectPreferences,
    };
    checkSettings(raw);
    data = {
      ...normalizeWorkspaceState({
        tasks,
        nextCodeNumber,
        members,
        projects,
        teams,
        navigation,
      }),
      ...normalizeLocalSettings(raw),
    };
  }
  const invalidDates = data.tasks.filter(
    (task) => !getTaskDueDateISO(task),
  ).length;
  if (
    !Number.isSafeInteger(data.nextCodeNumber) ||
    data.nextCodeNumber >= Number.MAX_SAFE_INTEGER
  )
    invalid("sequência de códigos fora do intervalo seguro");
  if (invalidDates)
    warnings.push(
      `${invalidDates} tarefa(s) sem prazo válido serão preservadas, sem atribuir datas fictícias.`,
    );
  return { data, scope, warnings };
}

export function createExport(
  state: PersistedAppState,
  projectId?: string,
): TaskFlowExport {
  let data = appSnapshot(state);
  if (projectId) {
    const project = state.projects.find((project) => project.id === projectId);
    if (!project) throw new Error("Abra um projeto para exportar.");
    const tasks = state.tasks.filter((task) => task.projectId === projectId);
    const teams = state.teams.filter((team) => team.id === project.teamId);
    const relatedIds = new Set([
      project.ownerId,
      ...teams.flatMap((team) => team.memberIds),
      ...tasks.flatMap((task) => task.assignees.map((member) => member.id)),
    ]);
    data = {
      tasks,
      projects: [project],
      teams,
      members: state.members.filter((member) => relatedIds.has(member.id)),
      nextCodeNumber: state.nextCodeNumber,
      navigation: {
        ...initialNavigation(),
        activeProjectId: projectId,
        openProjectIds: [projectId],
        activeViewTab: state.navigation.activeViewTab,
        projectPreferences: state.navigation.projectPreferences[projectId]
          ? { [projectId]: state.navigation.projectPreferences[projectId] }
          : {},
      },
      ...normalizeLocalSettings(undefined),
    };
    // Remova referências de filtros a membros fora do recorte exportado.
    const filters = data.navigation.projectPreferences[projectId]?.filters;
    if (filters)
      data.navigation.projectPreferences = {
        [projectId]: {
          ...data.navigation.projectPreferences[projectId],
          filters: {
            ...filters,
            assigneeIds: filters.assigneeIds.filter((id) => relatedIds.has(id)),
          },
        },
      };
  }
  return {
    format: "taskflow",
    formatVersion: 1,
    schemaVersion: 2,
    scope: projectId ? "project" : "workspace",
    exportedAt: new Date().toISOString(),
    data,
  };
}

export function downloadJSON(value: unknown, filename: string) {
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(value, null, 2)], {
      type: "application/json;charset=utf-8",
    }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function addImportedProject(
  current: PersistedAppState,
  incoming: PersistedAppState,
  generateId: (prefix: string) => string,
): PersistedAppState {
  if (
    !Number.isSafeInteger(current.nextCodeNumber + incoming.tasks.length) ||
    current.nextCodeNumber + incoming.tasks.length >= Number.MAX_SAFE_INTEGER
  )
    throw new Error("Sequência de códigos fora do intervalo seguro.");
  const members = [...current.members],
    teams = [...current.teams],
    projects = [...current.projects];
  const memberIds = new Map<string, string>();
  const uniqueName = (name: string, items: { name: string }[]) => {
    let result = name,
      suffix = 1;
    while (
      items.some(
        (item) => item.name.toLocaleLowerCase() === result.toLocaleLowerCase(),
      )
    )
      result = `${name} (importado${suffix++ > 1 ? ` ${suffix - 1}` : ""})`;
    return result;
  };
  for (const member of incoming.members) {
    const existing = members.find(
      (item) =>
        item.id === member.id &&
        item.name === member.name &&
        item.initials === member.initials &&
        item.avatarBg === member.avatarBg &&
        item.accentDot === member.accentDot,
    );
    const next = existing ?? {
      ...member,
      id: generateId("member"),
      name: uniqueName(member.name, members),
    };
    memberIds.set(member.id, next.id);
    if (!existing) members.push(next);
  }
  const teamIds = new Map<string, string>();
  for (const team of incoming.teams) {
    const next = {
      ...team,
      id: generateId("team"),
      name: uniqueName(team.name, teams),
      memberIds: team.memberIds.map((id) => memberIds.get(id)!),
    };
    teamIds.set(team.id, next.id);
    teams.push(next);
  }
  const project = incoming.projects[0];
  const nextProject = {
    ...project,
    id: generateId("project"),
    name: uniqueName(project.name, projects),
    ownerId: project.ownerId ? memberIds.get(project.ownerId)! : null,
    teamId: project.teamId ? teamIds.get(project.teamId)! : null,
  };
  projects.push(nextProject);
  const codes = new Set(current.tasks.map((task) => task.code));
  let sequence = current.nextCodeNumber;
  const tasks = incoming.tasks.map((task) => {
    let code = task.code;
    while (codes.has(code)) code = `TF-${String(sequence++).padStart(2, "0")}`;
    codes.add(code);
    return {
      ...task,
      id: generateId("task"),
      code,
      projectId: nextProject.id,
      assignees: task.assignees.map(
        (member) =>
          members.find((item) => item.id === memberIds.get(member.id))!,
      ),
    };
  });
  const preferences = incoming.navigation.projectPreferences[project.id] ?? {
    searchQuery: "",
    filters: DEFAULT_TASK_FILTERS,
  };
  return {
    ...current,
    projects,
    members,
    teams,
    tasks: [...current.tasks, ...tasks],
    nextCodeNumber: Math.max(sequence, incoming.nextCodeNumber),
    navigation: {
      ...current.navigation,
      activeProjectId: nextProject.id,
      activeNav: "tasks",
      activeViewTab: current.preferences.defaultView,
      openProjectIds: [...current.navigation.openProjectIds, nextProject.id],
      projectPreferences: {
        ...current.navigation.projectPreferences,
        [nextProject.id]: {
          ...preferences,
          filters: {
            ...preferences.filters,
            assigneeIds: preferences.filters.assigneeIds.map(
              (id) => memberIds.get(id)!,
            ),
          },
        },
      },
    },
  };
}
