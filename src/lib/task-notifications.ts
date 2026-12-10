import { addDaysISO } from "@/lib/date-utils";
import { getTaskDueDateISO } from "@/lib/task-filters";
import type { LocalPreferences, ProjectItem, TaskItem } from "@/types/taskflow";

export interface TaskNotification {
  key: string;
  kind: "overdue" | "upcoming";
  task: TaskItem;
  project: ProjectItem;
  dueDateISO: string;
}

export function taskNotifications(
  tasks: TaskItem[],
  projects: ProjectItem[],
  preferences: LocalPreferences,
  todayISO: string,
): TaskNotification[] {
  if (!preferences.notificationsEnabled) return [];
  const byProject = new Map(projects.map((project) => [project.id, project]));
  const limit = addDaysISO(todayISO, preferences.upcomingDays);
  return tasks
    .flatMap((task): TaskNotification[] => {
      const dueDateISO = getTaskDueDateISO(task),
        project = byProject.get(task.projectId ?? "");
      if (task.status === "done" || !dueDateISO || !project) return [];
      const kind = dueDateISO < todayISO ? "overdue" : "upcoming";
      if (
        (kind === "overdue" && !preferences.notifyOverdue) ||
        (kind === "upcoming" &&
          (!preferences.notifyUpcoming || dueDateISO > limit))
      )
        return [];
      return [
        {
          key: JSON.stringify([task.id, dueDateISO, kind]),
          kind,
          task,
          project,
          dueDateISO,
        },
      ];
    })
    .sort((a, b) =>
      a.kind === b.kind
        ? a.dueDateISO.localeCompare(b.dueDateISO)
        : a.kind === "overdue"
          ? -1
          : 1,
    );
}
