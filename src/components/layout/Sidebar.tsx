"use client";

import React, { useState } from "react";
import {
  Calendar,
  ChevronDown,
  ChevronUp,
  FileText,
  Folder,
  HelpCircle,
  Home,
  Link2,
  PanelLeft,
  Plus,
  Settings,
  X,
} from "lucide-react";
import { ProjectSymbol } from "@/components/ui/TaskFlowLogo";
import type { ProjectItem, SidebarNavId, TeamItem } from "@/types/taskflow";

interface SidebarProps {
  activeNav: SidebarNavId;
  activeProjectId: string;
  teams: TeamItem[];
  projects: ProjectItem[];
  mobileOpen: boolean;
  onOpenGlobalSearch: () => void;
  onSelectNav: (navId: SidebarNavId) => void;
  onSelectProject: (projectId: string) => void;
  onCloseMobile: () => void;
}

const GENERAL_NAV_ITEMS: {
  id: SidebarNavId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "home", label: "Início", icon: Home },
  { id: "calendar", label: "Calendário", icon: Calendar },
  { id: "tasks", label: "Tarefas", icon: Folder },
  { id: "integration", label: "Integrações", icon: Link2 },
  { id: "documents", label: "Documentos", icon: FileText },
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
}: SidebarProps) {
  const [teamsExpanded, setTeamsExpanded] = useState(true);
  const [projectsExpanded, setProjectsExpanded] = useState(true);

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
        <kbd className="text-[11px] font-medium text-[#6b6e7b]">⌘K</kbd>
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
              onClick={() => setTeamsExpanded((prev) => !prev)}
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
              className="rounded p-0.5 text-[#757885] transition-colors hover:bg-[#1e1f25] hover:text-[#cfd2dc]"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>

          {teamsExpanded && (
            <div className="space-y-0.5">
              {teams.map((team) => (
                <button
                  key={team.id}
                  type="button"
                  className="flex h-[30px] w-full items-center gap-2.5 rounded-[7px] px-2 text-[12.5px] text-[#9c9fac] transition-colors hover:bg-[#191a1f] hover:text-[#eceef4]"
                >
                  <span
                    className="h-[15px] w-[15px] shrink-0 rounded-full shadow-inner"
                    style={{ background: team.orbStyle }}
                  />
                  <span className="truncate">{team.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Seção Projetos */}
        <div className="mt-5">
          <div className="mb-1.5 flex items-center justify-between px-2">
            <button
              type="button"
              onClick={() => setProjectsExpanded((prev) => !prev)}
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
                  <button
                    key={project.id}
                    type="button"
                    onClick={() => {
                      onSelectProject(project.id);
                      onCloseMobile();
                    }}
                    className={`flex h-[30px] w-full items-center gap-2.5 rounded-[7px] px-2 text-[12.5px] transition-colors ${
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
                  </button>
                );
              })}
            </div>
          )}

          <button
            type="button"
            className="mt-2 flex h-[30px] w-full items-center gap-2 rounded-[7px] px-2 text-[12.5px] text-[#8d909c] transition-colors hover:bg-[#191a1f] hover:text-[#eceef4]"
          >
            <Plus className="h-3.5 w-3.5 text-[#7a7d8a]" />
            <span>Nova Página</span>
          </button>
        </div>
      </div>

      {/* Rodapé da sidebar */}
      <div className="mt-auto space-y-0.5 pt-3">
        <button
          type="button"
          className="flex h-[30px] w-full items-center gap-2.5 rounded-[7px] px-2 text-[12.5px] text-[#989ba8] transition-colors hover:bg-[#191a1f] hover:text-[#eceef4]"
        >
          <HelpCircle className="h-3.5 w-3.5 text-[#7a7d8a]" />
          <span>Ajuda</span>
        </button>
        <button
          type="button"
          className="flex h-[30px] w-full items-center gap-2.5 rounded-[7px] px-2 text-[12.5px] text-[#989ba8] transition-colors hover:bg-[#191a1f] hover:text-[#eceef4]"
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
        <div className="fixed inset-0 z-50 flex md:hidden">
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
