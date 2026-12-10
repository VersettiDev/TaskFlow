"use client";

import React, { useEffect, useMemo, useState } from "react";
import { MotionConfig } from "motion/react";
import { BoardFilterBar } from "@/components/board/BoardFilterBar";
import { DeleteConfirmModal } from "@/components/board/DeleteConfirmModal";
import { KanbanBoard } from "@/components/board/KanbanBoard";
import { ProjectHeader } from "@/components/board/ProjectHeader";
import { TaskFormModal } from "@/components/board/TaskFormModal";
import { ViewTabs } from "@/components/board/ViewTabs";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { GlobalSearchModal } from "@/components/search/GlobalSearchModal";
import { ToastContainer } from "@/components/ui/ToastContainer";
import { ProjectOverview } from "@/components/views/ProjectOverview";
import { TaskListView } from "@/components/views/TaskListView";
import { TaskCalendarView } from "@/components/views/TaskCalendarView";
import { SettingsDialog } from "@/components/workspace/SettingsDialog";
import { HelpDialog } from "@/components/workspace/HelpDialog";
import { ShareProjectDialog } from "@/components/workspace/ShareProjectDialog";
import { NotificationsDialog } from "@/components/workspace/NotificationsDialog";
import { createExport, downloadJSON } from "@/lib/data-transfer";
import { RECOVERY_KEY } from "@/lib/local-persistence";
import { taskNotifications } from "@/lib/task-notifications";
import { useLocalToday } from "@/lib/use-local-today";
import {
  EntityDeleteDialog,
  MembersManager,
  ProjectEditor,
  ProjectPicker,
  TeamEditor,
} from "@/components/workspace/WorkspaceModals";
import { KANBAN_COLUMNS } from "@/data/mock-data";
import {
  DEFAULT_TASK_FILTERS,
  matchesTaskFilters,
  matchesTaskSearch,
} from "@/lib/task-filters";
import {
  EMPTY_PROJECT_PREFERENCES,
  membersForProject,
} from "@/lib/workspace-state";
import { useTaskStore } from "@/store/useTaskStore";
import type {
  ProjectItem,
  TaskFilters,
  TaskFormPayload,
  TaskItem,
  TaskStatus,
  TeamItem,
  TopbarTab,
} from "@/types/taskflow";

type Editor =
  | { kind: "project"; item: ProjectItem | null }
  | { kind: "team"; item: TeamItem | null };
type PendingDeletion =
  | { kind: "project"; item: ProjectItem }
  | { kind: "team"; item: TeamItem };

