"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { formatDisplayDate } from "@/lib/date-utils";
import { addImportedProject, type ImportPreview } from "@/lib/data-transfer";
import {
  appSnapshot,
  localStateStorage,
  persistReplacement,
  persistSnapshot,
  STORAGE_KEY,
  STORAGE_VERSION,
} from "@/lib/local-persistence";
import { normalizeLocalSettings } from "@/lib/local-preferences";
import {
  EMPTY_PROJECT_PREFERENCES,
  memberInitials,
  normalizeWorkspaceState,
} from "@/lib/workspace-state";
import type {
  Assignee,
  MemberPayload,
  PersistedAppState,
  LocalPreferences,
  ProjectItem,
  ProjectPayload,
  ProjectPreferences,
  TeamItem,
  TeamPayload,
  WorkspaceNavigation,
  TaskFormPayload,
  TaskItem,
  TaskPriority,
  TaskStatus,
  ToastMessage,
} from "@/types/taskflow";

interface TaskStoreState extends PersistedAppState {
  hasHydrated: boolean;
  toasts: ToastMessage[];
  setHasHydrated: (hydrated: boolean) => void;
  createTask: (payload: TaskFormPayload) => TaskItem | null;
  updateTask: (taskId: string, payload: TaskFormPayload) => void;
  deleteTask: (taskId: string) => void;
  duplicateTask: (taskId: string) => TaskItem | null;
  updateTaskStatus: (taskId: string, status: TaskStatus) => void;
  updateTaskPriority: (taskId: string, priority: TaskPriority) => void;
  commitBoardTasks: (nextTasks: TaskItem[], feedbackMessage?: string) => void;
  createProject: (payload: ProjectPayload) => ProjectItem;
  updateProject: (id: string, payload: ProjectPayload) => void;
  deleteProject: (id: string, destinationId?: string) => boolean;
  createTeam: (payload: TeamPayload) => TeamItem;
  updateTeam: (id: string, payload: TeamPayload) => void;
  deleteTeam: (id: string) => void;
  createMember: (payload: MemberPayload) => Assignee;
  updateMember: (id: string, payload: MemberPayload) => void;
  deleteMember: (id: string, replacementId?: string) => boolean;
  openProject: (id: string) => void;
  closeProject: (id: string) => void;
  updateNavigation: (patch: Partial<WorkspaceNavigation>) => void;
  updateProjectPreferences: (
    id: string,
    patch: Partial<ProjectPreferences>,
  ) => void;
  pushToast: (message: string, variant?: ToastMessage["variant"]) => void;
  dismissToast: (toastId: string) => void;
  updatePreferences: (preferences: LocalPreferences) => boolean;
  importData: (preview: ImportPreview) => boolean;
  restoreDemoData: () => boolean;
  markNotificationsRead: (keys: string[]) => void;
  dismissNotification: (key: string) => void;
  restoreNotifications: () => void;
}

