export type TaskPriority = "alta" | "media" | "baixa";

export type TaskStatus = "pending" | "todo" | "in_progress" | "done";

export interface Assignee {
  id: string;
  name: string;
  initials: string;
  avatarBg: string;
  accentDot?: string;
}

export interface TaskItem {
  id: string;
  code: string;
  title: string;
  status: TaskStatus;
  assignees: Assignee[];
  extraAssigneesCount?: number;
  organization: string;
  dueDate: string;
  priority: TaskPriority;
  subtasksCount: number;
}

export interface KanbanColumnConfig {
  id: TaskStatus;
  title: string;
  dotColor: string;
  badgeClassName: string;
  showInlineAddButton?: boolean;
}

export interface TopbarTab {
  id: string;
  label: string;
  icon: "code" | "tag";
}

export interface TeamItem {
  id: string;
  name: string;
  orbStyle: string;
}

export interface ProjectItem {
  id: string;
  name: string;
}

export type SidebarNavId =
  | "home"
  | "calendar"
  | "tasks"
  | "integration"
  | "documents";

export type BoardViewTabId =
  | "overview"
  | "list"
  | "board"
  | "workload"
  | "calendar"
  | "workflow"
  | "messages"
  | "files";
