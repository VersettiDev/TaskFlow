"use client";

import React, { useMemo, useState } from "react";
import { KanbanBoard } from "@/components/board/KanbanBoard";
import { ProjectHeader } from "@/components/board/ProjectHeader";
import { ViewTabs } from "@/components/board/ViewTabs";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { SecondaryViewNotice } from "@/components/views/SecondaryViewNotice";
import {
  INITIAL_PROJECTS,
  INITIAL_TASKS,
  INITIAL_TEAMS,
  INITIAL_TOPBAR_TABS,
  KANBAN_COLUMNS,
} from "@/data/mock-data";
import type { BoardViewTabId, SidebarNavId, TopbarTab } from "@/types/taskflow";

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
  const [topbarTabs, setTopbarTabs] =
    useState<TopbarTab[]>(INITIAL_TOPBAR_TABS);
  const [activeTopbarTabId, setActiveTopbarTabId] = useState<string>("design");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [activeNav, setActiveNav] = useState<SidebarNavId>("tasks");
  const [activeProjectId, setActiveProjectId] =
    useState<string>("minimal-finance");
  const [activeViewTab, setActiveViewTab] = useState<BoardViewTabId>("board");
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState<boolean>(false);

  const activeProject = useMemo(
    () =>
      INITIAL_PROJECTS.find((project) => project.id === activeProjectId) ??
      INITIAL_PROJECTS[1],
    [activeProjectId],
  );

  const filteredTasks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return INITIAL_TASKS;

    return INITIAL_TASKS.filter(
      (task) =>
        task.title.toLowerCase().includes(query) ||
        task.code.toLowerCase().includes(query) ||
        task.organization.toLowerCase().includes(query),
    );
  }, [searchQuery]);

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

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-[#121316] text-[#eceef4]">
      <Topbar
        tabs={topbarTabs}
        activeTabId={activeTopbarTabId}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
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
              <ProjectHeader projectName={activeProject.name} />
              <ViewTabs
                activeTab={activeViewTab}
                totalTasksCount={filteredTasks.length}
                onSelectTab={setActiveViewTab}
              />

              {activeViewTab === "board" ? (
                <KanbanBoard
                  columns={KANBAN_COLUMNS}
                  tasks={filteredTasks}
                />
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
              description="Nesta primeira etapa de fundação, a experiência principal está concentrada no quadro Kanban de Tarefas. As demais áreas serão expandidas nos próximos ciclos."
              onReturnToBoard={() => {
                setActiveNav("tasks");
                setActiveViewTab("board");
              }}
            />
          )}
        </main>
      </div>
    </div>
  );
}
