export type TaskPriority = "alta" | "media" | "baixa";

export type TaskStatus = "pending" | "todo" | "in_progress" | "done";

export interface Assignee {
  id: string;
  name: string;
  initials: string;
  avatarBg: string;
  accentDot?: string;
}

export interface SubtaskItem {
  id: string;
  title: string;
  completed: boolean;
}

export interface TaskItem {
  id: string;
  code: string;
  title: string;
  description?: string;
  status: TaskStatus;
  assignees: Assignee[];
  extraAssigneesCount?: number;
  organization: string;
  dueDate: string;
  dueDateISO?: string;
  priority: TaskPriority;
  subtasksCount: number;
  subtasks?: SubtaskItem[];
}

export interface TaskFormPayload {
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  organization: string;
  dueDateISO: string;
  assignees: Assignee[];
  subtasks: SubtaskItem[];
}

export type DeadlineFilterPreset =
  | "all"
  | "overdue"
  | "today"
  | "next7"
  | "this_month"
  | "custom";

export interface TaskFilters {
  statuses: TaskStatus[];
  priorities: TaskPriority[];
  assigneeIds: string[];
  deadlinePreset: DeadlineFilterPreset;
  customDateISO: string;
}

export interface ToastMessage {
  id: string;
  message: string;
  variant: "success" | "info" | "danger";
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
