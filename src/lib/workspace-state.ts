import {
  ASSIGNEE_LIST,
  INITIAL_PROJECTS,
  INITIAL_TASKS,
  INITIAL_TEAMS,
} from "@/data/mock-data";
import { DEFAULT_TASK_FILTERS } from "@/lib/task-filters";
import type {
  Assignee,
  PersistedWorkspaceState,
  ProjectItem,
  ProjectPreferences,
  TaskFilters,
  TaskItem,
  WorkspaceNavigation,
} from "@/types/taskflow";

export const LEGACY_PROJECT_ID = "minimal-finance";
export const EMPTY_PROJECT_PREFERENCES: ProjectPreferences = {
  searchQuery: "",
  filters: DEFAULT_TASK_FILTERS,
};

export function memberInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

export function initialNavigation(): WorkspaceNavigation {
  return {
    activeProjectId: LEGACY_PROJECT_ID,
    openProjectIds: ["ui-preview", LEGACY_PROJECT_ID],
    activeNav: "tasks",
    activeViewTab: "board",
    teamsExpanded: true,
    projectsExpanded: true,
    projectPreferences: {},
  };
}

function normalizeFilters(
  value: Partial<TaskFilters> | undefined,
  memberIds: Set<string>,
): TaskFilters {
  return {
    statuses: Array.isArray(value?.statuses)
      ? value.statuses.filter((id) =>
          ["pending", "todo", "in_progress", "done"].includes(id),
        )
      : [],
    priorities: Array.isArray(value?.priorities)
      ? value.priorities.filter((id) => ["alta", "media", "baixa"].includes(id))
      : [],
    assigneeIds: Array.isArray(value?.assigneeIds)
      ? value.assigneeIds.filter((id) => memberIds.has(id))
      : [],
    deadlinePreset:
      value?.deadlinePreset &&
      ["all", "overdue", "today", "next7", "this_month", "custom"].includes(
        value.deadlinePreset,
      )
        ? value.deadlinePreset
        : "all",
    customDateISO:
      typeof value?.customDateISO === "string" ? value.customDateISO : "",
  };
}

/** Compatível com versões 0/1 e também repara referências de snapshots v2. */
export function normalizeWorkspaceState(
  value: unknown,
): PersistedWorkspaceState {
  const saved = (value ?? {}) as Partial<PersistedWorkspaceState>;
  const tasks = Array.isArray(saved.tasks) ? saved.tasks : INITIAL_TASKS;
  const membersById = new Map<string, Assignee>();
  const hasMemberRegistry = Array.isArray(saved.members);
  const recoveredMemberIds = new Set<string>();
  for (const member of Array.isArray(saved.members)
    ? saved.members
    : ASSIGNEE_LIST)
    membersById.set(member.id, { ...member });
  for (const task of tasks) {
    for (const member of task.assignees) {
      if (
        !membersById.has(member.id) ||
        (!hasMemberRegistry && !recoveredMemberIds.has(member.id))
      )
        membersById.set(member.id, { ...member });
      recoveredMemberIds.add(member.id);
    }
  }
  const members = [...membersById.values()];
  const memberIds = new Set(membersById.keys());
  const teams = (Array.isArray(saved.teams) ? saved.teams : INITIAL_TEAMS).map(
    (team) => ({
      ...team,
      memberIds: [...new Set(team.memberIds ?? [])].filter((id) =>
        memberIds.has(id),
      ),
    }),
  );
  const teamIds = new Set(teams.map((team) => team.id));
  const projects: ProjectItem[] = (
    Array.isArray(saved.projects) ? saved.projects : INITIAL_PROJECTS
  ).map((project) => ({
    ...project,
    description: project.description ?? "",
    teamId:
      project.teamId && teamIds.has(project.teamId) ? project.teamId : null,
    ownerId:
      project.ownerId && memberIds.has(project.ownerId)
        ? project.ownerId
        : null,
  }));
  const projectIds = new Set(projects.map((project) => project.id));
  for (const task of tasks) {
    const projectId = task.projectId || LEGACY_PROJECT_ID;
    if (!projectIds.has(projectId)) {
      projects.push({
        id: projectId,
        name:
          projectId === LEGACY_PROJECT_ID
            ? "Projeto Finanças Mínimas"
            : "Projeto recuperado",
        description: "",
        teamId: null,
        ownerId: null,
      });
      projectIds.add(projectId);
    }
  }
  const navigation = { ...initialNavigation(), ...saved.navigation };
  navigation.openProjectIds = [...new Set(navigation.openProjectIds)].filter(
    (id) => projectIds.has(id),
  );
  if (navigation.activeProjectId && !projectIds.has(navigation.activeProjectId))
    navigation.activeProjectId =
      navigation.openProjectIds[0] ?? projects[0]?.id ?? null;
  if (
    navigation.activeProjectId &&
    !navigation.openProjectIds.includes(navigation.activeProjectId)
  )
    navigation.openProjectIds.push(navigation.activeProjectId);
  if (
    !["home", "calendar", "tasks", "integration", "documents"].includes(
      navigation.activeNav,
    )
  )
    navigation.activeNav = "tasks";
  if (
    ![
      "overview",
      "list",
      "board",
      "workload",
      "calendar",
      "workflow",
      "messages",
      "files",
    ].includes(navigation.activeViewTab)
  )
    navigation.activeViewTab = "board";
  navigation.projectPreferences = Object.fromEntries(
    Object.entries(navigation.projectPreferences ?? {})
      .filter(([id]) => projectIds.has(id))
      .map(([id, preferences]) => [
        id,
        {
          searchQuery:
            typeof preferences?.searchQuery === "string"
              ? preferences.searchQuery
              : "",
          filters: normalizeFilters(preferences?.filters, memberIds),
        },
      ]),
  );
  return {
    tasks: tasks.map((task) => ({
      ...task,
      projectId: task.projectId || LEGACY_PROJECT_ID,
      assignees: task.assignees.map((member) => membersById.get(member.id)!),
    })),
    nextCodeNumber: Math.max(
      saved.nextCodeNumber ?? 12,
      12,
      ...tasks.map(
        (task) => Number(task.code.match(/^TF-(\d+)$/)?.[1] ?? 0) + 1,
      ),
    ),
    projects,
    teams,
    members,
    navigation,
  };
}

export function membersForProject(
  project: ProjectItem | undefined,
  state: Pick<PersistedWorkspaceState, "teams" | "members">,
  currentTask?: TaskItem | null,
): Assignee[] {
  const team = state.teams.find((item) => item.id === project?.teamId);
  const ids = team
    ? new Set([
        ...team.memberIds,
        ...(currentTask?.assignees.map((member) => member.id) ?? []),
      ])
    : null;
  return state.members.filter((member) => !ids || ids.has(member.id));
}
