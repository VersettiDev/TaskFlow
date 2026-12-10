import { DEFAULT_LOCAL_PREFERENCES } from "../../src/lib/local-preferences";
import { formatDisplayDate } from "../../src/lib/date-utils";
import { initialNavigation } from "../../src/lib/workspace-state";
import type { PersistedAppState, TaskItem } from "../../src/types/taskflow";

export function workspaceFixture(): PersistedAppState {
  const ana = {
    id: "ana",
    name: "Ana Silva",
    initials: "AS",
    avatarBg: "#6366f1",
  };
  const bruno = {
    id: "bruno",
    name: "Bruno Souza",
    initials: "BS",
    avatarBg: "#10b981",
  };
  const carla = {
    id: "carla",
    name: "Carla Lima",
    initials: "CL",
    avatarBg: "#ec4899",
  };
  const makeTask = (
    id: string,
    title: string,
    status: TaskItem["status"],
    date: string,
  ): TaskItem => ({
    id,
    code: `${id.startsWith("a") ? "A" : "B"}-${id.slice(1).padStart(2, "0")}`,
    title,
    projectId: id.startsWith("a") ? "project-a" : "project-b",
    status,
    priority: "media",
    organization: "Cliente local",
    dueDate: formatDisplayDate(date),
    dueDateISO: date,
    description: "Conteúdo preservado",
    assignees: [id.startsWith("a") ? ana : bruno],
    subtasksCount: 2,
    subtasks: [
      { id: `${id}-s1`, title: "Planejar", completed: true },
      { id: `${id}-s2`, title: "Revisar", completed: false },
    ],
  });
  return {
    members: [ana, bruno, carla],
    teams: [
      {
        id: "team-a",
        name: "Equipe Aurora",
        orbStyle: "#6366f1",
        memberIds: [ana.id],
      },
      {
        id: "team-b",
        name: "Equipe Boreal",
        orbStyle: "#10b981",
        memberIds: [bruno.id, carla.id],
      },
    ],
    projects: [
      {
        id: "project-a",
        name: "Projeto Aurora",
        description: "Planejamento Aurora",
        teamId: "team-a",
        ownerId: ana.id,
      },
      {
        id: "project-b",
        name: "Projeto Boreal",
        description: "Planejamento Boreal",
        teamId: "team-b",
        ownerId: bruno.id,
      },
      {
        id: "project-empty",
        name: "Projeto Vazio",
        description: "",
        teamId: null,
        ownerId: null,
      },
    ],
    tasks: [
      makeTask("a1", "Entrega atrasada Aurora", "todo", "2026-12-09"),
      makeTask("a2", "Entrega hoje Aurora", "pending", "2026-12-10"),
      makeTask("a3", "Entrega limite Aurora", "in_progress", "2026-12-17"),
      makeTask("a4", "Entrega concluída", "done", "2026-12-01"),
      makeTask("a5", "Entrega de janeiro", "todo", "2027-01-02"),
      makeTask("b1", "Entrega privada Boreal", "todo", "2026-12-11"),
    ],
    nextCodeNumber: 25,
    navigation: {
      ...initialNavigation(),
      activeProjectId: "project-a",
      openProjectIds: ["project-a", "project-b"],
    },
    preferences: { ...DEFAULT_LOCAL_PREFERENCES },
    notifications: { readKeys: [], dismissedKeys: [] },
  };
}
