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
  /** Ausente somente nos dados legados; preenchido pela migração da store. */
  projectId?: string;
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
  projectId?: string;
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
  memberIds: string[];
}

export interface ProjectItem {
  id: string;
  name: string;
  description: string;
  teamId: string | null;
  ownerId: string | null;
}

export type ProjectPayload = Omit<ProjectItem, "id">;
export type TeamPayload = Omit<TeamItem, "id">;
export type MemberPayload = Pick<Assignee, "name" | "avatarBg">;

export interface ProjectPreferences {
  searchQuery: string;
  filters: TaskFilters;
}

export interface WorkspaceNavigation {
  activeProjectId: string | null;
  openProjectIds: string[];
  activeNav: SidebarNavId;
  activeViewTab: BoardViewTabId;
  teamsExpanded: boolean;
  projectsExpanded: boolean;
  projectPreferences: Record<string, ProjectPreferences>;
}

export interface PersistedWorkspaceState {
  tasks: TaskItem[];
  nextCodeNumber: number;
  projects: ProjectItem[];
  teams: TeamItem[];
  members: Assignee[];
  navigation: WorkspaceNavigation;
}

export type SidebarNavId = "home" | "calendar" | "tasks";

export type BoardViewTabId = "overview" | "list" | "board" | "calendar";

export interface LocalPreferences {
  defaultView: BoardViewTabId;
  taskStatus: TaskStatus;
  taskPriority: TaskPriority;
  weekStartsOn: 0 | 1;
  reduceMotion: boolean;
  notificationsEnabled: boolean;
  notifyOverdue: boolean;
  notifyUpcoming: boolean;
  upcomingDays: 1 | 3 | 7;
}

export interface LocalNotificationState {
  readKeys: string[];
  dismissedKeys: string[];
}

export interface PersistedAppState extends PersistedWorkspaceState {
  preferences: LocalPreferences;
  notifications: LocalNotificationState;
}
