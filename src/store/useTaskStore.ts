"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { INITIAL_TASKS } from "@/data/mock-data";
import { formatDisplayDate } from "@/lib/date-utils";
import type {
  TaskFormPayload,
  TaskItem,
  TaskPriority,
  TaskStatus,
  ToastMessage,
} from "@/types/taskflow";

interface PersistedTaskState {
  tasks: TaskItem[];
  nextCodeNumber: number;
}

interface TaskStoreState extends PersistedTaskState {
  hasHydrated: boolean;
  toasts: ToastMessage[];
  setHasHydrated: (hydrated: boolean) => void;
  createTask: (payload: TaskFormPayload) => TaskItem;
  updateTask: (taskId: string, payload: TaskFormPayload) => void;
  deleteTask: (taskId: string) => void;
  duplicateTask: (taskId: string) => TaskItem | null;
  updateTaskStatus: (taskId: string, status: TaskStatus) => void;
  updateTaskPriority: (taskId: string, priority: TaskPriority) => void;
  commitBoardTasks: (nextTasks: TaskItem[], feedbackMessage?: string) => void;
  pushToast: (message: string, variant?: ToastMessage["variant"]) => void;
  dismissToast: (toastId: string) => void;
}

function generateId(prefix: string): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export const useTaskStore = create<TaskStoreState>()(
  persist(
    (set, get) => ({
      tasks: INITIAL_TASKS,
      nextCodeNumber: 12,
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

      createTask: (payload) => {
        const seq = get().nextCodeNumber;
        const code = `TF-${String(seq).padStart(2, "0")}`;
        const newTask: TaskItem = {
          id: generateId("task"),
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
        let updatedCode = "";
        set((state) => ({
          tasks: state.tasks.map((task) => {
            if (task.id !== taskId) return task;
            updatedCode = task.code;
            return {
              ...task,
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
          subtasks: clonedSubtasks,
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
        set({ tasks: nextTasks });
        if (feedbackMessage) {
          get().pushToast(feedbackMessage, "info");
        }
      },
    }),
    {
      name: "taskflow-tasks-storage",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (state): PersistedTaskState => ({
        tasks: state.tasks,
        nextCodeNumber: state.nextCodeNumber,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
