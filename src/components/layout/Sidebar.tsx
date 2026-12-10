"use client";

import React, { useRef } from "react";
import { useDialogFocus } from "@/lib/use-dialog-focus";
import { EntityActions } from "@/components/workspace/WorkspaceMenus";
import {
  Calendar,
  ChevronDown,
  ChevronUp,
  Folder,
  HelpCircle,
  Home,
  PanelLeft,
  Plus,
  Settings,
  X,
} from "lucide-react";
import { ProjectSymbol } from "@/components/ui/TaskFlowLogo";
import type { ProjectItem, SidebarNavId, TeamItem } from "@/types/taskflow";

interface SidebarProps {
  activeNav: SidebarNavId;
  activeProjectId: string | null;
  teams: TeamItem[];
  projects: ProjectItem[];
  mobileOpen: boolean;
  onOpenGlobalSearch: () => void;
  onSelectNav: (navId: SidebarNavId) => void;
  onSelectProject: (projectId: string) => void;
  onCloseMobile: () => void;
  teamsExpanded: boolean;
  projectsExpanded: boolean;
  onToggleTeams: () => void;
  onToggleProjects: () => void;
  taskCounts: Record<string, number>;
  onCreateProject: () => void;
  onEditProject: (project: ProjectItem) => void;
  onDeleteProject: (project: ProjectItem) => void;
  onCreateTeam: () => void;
  onEditTeam: (team: TeamItem) => void;
  onDeleteTeam: (team: TeamItem) => void;
  onOpenSettings: () => void;
  onOpenHelp: () => void;
}

const GENERAL_NAV_ITEMS: {
  id: SidebarNavId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "home", label: "Início", icon: Home },
  { id: "calendar", label: "Calendário", icon: Calendar },
  { id: "tasks", label: "Tarefas", icon: Folder },
];

