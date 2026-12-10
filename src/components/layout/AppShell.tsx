"use client";

import React, { useEffect, useMemo, useState } from "react";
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
import { SecondaryViewNotice } from "@/components/views/SecondaryViewNotice";
import {
  INITIAL_PROJECTS,
  INITIAL_TEAMS,
  INITIAL_TOPBAR_TABS,
  KANBAN_COLUMNS,
} from "@/data/mock-data";
import {
  DEFAULT_TASK_FILTERS,
  matchesTaskFilters,
  matchesTaskSearch,
} from "@/lib/task-filters";
import { useTaskStore } from "@/store/useTaskStore";
import type {
  BoardViewTabId,
  SidebarNavId,
  TaskFilters,
  TaskFormPayload,
  TaskItem,
  TaskStatus,
  TopbarTab,
} from "@/types/taskflow";

const VIEW_TAB_LABELS: Record<BoardViewTabId, string> = {
  overview: "Visão geral",
  list: "Lista",
  board: "Quadro",
  workload: "Carga de trabalho",
  calendar: "Calendário",
  workflow: "Fluxo",
  messages: "Mensagens",
  files: "Arquivos",
};

const NAV_LABELS: Record<SidebarNavId, string> = {
  home: "Início",
  calendar: "Calendário",
  tasks: "Tarefas",
  integration: "Integrações",
  documents: "Documentos",
};

