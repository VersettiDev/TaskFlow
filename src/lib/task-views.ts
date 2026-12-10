import { KANBAN_COLUMNS } from "@/data/mock-data";
import { addDaysISO, dateFromISO, localDateToISO } from "@/lib/date-utils";
import { getTaskDueDateISO } from "@/lib/task-filters";
import type { TaskItem, TaskPriority } from "@/types/taskflow";

export const PRIORITY_OPTIONS: {
  id: TaskPriority;
  label: string;
  color: string;
}[] = [
  { id: "alta", label: "Alta", color: "#df6c72" },
  { id: "media", label: "Média", color: "#d8994c" },
  { id: "baixa", label: "Baixa", color: "#5ea5e6" },
];

export function projectMetrics(tasks: TaskItem[], todayISO: string) {
  const completed = tasks.filter((task) => task.status === "done").length;
  const openWithDeadline = tasks.filter(
    (task) => task.status !== "done" && getTaskDueDateISO(task),
  );
  const byDeadline = (a: TaskItem, b: TaskItem) =>
    getTaskDueDateISO(a).localeCompare(getTaskDueDateISO(b));
  const limit = addDaysISO(todayISO, 7);
  return {
    total: tasks.length,
    completed,
    percentage: tasks.length ? Math.round((completed / tasks.length) * 100) : 0,
    statuses: KANBAN_COLUMNS.map((column) => ({
      id: column.id,
      label: column.title,
      color: column.dotColor,
      count: tasks.filter((task) => task.status === column.id).length,
    })),
    priorities: PRIORITY_OPTIONS.map((priority) => ({
      ...priority,
      count: tasks.filter((task) => task.priority === priority.id).length,
    })),
    overdue: openWithDeadline
      .filter((task) => getTaskDueDateISO(task) < todayISO)
      .sort(byDeadline),
    upcoming: openWithDeadline
      .filter((task) => {
        const due = getTaskDueDateISO(task);
        return due >= todayISO && due <= limit;
      })
      .sort(byDeadline),
  };
}

export type TaskSortKey =
  | "code"
  | "title"
  | "status"
  | "priority"
  | "assignees"
  | "organization"
  | "dueDate";
const collator = new Intl.Collator("pt-BR", {
  numeric: true,
  sensitivity: "base",
});

/** Ordenar a lista nunca altera a ordem manual persistida no quadro. */
export function sortTasks(
  tasks: TaskItem[],
  key: TaskSortKey | null,
  direction: "asc" | "desc",
) {
  if (!key) return tasks;
  const value = (task: TaskItem): string | number => {
    switch (key) {
      case "status":
        return KANBAN_COLUMNS.findIndex((column) => column.id === task.status);
      case "priority":
        return PRIORITY_OPTIONS.findIndex(
          (priority) => priority.id === task.priority,
        );
      case "assignees":
        return task.assignees.map((member) => member.name).join(", ");
      case "dueDate":
        return getTaskDueDateISO(task);
      default:
        return task[key];
    }
  };
  return [...tasks].sort((a, b) => {
    const av = value(a),
      bv = value(b);
    // Prazos ausentes ficam no final nos dois sentidos.
    if (key === "dueDate" && (!av || !bv)) return av ? -1 : bv ? 1 : 0;
    const comparison =
      typeof av === "number" && typeof bv === "number"
        ? av - bv
        : collator.compare(String(av), String(bv));
    return direction === "asc" ? comparison : -comparison;
  });
}

export function calendarDays(
  monthISO: string,
  weekStartsOn: 0 | 1 = 0,
): string[] {
  const start = dateFromISO(`${monthISO}-01`);
  start.setDate(1 - ((start.getDay() - weekStartsOn + 7) % 7));
  return Array.from({ length: 42 }, (_, index) => {
    const day = new Date(start);
    day.setDate(start.getDate() + index);
    return localDateToISO(day);
  });
}

export function shiftMonth(monthISO: string, delta: number): string {
  const date = dateFromISO(`${monthISO}-01`);
  date.setMonth(date.getMonth() + delta);
  return localDateToISO(date).slice(0, 7);
}