export function Sidebar({
  activeNav,
  activeProjectId,
  teams,
  projects,
  mobileOpen,
  onOpenGlobalSearch,
  onSelectNav,
  onSelectProject,
  onCloseMobile,
  teamsExpanded,
  projectsExpanded,
  onToggleTeams,
  onToggleProjects,
  taskCounts,
  onCreateProject,
  onEditProject,
  onDeleteProject,
  onCreateTeam,
  onEditTeam,
  onDeleteTeam,
  onOpenSettings,
  onOpenHelp,
}: SidebarProps) {
  const drawerRef = useRef<HTMLDivElement>(null);
  useDialogFocus(drawerRef, mobileOpen);
  const sidebarContent = (
    <aside className="flex h-full w-[216px] flex-col border-r border-[#22232a] bg-[#121316] px-2.5 py-3 select-none">
      {/* Ações rápidas */}
      <button
        type="button"
        onClick={() => {
          onCloseMobile();
          onOpenGlobalSearch();
        }}
        className="flex h-[34px] w-full items-center justify-between rounded-[8px] border border-[#26272e] bg-[#18191e] px-2.5 text-[12.5px] text-[#cfd2dc] transition-colors hover:border-[#30323c] hover:bg-[#1e2027]"
      >
        <span className="flex items-center gap-2">
          <PanelLeft className="h-3.5 w-3.5 text-[#8a8d9a]" />
          <span>Ações rápidas</span>
        </span>
        <kbd className="text-[10px] font-medium text-[#6b6e7b]">Ctrl/⌘ K</kbd>
      </button>

      {/* Navegação principal */}
      <div className="mt-4 flex-1 overflow-y-auto pr-0.5">
        <div>
          <p className="mb-1.5 px-2 text-[11px] font-medium text-[#666976]">
            Geral
          </p>
          <nav className="space-y-0.5" aria-label="Navegação geral">
            {GENERAL_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectNav(item.id);
                    onCloseMobile();
                  }}
                  className={`flex h-[32px] w-full items-center gap-2.5 rounded-[7px] px-2.5 text-[12.5px] transition-colors ${
                    isActive
                      ? "border border-[#2b2d37]/80 bg-[#21232b] font-medium text-[#f2f3f7]"
                      : "border border-transparent text-[#989ba8] hover:bg-[#191a1f] hover:text-[#e4e6ee]"
                  }`}
                >
                  <Icon
                    className={`h-3.5 w-3.5 shrink-0 ${
                      isActive ? "text-[#e5e7ef]" : "text-[#7b7e8b]"
                    }`}
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Seção Equipes */}
        <div className="mt-5">
          <div className="mb-1.5 flex items-center justify-between px-2">
            <button
              type="button"
              onClick={onToggleTeams}
              aria-expanded={teamsExpanded}
              className="flex items-center gap-1.5 text-[11.5px] font-medium text-[#757885] transition-colors hover:text-[#b8bbc7]"
            >
              {teamsExpanded ? (
                <ChevronUp className="h-3 w-3" />
              ) : (
                <ChevronDown className="h-3 w-3" />
              )}
              <span>Equipes</span>
            </button>
            <button
              type="button"
              aria-label="Adicionar equipe"
              title="Adicionar equipe"
              onClick={() => {
                onCloseMobile();
                onCreateTeam();
              }}
              className="rounded p-0.5 text-[#757885] transition-colors hover:bg-[#1e1f25] hover:text-[#cfd2dc]"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>

          {teamsExpanded && (
            <div className="space-y-0.5">
              {teams.map((team) => (
                <div key={team.id} className="group flex items-center">
                  <button
                    type="button"
                    onClick={() => {
                      onCloseMobile();
                      onEditTeam(team);
                    }}
                    aria-label={`Gerenciar equipe ${team.name}`}
                    title={team.name}
                    className="flex h-[30px] min-w-0 flex-1 items-center gap-2.5 rounded-[7px] px-2 text-[12.5px] text-[#9c9fac] transition-colors hover:bg-[#191a1f] hover:text-[#eceef4]"
                  >
                    <span
                      className="h-[15px] w-[15px] shrink-0 rounded-full shadow-inner"
                      style={{ background: team.orbStyle }}
                    />
                    <span className="truncate">{team.name}</span>
                    <span className="ml-auto text-[10px] text-[#6e717e]">
                      {team.memberIds.length}
                    </span>
                  </button>
                  <EntityActions
                    kind="equipe"
                    name={team.name}
                    onEdit={() => {
                      onCloseMobile();
                      onEditTeam(team);
                    }}
                    onDelete={() => {
                      onCloseMobile();
                      onDeleteTeam(team);
                    }}
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Seção Projetos */}
        <div className="mt-5">
          <div className="mb-1.5 flex items-center justify-between px-2">
            <button
              type="button"
              onClick={onToggleProjects}
              aria-expanded={projectsExpanded}
              className="flex items-center gap-1.5 text-[11.5px] font-medium text-[#757885] transition-colors hover:text-[#b8bbc7]"
            >
              {projectsExpanded ? (
                <ChevronUp className="h-3 w-3" />
              ) : (
                <ChevronDown className="h-3 w-3" />
              )}
              <span>Projetos</span>
            </button>
            <button
              type="button"
              aria-label="Novo projeto"
              title="Novo projeto"
              onClick={() => {
                onCloseMobile();
                onCreateProject();
              }}
              className="rounded p-0.5 text-[#757885] transition-colors hover:bg-[#1e1f25] hover:text-[#cfd2dc]"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>

          {projectsExpanded && (
            <div className="space-y-0.5">
              {projects.map((project) => {
                const isActive = project.id === activeProjectId;
                return (
                  <div key={project.id} className="group flex items-center">
                    <button
                      type="button"
                      aria-label={`Abrir projeto ${project.name}`}
                      title={project.name}
                      aria-current={isActive ? "page" : undefined}
                      onClick={() => {
                        onSelectProject(project.id);
                        onCloseMobile();
                      }}
                      className={`flex h-[30px] min-w-0 flex-1 items-center gap-2.5 rounded-[7px] px-2 text-[12.5px] transition-colors ${
                        isActive
                          ? "font-medium text-[#f1f2f6]"
                          : "text-[#8e919e] hover:bg-[#191a1f] hover:text-[#e2e4ec]"
                      }`}
                    >
                      <ProjectSymbol
                        className={`h-3.5 w-3.5 shrink-0 ${
                          isActive ? "text-[#e5e7ef]" : "text-[#7a7d8a]"
                        }`}
                      />
                      <span className="truncate">{project.name}</span>
                      <span className="ml-auto text-[10px] text-[#6e717e]">
                        {taskCounts[project.id] ?? 0}
                      </span>
                    </button>
                    <EntityActions
                      kind="projeto"
                      name={project.name}
                      onEdit={() => {
                        onCloseMobile();
                        onEditProject(project);
                      }}
                      onDelete={() => {
                        onCloseMobile();
                        onDeleteProject(project);
                      }}
                    />
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Rodapé da sidebar */}
      <div className="mt-auto space-y-0.5 pt-3">
        <button
          type="button"
          onClick={() => {
            onCloseMobile();
            onOpenHelp();
          }}
          className="flex h-[30px] w-full items-center gap-2.5 rounded-[7px] px-2 text-[12.5px] text-[#989ba8] transition-colors hover:bg-[#191a1f] hover:text-[#eceef4]"
        >
          <HelpCircle className="h-3.5 w-3.5 text-[#7a7d8a]" />
          <span>Ajuda</span>
        </button>
        <button
          type="button"
          className="flex h-[30px] w-full items-center gap-2.5 rounded-[7px] px-2 text-[12.5px] text-[#989ba8] transition-colors hover:bg-[#191a1f] hover:text-[#eceef4]"
          onClick={() => {
            onCloseMobile();
            onOpenSettings();
          }}
        >
          <Settings className="h-3.5 w-3.5 text-[#7a7d8a]" />
          <span>Configurações</span>
        </button>
      </div>
    </aside>
  );

  return (
    <>
      {/* Sidebar fixa no desktop */}
      <div className="hidden h-full shrink-0 md:block">{sidebarContent}</div>

      {/* Drawer mobile */}
      {mobileOpen && (
        <div
          ref={drawerRef}
          role="dialog"
          aria-modal="true"
          aria-label="Menu lateral"
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.stopPropagation();
              onCloseMobile();
            }
          }}
          className="fixed inset-0 z-50 flex md:hidden"
        >
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-[1px]"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 h-full">
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Fechar menu"
              className="absolute top-3 right-3 z-20 flex h-7 w-7 items-center justify-center rounded-md bg-[#1e1f26] text-[#9ca0ad] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