export function AppShell() {
  const tasks = useTaskStore((state) => state.tasks);
  const createTask = useTaskStore((state) => state.createTask);
  const updateTask = useTaskStore((state) => state.updateTask);
  const deleteTask = useTaskStore((state) => state.deleteTask);
  const duplicateTask = useTaskStore((state) => state.duplicateTask);
  const updateTaskStatus = useTaskStore((state) => state.updateTaskStatus);
  const updateTaskPriority = useTaskStore((state) => state.updateTaskPriority);
  const commitBoardTasks = useTaskStore((state) => state.commitBoardTasks);

  const [topbarTabs, setTopbarTabs] =
    useState<TopbarTab[]>(INITIAL_TOPBAR_TABS);
  const [activeTopbarTabId, setActiveTopbarTabId] = useState<string>("design");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [filters, setFilters] = useState<TaskFilters>(DEFAULT_TASK_FILTERS);
  const [activeNav, setActiveNav] = useState<SidebarNavId>("tasks");
  const [activeProjectId, setActiveProjectId] =
    useState<string>("minimal-finance");
  const [activeViewTab, setActiveViewTab] = useState<BoardViewTabId>("board");
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState<boolean>(false);

  // Modais de CRUD e pesquisa global (Ctrl/Cmd + K)
  const [isTaskModalOpen, setIsTaskModalOpen] = useState<boolean>(false);
  const [taskToEdit, setTaskToEdit] = useState<TaskItem | null>(null);
  const [defaultCreateStatus, setDefaultCreateStatus] =
    useState<TaskStatus>("todo");
  const [taskPendingDelete, setTaskPendingDelete] = useState<TaskItem | null>(
    null,
  );
  const [isGlobalSearchOpen, setIsGlobalSearchOpen] = useState<boolean>(false);

  // Reidrata o estado persistido no LocalStorage somente após montagem no cliente.
  useEffect(() => {
    void useTaskStore.persist.rehydrate();
  }, []);

  // Atalho global Ctrl + K ou Cmd + K para pesquisa global.
  useEffect(() => {
    const handleGlobalShortcut = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (!event.repeat && !isTaskModalOpen && !taskPendingDelete) {
          setIsGlobalSearchOpen((prev) => !prev);
        }
      }
    };
    window.addEventListener("keydown", handleGlobalShortcut);
    return () => window.removeEventListener("keydown", handleGlobalShortcut);
  }, [isTaskModalOpen, taskPendingDelete]);

  const activeProject = useMemo(
    () =>
      INITIAL_PROJECTS.find((project) => project.id === activeProjectId) ??
      INITIAL_PROJECTS[1],
    [activeProjectId],
  );

  const filteredTasks = useMemo(
    () =>
      tasks.filter(
        (task) =>
          matchesTaskSearch(task, searchQuery) &&
          matchesTaskFilters(task, filters),
      ),
    [tasks, searchQuery, filters],
  );

  const handleCloseTopbarTab = (tabId: string) => {
    setTopbarTabs((prev) => {
      const next = prev.filter((tab) => tab.id !== tabId);
      if (tabId === activeTopbarTabId && next.length > 0) {
        setActiveTopbarTabId(next[0].id);
      }
      return next;
    });
  };

  const handleSelectNav = (navId: SidebarNavId) => {
    setActiveNav(navId);
    if (navId === "tasks") {
      setActiveViewTab("board");
    }
  };

  const handleOpenCreateModal = (status: TaskStatus = "todo") => {
    setTaskToEdit(null);
    setDefaultCreateStatus(status);
    setIsTaskModalOpen(true);
  };

  const handleOpenEditModal = (task: TaskItem) => {
    setTaskToEdit(task);
    setDefaultCreateStatus(task.status);
    setIsTaskModalOpen(true);
  };

  const handleSubmitTaskModal = (payload: TaskFormPayload) => {
    if (taskToEdit) {
      updateTask(taskToEdit.id, payload);
    } else {
      createTask(payload);
    }
    setIsTaskModalOpen(false);
    setTaskToEdit(null);
  };

  const handleConfirmDelete = (taskId: string) => {
    deleteTask(taskId);
    setTaskPendingDelete(null);
  };

  const handleClearAllFilters = () => {
    setFilters(DEFAULT_TASK_FILTERS);
    setSearchQuery("");
  };

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-[#121316] text-[#eceef4]">
      <Topbar
        tabs={topbarTabs}
        activeTabId={activeTopbarTabId}
        searchQuery={searchQuery}
        tasks={tasks}
        onSearchChange={setSearchQuery}
        onSelectSearchTask={(task) => {
          setActiveNav("tasks");
          setActiveViewTab("board");
          handleOpenEditModal(task);
        }}
        onOpenGlobalSearch={() => setIsGlobalSearchOpen(true)}
        onSelectTab={setActiveTopbarTabId}
        onCloseTab={handleCloseTopbarTab}
        onToggleMobileSidebar={() => setMobileSidebarOpen((prev) => !prev)}
      />

      <div className="flex min-h-0 flex-1">
        <Sidebar
          activeNav={activeNav}
          activeProjectId={activeProjectId}
          teams={INITIAL_TEAMS}
          projects={INITIAL_PROJECTS}
          mobileOpen={mobileSidebarOpen}
          onOpenGlobalSearch={() => setIsGlobalSearchOpen(true)}
          onSelectNav={handleSelectNav}
          onSelectProject={(projectId) => {
            setActiveProjectId(projectId);
            setActiveNav("tasks");
          }}
          onCloseMobile={() => setMobileSidebarOpen(false)}
        />

        <main className="flex min-w-0 flex-1 flex-col overflow-hidden bg-[#131418]">
          {activeNav === "tasks" ? (
            <>
              <ProjectHeader
                projectName={activeProject.name}
                onAddTaskClick={() => handleOpenCreateModal("todo")}
              />
              <ViewTabs
                activeTab={activeViewTab}
                totalTasksCount={filteredTasks.length}
                onSelectTab={setActiveViewTab}
              />

              {activeViewTab === "board" ? (
                <>
                  <BoardFilterBar
                    filters={filters}
                    searchQuery={searchQuery}
                    visibleCount={filteredTasks.length}
                    totalCount={tasks.length}
                    onChangeFilters={setFilters}
                    onClearSearch={() => setSearchQuery("")}
                    onClearAll={handleClearAllFilters}
                  />
                  <KanbanBoard
                    columns={KANBAN_COLUMNS}
                    allTasks={tasks}
                    searchQuery={searchQuery}
                    filters={filters}
                    onCommitBoardTasks={commitBoardTasks}
                    onAddTaskInColumn={handleOpenCreateModal}
                    onEditTask={handleOpenEditModal}
                    onDuplicateTask={duplicateTask}
                    onRequestDeleteTask={setTaskPendingDelete}
                    onChangeStatus={updateTaskStatus}
                    onChangePriority={updateTaskPriority}
                  />
                </>
              ) : (
                <SecondaryViewNotice
                  title={`Visualização "${VIEW_TAB_LABELS[activeViewTab]}"`}
                  description="Esta visualização faz parte da estrutura de navegação do TaskFlow e será implementada incrementalmente nas próximas etapas."
                  onReturnToBoard={() => setActiveViewTab("board")}
                />
              )}
            </>
          ) : (
            <SecondaryViewNotice
              title={`Seção "${NAV_LABELS[activeNav]}"`}
              description="Nesta etapa, a experiência principal está concentrada no gerenciamento completo de tarefas no quadro Kanban. As demais áreas serão expandidas nos próximos ciclos."
              onReturnToBoard={() => {
                setActiveNav("tasks");
                setActiveViewTab("board");
              }}
            />
          )}
        </main>
      </div>

      <TaskFormModal
        isOpen={isTaskModalOpen}
        taskToEdit={taskToEdit}
        defaultStatus={defaultCreateStatus}
        onClose={() => {
          setIsTaskModalOpen(false);
          setTaskToEdit(null);
        }}
        onSubmit={handleSubmitTaskModal}
      />

      <DeleteConfirmModal
        task={taskPendingDelete}
        onCancel={() => setTaskPendingDelete(null)}
        onConfirm={handleConfirmDelete}
      />

      <GlobalSearchModal
        isOpen={isGlobalSearchOpen}
        tasks={tasks}
        initialQuery={searchQuery}
        onClose={() => setIsGlobalSearchOpen(false)}
        onSelectTask={(task) => {
          setIsGlobalSearchOpen(false);
          setActiveNav("tasks");
          setActiveViewTab("board");
          handleOpenEditModal(task);
        }}
        onCreateTask={() => handleOpenCreateModal("todo")}
      />

      <ToastContainer />
    </div>
  );
}