function generateId(prefix: string): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export const useTaskStore = create<TaskStoreState>()(
  persist(
    (set, get) => ({
      ...normalizeWorkspaceState(undefined),
      ...normalizeLocalSettings(undefined),
      hasHydrated: false,
      toasts: [],

      setHasHydrated: (hydrated) => set({ hasHydrated: hydrated }),

      pushToast: (message, variant = "success") => {
        const id = generateId("toast");
        set((state) => ({
          toasts: [...state.toasts.slice(-3), { id, message, variant }],
        }));
      },

      dismissToast: (toastId) =>
        set((state) => ({
          toasts: state.toasts.filter((toast) => toast.id !== toastId),
        })),

      updatePreferences: (preferences) => {
        const next = normalizeLocalSettings({
          preferences,
          notifications: get().notifications,
        });
        try {
          persistSnapshot({ ...appSnapshot(get()), ...next });
        } catch {
          get().pushToast(
            "Não foi possível salvar as preferências. As preferências atuais foram mantidas.",
            "danger",
          );
          return false;
        }
        set(next);
        get().pushToast("Preferências salvas neste navegador");
        return true;
      },
      importData: (preview) => {
        let data: PersistedAppState;
        try {
          data =
            preview.scope === "project"
              ? addImportedProject(appSnapshot(get()), preview.data, generateId)
              : structuredClone(preview.data);
          persistReplacement(data);
        } catch {
          get().pushToast(
            "Não foi possível salvar a importação. Verifique o espaço e o acesso ao armazenamento. Os dados atuais foram preservados.",
            "danger",
          );
          return false;
        }
        set(data);
        get().pushToast(
          preview.scope === "project"
            ? "Projeto importado como cópia; dados existentes preservados"
            : "Backup completo importado com sucesso",
        );
        return true;
      },
      restoreDemoData: () => {
        const data: PersistedAppState = {
          ...structuredClone(normalizeWorkspaceState(undefined)),
          preferences: { ...get().preferences },
          notifications: { readKeys: [], dismissedKeys: [] },
        };
        data.navigation.activeViewTab = data.preferences.defaultView;
        try {
          persistReplacement(data);
        } catch {
          get().pushToast(
            "Não foi possível salvar a restauração. Verifique o espaço e o acesso ao armazenamento. Os dados atuais foram preservados.",
            "danger",
          );
          return false;
        }
        set(data);
        get().pushToast(
          "Dados demonstrativos restaurados; preferências pessoais mantidas",
        );
        return true;
      },
      markNotificationsRead: (keys) =>
        set((state) => ({
          notifications: {
            ...state.notifications,
            readKeys: [
              ...new Set([...state.notifications.readKeys, ...keys]),
            ].slice(-10000),
          },
        })),
      dismissNotification: (key) =>
        set((state) => ({
          notifications: {
            ...state.notifications,
            dismissedKeys: [
              ...new Set([...state.notifications.dismissedKeys, key]),
            ].slice(-10000),
          },
        })),
      restoreNotifications: () =>
        set((state) => ({
          notifications: { ...state.notifications, dismissedKeys: [] },
        })),

      createTask: (payload) => {
        const projectId = payload.projectId ?? get().navigation.activeProjectId;
        if (!get().projects.some((project) => project.id === projectId))
          return null;
        const seq = get().nextCodeNumber;
        if (!Number.isSafeInteger(seq) || seq >= Number.MAX_SAFE_INTEGER) {
          get().pushToast(
            "A sequência de códigos atingiu o limite seguro.",
            "danger",
          );
          return null;
        }
        const code = `TF-${String(seq).padStart(2, "0")}`;
        const newTask: TaskItem = {
          id: generateId("task"),
          projectId: projectId!,
          code,
          title: payload.title.trim(),
          description: payload.description.trim(),
          status: payload.status,
          priority: payload.priority,
          organization: payload.organization.trim(),
          dueDate: formatDisplayDate(payload.dueDateISO),
          dueDateISO: payload.dueDateISO,
          assignees: payload.assignees,
          subtasks: payload.subtasks,
          subtasksCount: payload.subtasks.length,
        };

        set((state) => ({
          tasks: [newTask, ...state.tasks],
          nextCodeNumber: state.nextCodeNumber + 1,
        }));

        get().pushToast(`Tarefa ${code} criada com sucesso`, "success");
        return newTask;
      },

      updateTask: (taskId, payload) => {
        if (
          payload.projectId &&
          !get().projects.some((project) => project.id === payload.projectId)
        )
          return;
        let updatedCode = "";
        set((state) => ({
          tasks: state.tasks.map((task) => {
            if (task.id !== taskId) return task;
            updatedCode = task.code;
            return {
              ...task,
              projectId: payload.projectId ?? task.projectId,
              title: payload.title.trim(),
              description: payload.description.trim(),
              status: payload.status,
              priority: payload.priority,
              organization: payload.organization.trim(),
              dueDate: formatDisplayDate(payload.dueDateISO),
              dueDateISO: payload.dueDateISO,
              assignees: payload.assignees,
              extraAssigneesCount:
                payload.assignees.length === task.assignees.length
                  ? task.extraAssigneesCount
                  : undefined,
              subtasks: payload.subtasks,
              subtasksCount: payload.subtasks.length,
            };
          }),
        }));

        if (updatedCode) {
          get().pushToast(`Tarefa ${updatedCode} atualizada`, "success");
        }
      },

      deleteTask: (taskId) => {
        const target = get().tasks.find((task) => task.id === taskId);
        set((state) => ({
          tasks: state.tasks.filter((task) => task.id !== taskId),
        }));
        if (target) {
          get().pushToast(`Tarefa ${target.code} excluída`, "danger");
        }
      },

      duplicateTask: (taskId) => {
        const { tasks, nextCodeNumber } = get();
        if (
          !Number.isSafeInteger(nextCodeNumber) ||
          nextCodeNumber >= Number.MAX_SAFE_INTEGER
        ) {
          get().pushToast(
            "A sequência de códigos atingiu o limite seguro.",
            "danger",
          );
          return null;
        }
        const sourceIndex = tasks.findIndex((task) => task.id === taskId);
        if (sourceIndex === -1) return null;

        const source = tasks[sourceIndex];
        const newCode = `TF-${String(nextCodeNumber).padStart(2, "0")}`;
        const clonedSubtasks = (source.subtasks ?? []).map((sub) => ({
          ...sub,
          id: generateId("sub"),
        }));

        const duplicated: TaskItem = {
          ...source,
          id: generateId("task"),
          code: newCode,
          title: `${source.title} (Cópia)`,
          assignees: [...source.assignees],
          subtasks: source.subtasks ? clonedSubtasks : undefined,
          subtasksCount: source.subtasks
            ? clonedSubtasks.length
            : source.subtasksCount,
        };

        const nextTasks = [...tasks];
        nextTasks.splice(sourceIndex + 1, 0, duplicated);

        set({
          tasks: nextTasks,
          nextCodeNumber: nextCodeNumber + 1,
        });

        get().pushToast(`Tarefa duplicada como ${newCode}`, "info");
        return duplicated;
      },

      updateTaskStatus: (taskId, status) => {
        const statusLabels: Record<TaskStatus, string> = {
          pending: "Pendente",
          todo: "A fazer",
          in_progress: "Em andamento",
          done: "Concluído",
        };
        const target = get().tasks.find((task) => task.id === taskId);
        if (!target || target.status === status) return;

        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === taskId ? { ...task, status } : task,
          ),
        }));

        get().pushToast(
          `${target.code} movida para "${statusLabels[status]}"`,
          "info",
        );
      },

      updateTaskPriority: (taskId, priority) => {
        const priorityLabels: Record<TaskPriority, string> = {
          alta: "Alta",
          media: "Média",
          baixa: "Baixa",
        };
        const target = get().tasks.find((task) => task.id === taskId);
        if (!target || target.priority === priority) return;

        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === taskId ? { ...task, priority } : task,
          ),
        }));

        get().pushToast(
          `Prioridade de ${target.code} alterada para ${priorityLabels[priority]}`,
          "info",
        );
      },

      commitBoardTasks: (nextTasks, feedbackMessage) => {
        const projectId = get().navigation.activeProjectId;
        const original = get().tasks.filter(
          (task) => task.projectId === projectId,
        );
        const ids = new Set(original.map((task) => task.id));
        if (
          nextTasks.length !== original.length ||
          new Set(nextTasks.map((task) => task.id)).size !== ids.size ||
          nextTasks.some(
            (task) => !ids.has(task.id) || task.projectId !== projectId,
          )
        )
          return;
        let index = 0;
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.projectId === projectId ? nextTasks[index++] : task,
          ),
        }));
        if (feedbackMessage) {
          get().pushToast(feedbackMessage, "info");
        }
      },

      openProject: (id) => {
        if (!get().projects.some((project) => project.id === id)) return;
        set((state) => ({
          navigation: {
            ...state.navigation,
            activeProjectId: id,
            activeNav: "tasks",
            activeViewTab: state.preferences.defaultView,
            openProjectIds: state.navigation.openProjectIds.includes(id)
              ? state.navigation.openProjectIds
              : [...state.navigation.openProjectIds, id],
          },
        }));
      },

      closeProject: (id) =>
        set((state) => {
          const index = state.navigation.openProjectIds.indexOf(id);
          const openProjectIds = state.navigation.openProjectIds.filter(
            (item) => item !== id,
          );
          return {
            navigation: {
              ...state.navigation,
              openProjectIds,
              activeProjectId:
                state.navigation.activeProjectId === id
                  ? (openProjectIds[
                      Math.min(index, openProjectIds.length - 1)
                    ] ?? null)
                  : state.navigation.activeProjectId,
            },
          };
        }),

      updateNavigation: (patch) =>
        set((state) => ({ navigation: { ...state.navigation, ...patch } })),

      updateProjectPreferences: (id, patch) => {
        if (!get().projects.some((project) => project.id === id)) return;
        set((state) => ({
          navigation: {
            ...state.navigation,
            projectPreferences: {
              ...state.navigation.projectPreferences,
              [id]: {
                ...(state.navigation.projectPreferences[id] ??
                  EMPTY_PROJECT_PREFERENCES),
                ...patch,
              },
            },
          },
        }));
      },

      createProject: (payload) => {
        const project = {
          ...payload,
          name: payload.name.trim(),
          description: payload.description.trim(),
          id: generateId("project"),
        };
        set((state) => ({ projects: [...state.projects, project] }));
        get().openProject(project.id);
        get().pushToast(`Projeto "${project.name}" criado`);
        return project;
      },

      updateProject: (id, payload) => {
        set((state) => ({
          projects: state.projects.map((project) =>
            project.id === id
              ? {
                  ...project,
                  ...payload,
                  name: payload.name.trim(),
                  description: payload.description.trim(),
                }
              : project,
          ),
        }));
        get().pushToast("Projeto atualizado");
      },

      deleteProject: (id, destinationId) => {
        const state = get();
        if (!state.projects.some((project) => project.id === id)) return false;
        const hasTasks = state.tasks.some((task) => task.projectId === id);
        const destination = state.projects.find(
          (project) => project.id === destinationId && project.id !== id,
        );
        if (hasTasks && !destination) return false;
        const projects = state.projects.filter((project) => project.id !== id);
        const openProjectIds = state.navigation.openProjectIds.filter(
          (item) => item !== id,
        );
        const activeProjectId =
          state.navigation.activeProjectId === id
            ? (destination?.id ?? openProjectIds[0] ?? projects[0]?.id ?? null)
            : state.navigation.activeProjectId;
        if (activeProjectId && !openProjectIds.includes(activeProjectId))
          openProjectIds.push(activeProjectId);
        const projectPreferences = { ...state.navigation.projectPreferences };
        delete projectPreferences[id];
        set({
          projects,
          tasks: state.tasks.map((task) =>
            task.projectId === id
              ? { ...task, projectId: destination!.id }
              : task,
          ),
          navigation: {
            ...state.navigation,
            activeProjectId,
            openProjectIds,
            projectPreferences,
          },
        });
        get().pushToast(
          hasTasks
            ? "Projeto excluído; tarefas transferidas para o destino escolhido"
            : "Projeto excluído",
          "info",
        );
        return true;
      },

      createTeam: (payload) => {
        const team = {
          ...payload,
          name: payload.name.trim(),
          memberIds: [...new Set(payload.memberIds)].filter((id) =>
            get().members.some((member) => member.id === id),
          ),
          id: generateId("team"),
        };
        set((state) => ({ teams: [...state.teams, team] }));
        get().pushToast(`Equipe "${team.name}" criada`);
        return team;
      },

      updateTeam: (id, payload) => {
        set((state) => ({
          teams: state.teams.map((team) =>
            team.id === id
              ? {
                  ...team,
                  ...payload,
                  name: payload.name.trim(),
                  memberIds: [...new Set(payload.memberIds)].filter(
                    (memberId) =>
                      state.members.some((member) => member.id === memberId),
                  ),
                }
              : team,
          ),
        }));
        get().pushToast(
          "Equipe atualizada; atribuições existentes preservadas",
        );
      },

      deleteTeam: (id) => {
        set((state) => ({
          teams: state.teams.filter((team) => team.id !== id),
          projects: state.projects.map((project) =>
            project.teamId === id ? { ...project, teamId: null } : project,
          ),
        }));
        get().pushToast(
          "Equipe excluída; projetos, membros e tarefas preservados",
          "info",
        );
      },

      createMember: (payload) => {
        const member = {
          ...payload,
          name: payload.name.trim(),
          initials: memberInitials(payload.name),
          id: generateId("member"),
        };
        set((state) => ({ members: [...state.members, member] }));
        get().pushToast(`Membro "${member.name}" criado`);
        return member;
      },

      updateMember: (id, payload) => {
        const member = get().members.find((item) => item.id === id);
        if (!member) return;
        const updated = {
          ...member,
          ...payload,
          name: payload.name.trim(),
          initials: memberInitials(payload.name),
        };
        set((state) => ({
          members: state.members.map((item) =>
            item.id === id ? updated : item,
          ),
          tasks: state.tasks.map((task) => ({
            ...task,
            assignees: task.assignees.map((item) =>
              item.id === id ? updated : item,
            ),
          })),
        }));
        get().pushToast("Membro e atribuições atualizados");
      },

      deleteMember: (id, replacementId) => {
        const state = get();
        const replacement = state.members.find(
          (member) => member.id === replacementId && member.id !== id,
        );
        const referenced =
          state.tasks.some((task) =>
            task.assignees.some((member) => member.id === id),
          ) || state.projects.some((project) => project.ownerId === id);
        if (referenced && !replacement) return false;
        const navigation = {
          ...state.navigation,
          projectPreferences: Object.fromEntries(
            Object.entries(state.navigation.projectPreferences).map(
              ([projectId, preferences]) => [
                projectId,
                {
                  ...preferences,
                  filters: {
                    ...preferences.filters,
                    assigneeIds: [
                      ...new Set(
                        preferences.filters.assigneeIds.flatMap((memberId) =>
                          memberId === id
                            ? replacement
                              ? [replacement.id]
                              : []
                            : [memberId],
                        ),
                      ),
                    ],
                  },
                },
              ],
            ),
          ),
        };
        set({
          members: state.members.filter((member) => member.id !== id),
          teams: state.teams.map((team) => ({
            ...team,
            memberIds: [
              ...new Set(
                team.memberIds.flatMap((memberId) =>
                  memberId === id
                    ? replacement
                      ? [replacement.id]
                      : []
                    : [memberId],
                ),
              ),
            ],
          })),
          projects: state.projects.map((project) =>
            project.ownerId === id
              ? { ...project, ownerId: replacement?.id ?? null }
              : project,
          ),
          tasks: state.tasks.map((task) => ({
            ...task,
            assignees: [
              ...new Map(
                task.assignees
                  .flatMap((member) =>
                    member.id === id
                      ? replacement
                        ? [replacement]
                        : []
                      : [member],
                  )
                  .map((member) => [member.id, member]),
              ).values(),
            ],
          })),
          navigation,
        });
        get().pushToast("Membro excluído; atribuições atualizadas", "info");
        return true;
      },
    }),
    {
      name: STORAGE_KEY,
      version: STORAGE_VERSION,
      storage: createJSONStorage(() => localStateStorage),
      skipHydration: true,
      migrate: (saved, version) => {
        if (version < 2 && typeof localStorage !== "undefined") {
          const backupKey = `taskflow-tasks-storage-v${version}-backup`;
          try {
            if (!localStorage.getItem(backupKey)) {
              const original = localStorage.getItem("taskflow-tasks-storage");
              if (original) localStorage.setItem(backupKey, original);
            }
          } catch {
            // A cópia opcional não deve impedir a leitura dos dados se faltar espaço.
          }
        }
        return {
          ...normalizeWorkspaceState(saved),
          ...normalizeLocalSettings(saved),
        };
      },
      merge: (saved, current) => ({
        ...current,
        ...normalizeWorkspaceState(saved),
        ...normalizeLocalSettings(saved),
      }),
      partialize: (state): PersistedAppState => appSnapshot(state),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
