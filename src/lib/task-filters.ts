import { parseDisplayDateToISO } from "@/lib/date-utils";
import type { TaskFilters, TaskItem } from "@/types/taskflow";

export const DEFAULT_TASK_FILTERS: TaskFilters = {
  statuses: [],
  priorities: [],
  assigneeIds: [],
  deadlinePreset: "all",
  customDateISO: "",
};

export function getTaskDueDateISO(task: TaskItem): string {
  return task.dueDateISO ?? parseDisplayDateToISO(task.dueDate);
}

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function addDaysISO(baseISO: string, days: number): string {
  const [y, m, d] = baseISO.split("-").map(Number);
  const date = new Date(y, m - 1, d + days);
  const ny = date.getFullYear();
  const nm = String(date.getMonth() + 1).padStart(2, "0");
  const nd = String(date.getDate()).padStart(2, "0");
  return `${ny}-${nm}-${nd}`;
}

/**
 * Pesquisa por título, identificador (código), descrição ou organização.
 */
export function matchesTaskSearch(task: TaskItem, query: string): boolean {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return true;

  return (
    task.title.toLowerCase().includes(normalized) ||
    task.code.toLowerCase().includes(normalized) ||
    task.organization.toLowerCase().includes(normalized) ||
    (task.description?.toLowerCase().includes(normalized) ?? false)
  );
}

/**
 * Combina filtros por status, prioridade, responsável e prazo.
 */
export function matchesTaskFilters(
  task: TaskItem,
  filters: TaskFilters,
): boolean {
  if (
    filters.statuses.length > 0 &&
    !filters.statuses.includes(task.status)
  ) {
    return false;
  }

  if (
    filters.priorities.length > 0 &&
    !filters.priorities.includes(task.priority)
  ) {
    return false;
  }

  if (
    filters.assigneeIds.length > 0 &&
    !task.assignees.some((member) => filters.assigneeIds.includes(member.id))
  ) {
    return false;
  }

  if (filters.deadlinePreset !== "all") {
    const dueISO = getTaskDueDateISO(task);
    const todayISO = getTodayISO();

    switch (filters.deadlinePreset) {
      case "overdue":
        if (dueISO >= todayISO) return false;
        break;
      case "today":
        if (dueISO !== todayISO) return false;
        break;
      case "next7": {
        const limitISO = addDaysISO(todayISO, 7);
        if (dueISO < todayISO || dueISO > limitISO) return false;
        break;
      }
      case "this_month": {
        const currentMonthPrefix = todayISO.slice(0, 7);
        if (!dueISO.startsWith(currentMonthPrefix)) return false;
        break;
      }
      case "custom":
        if (filters.customDateISO && dueISO !== filters.customDateISO) {
          return false;
        }
        break;
    }
  }

  return true;
}

export function countActiveFilterGroups(filters: TaskFilters): number {
  let count = 0;
  if (filters.statuses.length > 0) count += 1;
  if (filters.priorities.length > 0) count += 1;
  if (filters.assigneeIds.length > 0) count += 1;
  if (
    filters.deadlinePreset !== "all" &&
    (filters.deadlinePreset !== "custom" || Boolean(filters.customDateISO))
  ) {
    count += 1;
  }
  return count;
}