export function AppShell() {
  const store = useTaskStore();
  const {
    tasks,
    projects,
    teams,
    members,
    navigation,
    preferences: localPreferences,
    notifications: notificationState,
  } = store;
  const todayISO = useLocalToday();
  const { activeProjectId, activeNav, activeViewTab } = navigation;
  const currentView =
    activeNav === "home"
      ? "overview"
      : activeNav === "calendar"
        ? "calendar"
        : activeViewTab;
  const activeProject = projects.find(
    (project) => project.id === activeProjectId,
  );
  const preferences =
    (activeProjectId && navigation.projectPreferences[activeProjectId]) ||
    EMPTY_PROJECT_PREFERENCES;
  const { searchQuery, filters } = preferences;
  const projectTasks = useMemo(
    () => tasks.filter((task) => task.projectId === activeProjectId),
    [tasks, activeProjectId],
  );
  const filteredTasks = useMemo(
    () =>
      projectTasks.filter(
        (task) =>
          matchesTaskSearch(task, searchQuery) &&
          matchesTaskFilters(task, filters, todayISO),
      ),
    [projectTasks, searchQuery, filters, todayISO],
  );
  const notifications = useMemo(() => {
    const dismissed = new Set(notificationState.dismissedKeys);
    return taskNotifications(
      tasks,
      projects,
      localPreferences,
      todayISO,
    ).filter((item) => !dismissed.has(item.key));
  }, [
    tasks,
    projects,
    localPreferences,
    notificationState.dismissedKeys,
    todayISO,
  ]);
  const readKeys = new Set(notificationState.readKeys);
  const unreadCount = store.hasHydrated
    ? notifications.filter((item) => !readKeys.has(item.key)).length
    : 0;
  const taskCounts = useMemo(
    () =>
      tasks.reduce<Record<string, number>>((counts, task) => {
        if (task.projectId)
          counts[task.projectId] = (counts[task.projectId] ?? 0) + 1;
        return counts;
      }, {}),
    [tasks],
  );
  const projectMembers = useMemo(() => {
    const available = membersForProject(activeProject, { teams, members });
    const ids = new Set([
      ...available.map((member) => member.id),
      ...projectTasks.flatMap((task) =>
        task.assignees.map((member) => member.id),
      ),
    ]);
    return members.filter((member) => ids.has(member.id));
  }, [activeProject, teams, members, projectTasks]);
  const topbarTabs: TopbarTab[] = navigation.openProjectIds.flatMap((id) => {
    const project = projects.find((item) => item.id === id);
    return project
      ? [
          {
            id,
            label: project.name,
            icon: id === "ui-preview" ? ("code" as const) : ("tag" as const),
          },
        ]
      : [];
  });
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState<TaskItem | null>(null);
  const [defaultCreateStatus, setDefaultCreateStatus] =
    useState<TaskStatus>("todo");
  const [defaultCreateDueDateISO, setDefaultCreateDueDateISO] =
    useState<string>();
  const [taskPendingDelete, setTaskPendingDelete] = useState<TaskItem | null>(
    null,
  );
  const [isGlobalSearchOpen, setIsGlobalSearchOpen] = useState(false);
  const [editor, setEditor] = useState<Editor | null>(null);
  const [pendingDeletion, setPendingDeletion] =
    useState<PendingDeletion | null>(null);
  const [membersOpen, setMembersOpen] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const workspaceModalOpen = Boolean(
    editor ||
    pendingDeletion ||
    membersOpen ||
    pickerOpen ||
    settingsOpen ||
    helpOpen ||
    notificationsOpen ||
    shareOpen,
  );
  useEffect(() => {
    void useTaskStore.persist.rehydrate();
  }, []);
  useEffect(() => {
    const handleGlobalShortcut = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (
          !event.repeat &&
          !isTaskModalOpen &&
          !taskPendingDelete &&
          !workspaceModalOpen
        ) {
          if (activeProjectId) setIsGlobalSearchOpen((previous) => !previous);
          else setPickerOpen(true);
        }
      }
    };
    window.addEventListener("keydown", handleGlobalShortcut);
    return () => window.removeEventListener("keydown", handleGlobalShortcut);
  }, [isTaskModalOpen, taskPendingDelete, workspaceModalOpen, activeProjectId]);
  const setSearchQuery = (value: string) => {
    if (activeProjectId)
      store.updateProjectPreferences(activeProjectId, { searchQuery: value });
  };
  const setFilters = (value: TaskFilters) => {
    if (activeProjectId)
      store.updateProjectPreferences(activeProjectId, { filters: value });
  };
  const openSearch = () => {
    if (activeProject) setIsGlobalSearchOpen(true);
    else setPickerOpen(true);
  };
  const handleOpenCreateModal = (
    status: TaskStatus = localPreferences.taskStatus,
    dueDateISO?: string,
  ) => {
    if (!activeProject) return;
    setTaskToEdit(null);
    setDefaultCreateStatus(status);
    setDefaultCreateDueDateISO(dueDateISO);
    setIsTaskModalOpen(true);
  };
  const handleOpenEditModal = (task: TaskItem) => {
    setTaskToEdit(task);
    setDefaultCreateDueDateISO(undefined);
    setDefaultCreateStatus(task.status);
    setIsTaskModalOpen(true);
  };
  const handleSubmitTaskModal = (payload: TaskFormPayload) => {
    if (taskToEdit) store.updateTask(taskToEdit.id, payload);
    else store.createTask(payload);
    setIsTaskModalOpen(false);
    setTaskToEdit(null);
  };
  const selectSearchTask = (task: TaskItem) => {
    setIsGlobalSearchOpen(false);
    if (activeNav !== "tasks" && activeNav !== "calendar")
      store.updateNavigation({ activeNav: "tasks" });
    handleOpenEditModal(task);
  };
  const exportData = (projectId?: string): boolean => {
    try {
      const state = useTaskStore.getState();
      const filename = projectId
        ? `taskflow-projeto-${projectId.replace(/[^a-zA-Z0-9_-]/g, "-")}-${todayISO}.json`
        : `taskflow-backup-${todayISO}.json`;
      downloadJSON(createExport(state, projectId), filename);
      store.pushToast(
        projectId
          ? "Projeto exportado em JSON"
          : "Backup completo exportado em JSON",
      );
      return true;
    } catch {
      store.pushToast("Não foi possível exportar os dados.", "danger");
      return false;
    }
  };
  const exportRecovery = () => {
    try {
      const raw = localStorage.getItem(RECOVERY_KEY);
      if (!raw) throw new Error("Sem cópia");
      downloadJSON(JSON.parse(raw), `taskflow-recuperacao-${todayISO}.json`);
      store.pushToast("Cópia anterior exportada");
    } catch {
      store.pushToast("Não foi possível exportar a cópia anterior.", "danger");
    }
  };
  return (
    <MotionConfig
      reducedMotion={localPreferences.reduceMotion ? "always" : "user"}
    >
      <div
        data-reduced-motion={localPreferences.reduceMotion}
        className="flex h-screen w-screen flex-col overflow-hidden bg-[#121316] text-[#eceef4]"
      >
        <Topbar
          onOpenNotifications={() => setNotificationsOpen(true)}
          unreadCount={unreadCount}
          onShareProject={() => setShareOpen(true)}
          tabs={topbarTabs}
          activeTabId={activeProjectId}
          searchQuery={searchQuery}
          tasks={projectTasks}
          onSearchChange={setSearchQuery}
          onSelectSearchTask={selectSearchTask}
          onOpenGlobalSearch={openSearch}
          onSelectTab={store.openProject}
          onCloseTab={store.closeProject}
          onNewTab={() => setPickerOpen(true)}
          onToggleMobileSidebar={() =>
            setMobileSidebarOpen((previous) => !previous)
          }
        />
        <div className="flex min-h-0 flex-1">
          <Sidebar
            activeNav={activeNav}
            activeProjectId={activeProjectId}
            teams={teams}
            projects={projects}
            mobileOpen={mobileSidebarOpen}
            onOpenGlobalSearch={openSearch}
            onSelectNav={(id) =>
              store.updateNavigation({
                activeNav: id,
                activeViewTab:
                  id === "home"
                    ? "overview"
                    : id === "calendar"
                      ? "calendar"
                      : localPreferences.defaultView,
              })
            }
            onSelectProject={store.openProject}
            onCloseMobile={() => setMobileSidebarOpen(false)}
            teamsExpanded={navigation.teamsExpanded}
            projectsExpanded={navigation.projectsExpanded}
            onToggleTeams={() =>
              store.updateNavigation({
                teamsExpanded: !navigation.teamsExpanded,
              })
            }
            onToggleProjects={() =>
              store.updateNavigation({
                projectsExpanded: !navigation.projectsExpanded,
              })
            }
            taskCounts={taskCounts}
            onCreateProject={() => setEditor({ kind: "project", item: null })}
            onEditProject={(item) => setEditor({ kind: "project", item })}
            onDeleteProject={(item) =>
              setPendingDeletion({ kind: "project", item })
            }
            onCreateTeam={() => setEditor({ kind: "team", item: null })}
            onEditTeam={(item) => setEditor({ kind: "team", item })}
            onDeleteTeam={(item) => setPendingDeletion({ kind: "team", item })}
            onOpenSettings={() => setSettingsOpen(true)}
            onOpenHelp={() => setHelpOpen(true)}
          />
          <main className="flex min-w-0 flex-1 flex-col overflow-hidden bg-[#131418]">
            {activeProject ? (
              <>
                <ProjectHeader
                  projectName={activeProject.name}
                  description={activeProject.description}
                  teamName={
                    teams.find((team) => team.id === activeProject.teamId)
                      ?.name ?? "Sem equipe"
                  }
                  ownerName={
                    members.find(
                      (member) => member.id === activeProject.ownerId,
                    )?.name
                  }
                  taskCount={projectTasks.length}
                  onEdit={() =>
                    setEditor({ kind: "project", item: activeProject })
                  }
                  onDelete={() =>
                    setPendingDeletion({ kind: "project", item: activeProject })
                  }
                  onManageMembers={() => setMembersOpen(true)}
                  onAddTaskClick={() => handleOpenCreateModal()}
                />
                <ViewTabs
                  activeTab={currentView}
                  totalTasksCount={filteredTasks.length}
                  onSelectTab={(id) =>
                    store.updateNavigation({
                      activeNav: "tasks",
                      activeViewTab: id,
                    })
                  }
                />
                {["board", "list", "calendar"].includes(currentView) && (
                  <BoardFilterBar
                    key={`filters-${activeProject.id}`}
                    members={projectMembers}
                    filters={filters}
                    searchQuery={searchQuery}
                    visibleCount={filteredTasks.length}
                    totalCount={projectTasks.length}
                    onChangeFilters={setFilters}
                    onClearSearch={() => setSearchQuery("")}
                    onClearAll={() =>
                      store.updateProjectPreferences(activeProject.id, {
                        filters: DEFAULT_TASK_FILTERS,
                        searchQuery: "",
                      })
                    }
                  />
                )}
                {currentView === "board" ? (
                  <KanbanBoard
                    key={activeProject.id}
                    columns={KANBAN_COLUMNS}
                    allTasks={projectTasks}
                    searchQuery={searchQuery}
                    filters={filters}
                    todayISO={todayISO}
                    onCommitBoardTasks={store.commitBoardTasks}
                    onAddTaskInColumn={handleOpenCreateModal}
                    onEditTask={handleOpenEditModal}
                    onDuplicateTask={store.duplicateTask}
                    onRequestDeleteTask={setTaskPendingDelete}
                    onChangeStatus={store.updateTaskStatus}
                    onChangePriority={store.updateTaskPriority}
                  />
                ) : currentView === "overview" ? (
                  <ProjectOverview
                    key={`overview-${activeProject.id}`}
                    tasks={projectTasks}
                    onEdit={handleOpenEditModal}
                    onInspect={(selection) => {
                      store.updateProjectPreferences(activeProject.id, {
                        searchQuery: "",
                        filters: { ...DEFAULT_TASK_FILTERS, ...selection },
                      });
                      store.updateNavigation({
                        activeNav: "tasks",
                        activeViewTab: "list",
                      });
                    }}
                  />
                ) : currentView === "list" ? (
                  <TaskListView
                    key={`list-${activeProject.id}`}
                    tasks={filteredTasks}
                    onEdit={handleOpenEditModal}
                    onDuplicate={store.duplicateTask}
                    onRequestDelete={setTaskPendingDelete}
                    onChangeStatus={store.updateTaskStatus}
                    onChangePriority={store.updateTaskPriority}
                  />
                ) : (
                  <TaskCalendarView
                    key={`calendar-${activeProject.id}`}
                    tasks={filteredTasks}
                    weekStartsOn={localPreferences.weekStartsOn}
                    onCreate={(due) => handleOpenCreateModal(undefined, due)}
                    onEdit={handleOpenEditModal}
                  />
                )}
              </>
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
                <h1 className="text-[18px] font-semibold text-[#eceef4]">
                  Nenhum projeto aberto
                </h1>
                <p className="text-[13px] text-[#8e919e]">
                  Abra um projeto pela sidebar ou crie um novo para organizar
                  suas tarefas.
                </p>
                <button
                  type="button"
                  onClick={() => setPickerOpen(true)}
                  className="h-[34px] rounded-[8px] bg-[#5465ff] px-4 text-[12.5px] font-medium text-white hover:bg-[#6474ff]"
                >
                  Abrir projeto
                </button>
              </div>
            )}
          </main>
        </div>
        <TaskFormModal
          isOpen={isTaskModalOpen}
          taskToEdit={taskToEdit}
          defaultStatus={defaultCreateStatus}
          defaultDueDateISO={defaultCreateDueDateISO}
          defaultPriority={localPreferences.taskPriority}
          projects={projects}
          teams={teams}
          members={members}
          activeProjectId={activeProjectId ?? ""}
          onClose={() => {
            setIsTaskModalOpen(false);
            setTaskToEdit(null);
          }}
          onSubmit={handleSubmitTaskModal}
        />
        <DeleteConfirmModal
          task={taskPendingDelete}
          onCancel={() => setTaskPendingDelete(null)}
          onConfirm={(id) => {
            store.deleteTask(id);
            setTaskPendingDelete(null);
          }}
        />
        <GlobalSearchModal
          key={activeProjectId ?? "no-project"}
          isOpen={isGlobalSearchOpen}
          tasks={projectTasks}
          initialQuery={searchQuery}
          onClose={() => setIsGlobalSearchOpen(false)}
          onSelectTask={selectSearchTask}
          onCreateTask={() => handleOpenCreateModal()}
        />
        {editor?.kind === "project" && (
          <ProjectEditor
            key={editor.item?.id ?? "new-project"}
            project={editor.item}
            projects={projects}
            teams={teams}
            members={members}
            onClose={() => setEditor(null)}
            onSubmit={(payload) => {
              if (editor.item) store.updateProject(editor.item.id, payload);
              else store.createProject(payload);
              setEditor(null);
            }}
          />
        )}
        {editor?.kind === "team" && (
          <TeamEditor
            key={editor.item?.id ?? "new-team"}
            team={editor.item}
            teams={teams}
            members={members}
            onClose={() => setEditor(null)}
            onSubmit={(payload) => {
              if (editor.item) store.updateTeam(editor.item.id, payload);
              else store.createTeam(payload);
              setEditor(null);
            }}
          />
        )}
        {pendingDeletion && (
          <EntityDeleteDialog
            key={pendingDeletion.item.id}
            entity={pendingDeletion.item}
            kind={pendingDeletion.kind}
            projects={projects}
            tasks={tasks}
            onClose={() => setPendingDeletion(null)}
            onConfirm={(destinationId) => {
              if (pendingDeletion.kind === "team") {
                store.deleteTeam(pendingDeletion.item.id);
                setPendingDeletion(null);
              } else if (
                store.deleteProject(pendingDeletion.item.id, destinationId)
              )
                setPendingDeletion(null);
            }}
          />
        )}
        {membersOpen && (
          <MembersManager
            members={members}
            teams={teams}
            projects={projects}
            tasks={tasks}
            onCreate={store.createMember}
            onUpdate={store.updateMember}
            onDelete={store.deleteMember}
            onClose={() => setMembersOpen(false)}
          />
        )}
        {pickerOpen && (
          <ProjectPicker
            projects={projects}
            teams={teams}
            tasks={tasks}
            onClose={() => setPickerOpen(false)}
            onSelect={(id) => {
              store.openProject(id);
              setPickerOpen(false);
            }}
            onCreate={() => {
              setPickerOpen(false);
              setEditor({ kind: "project", item: null });
            }}
          />
        )}
        {settingsOpen && (
          <SettingsDialog
            preferences={localPreferences}
            onSave={store.updatePreferences}
            onClose={() => setSettingsOpen(false)}
            onManageMembers={() => {
              setSettingsOpen(false);
              setMembersOpen(true);
            }}
            onExport={() => {
              exportData();
            }}
            onExportRecovery={exportRecovery}
            onImport={store.importData}
            onRestore={store.restoreDemoData}
          />
        )}
        {helpOpen && <HelpDialog onClose={() => setHelpOpen(false)} />}
        {shareOpen && activeProject && (
          <ShareProjectDialog
            project={activeProject}
            taskCount={projectTasks.length}
            onExport={() => exportData(activeProject.id)}
            onClose={() => setShareOpen(false)}
          />
        )}
        {notificationsOpen && (
          <NotificationsDialog
            items={notifications}
            state={notificationState}
            enabled={localPreferences.notificationsEnabled}
            onRead={store.markNotificationsRead}
            onDismiss={store.dismissNotification}
            onRestore={store.restoreNotifications}
            onSettings={() => {
              setNotificationsOpen(false);
              setSettingsOpen(true);
            }}
            onSelect={(task) => {
              setNotificationsOpen(false);
              if (task.projectId && task.projectId !== activeProjectId)
                store.openProject(task.projectId);
              handleOpenEditModal(task);
            }}
            onClose={() => setNotificationsOpen(false)}
          />
        )}
        <ToastContainer />
      </div>
    </MotionConfig>
  );
}
