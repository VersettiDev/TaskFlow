"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Bell,
  Code2,
  Menu,
  Plus,
  Search,
  Tag,
  UserPlus,
  X,
} from "lucide-react";
import { PriorityBadge } from "@/components/ui/PriorityBadge";
import { TaskFlowLogo } from "@/components/ui/TaskFlowLogo";
import { KANBAN_COLUMNS } from "@/data/mock-data";
import { matchesTaskSearch } from "@/lib/task-filters";
import type { TaskItem, TopbarTab } from "@/types/taskflow";

interface TopbarProps {
  tabs: TopbarTab[];
  activeTabId: string | null;
  searchQuery: string;
  tasks: TaskItem[];
  onSearchChange: (value: string) => void;
  onSelectSearchTask: (task: TaskItem) => void;
  onOpenGlobalSearch: () => void;
  onSelectTab: (tabId: string) => void;
  onCloseTab: (tabId: string) => void;
  onToggleMobileSidebar: () => void;
  onNewTab: () => void;
  onOpenNotifications: () => void;
  unreadCount: number;
  onShareProject: () => void;
}

export function Topbar({
  tabs,
  activeTabId,
  searchQuery,
  tasks,
  onSearchChange,
  onSelectSearchTask,
  onOpenGlobalSearch,
  onSelectTab,
  onCloseTab,
  onToggleMobileSidebar,
  onNewTab,
  onOpenNotifications,
  unreadCount,
  onShareProject,
}: TopbarProps) {
  const [searchFocused, setSearchFocused] = useState(false);
  const searchBoxRef = useRef<HTMLDivElement>(null);

  const quickResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    return tasks
      .filter((task) => matchesTaskSearch(task, searchQuery))
      .slice(0, 6);
  }, [tasks, searchQuery]);

  const showQuickDropdown = searchFocused && searchQuery.trim().length > 0;
  const unreadLabel = `${unreadCount} ${unreadCount === 1 ? "aviso não lido" : "avisos não lidos"}`;

  useEffect(() => {
    if (!showQuickDropdown) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchBoxRef.current &&
        !searchBoxRef.current.contains(event.target as Node)
      ) {
        setSearchFocused(false);
      }
    };
    window.addEventListener("mousedown", handleClickOutside);
    return () => window.removeEventListener("mousedown", handleClickOutside);
  }, [showQuickDropdown]);

  return (
    <header className="flex h-[48px] shrink-0 items-center justify-between border-b border-[#22232a] bg-[#121316] px-3">
      {/* Bloco esquerdo: marca TaskFlow + busca alinhada à sidebar */}
      <div className="flex min-w-0 flex-1 items-center gap-2.5">
        <button
          type="button"
          onClick={onToggleMobileSidebar}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[#9ca0ad] hover:bg-[#1d1e24] hover:text-white md:hidden"
          aria-label="Abrir menu lateral"
        >
          <Menu className="h-4 w-4" />
        </button>

        <div
          ref={searchBoxRef}
          className="relative flex min-w-0 flex-1 items-center gap-2 md:w-[204px] md:flex-none md:gap-3 md:pr-2"
        >
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md">
            <TaskFlowLogo className="h-[22px] w-[22px]" />
          </div>

          <label className="relative flex h-[30px] min-w-0 flex-1 items-center rounded-[7px] border border-[#26272e] bg-[#1a1b20] px-2.5 transition-colors focus-within:border-[#3c3f4d]">
            <Search className="mr-2 h-3.5 w-3.5 shrink-0 text-[#6e717e]" />
            <input
              type="text"
              value={searchQuery}
              onFocus={() => setSearchFocused(true)}
              onChange={(e) => {
                onSearchChange(e.target.value);
                setSearchFocused(true);
              }}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  setSearchFocused(false);
                } else if (e.key === "Enter" && quickResults.length > 0) {
                  e.preventDefault();
                  setSearchFocused(false);
                  onSelectSearchTask(quickResults[0]);
                }
              }}
              placeholder="Buscar"
              aria-label="Buscar tarefas"
              className="min-w-0 w-full bg-transparent text-[12px] text-[#eceef4] placeholder:text-[#6e717e] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                aria-label="Limpar busca"
                className="ml-1 text-[#6e717e] hover:text-[#eceef4]"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </label>

          {/* Resultados instantâneos na busca da topbar */}
          {showQuickDropdown && (
            <div className="fixed top-[44px] right-3 left-3 z-50 rounded-[10px] border border-[#2c2e38] bg-[#181920] p-1.5 shadow-2xl sm:absolute sm:top-[36px] sm:right-auto sm:left-10 sm:w-[370px]">
              <div className="flex items-center justify-between px-2 py-1 text-[10.5px] font-medium tracking-wide text-[#6d707d] uppercase">
                <span>Resultados ({quickResults.length})</span>
                <button
                  type="button"
                  onClick={() => {
                    setSearchFocused(false);
                    onOpenGlobalSearch();
                  }}
                  className="text-[#7888ff] normal-case hover:underline"
                >
                  Abrir pesquisa global (⌘K)
                </button>
              </div>

              {quickResults.length === 0 ? (
                <p className="px-2.5 py-4 text-center text-[12px] text-[#757885]">
                  Nenhuma tarefa encontrada.
                </p>
              ) : (
                <ul className="max-h-[260px] space-y-0.5 overflow-y-auto">
                  {quickResults.map((task) => {
                    const col = KANBAN_COLUMNS.find(
                      (item) => item.id === task.status,
                    );
                    return (
                      <li key={task.id}>
                        <button
                          type="button"
                          onClick={() => {
                            setSearchFocused(false);
                            onSelectSearchTask(task);
                          }}
                          className="flex w-full items-center justify-between gap-2 rounded-[7px] px-2.5 py-2 text-left transition-colors hover:bg-[#23252f]"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5">
                              <span
                                className="h-[6px] w-[6px] shrink-0 rounded-full"
                                style={{
                                  backgroundColor: col?.dotColor ?? "#8a8d9a",
                                }}
                              />
                              <span className="text-[10.5px] font-medium text-[#7c8090] uppercase">
                                {task.code}
                              </span>
                              <span className="truncate text-[12.5px] font-medium text-[#eceef4]">
                                {task.title}
                              </span>
                            </div>
                          </div>
                          <PriorityBadge priority={task.priority} />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}
        </div>

        {/* Abas abertas na topbar */}
        <div
          role="tablist"
          aria-label="Projetos abertos"
          className="hidden min-w-0 items-center gap-1.5 overflow-x-auto sm:flex"
        >
          {tabs.map((tab) => {
            const isActive = tab.id === activeTabId;
            return (
              <div key={tab.id} className="flex shrink-0 items-center">
                <button
                  type="button"
                  onClick={() => onSelectTab(tab.id)}
                  role="tab"
                  aria-label={tab.label}
                  data-project-id={tab.id}
                  title={tab.label}
                  aria-selected={isActive}
                  onKeyDown={(event) => {
                    if (
                      event.key === "ArrowRight" ||
                      event.key === "ArrowLeft"
                    ) {
                      event.preventDefault();
                      const index = tabs.findIndex(
                        (item) => item.id === tab.id,
                      );
                      const next =
                        tabs[
                          (index +
                            (event.key === "ArrowRight" ? 1 : -1) +
                            tabs.length) %
                            tabs.length
                        ];
                      onSelectTab(next.id);
                      event.currentTarget
                        .closest('[role="tablist"]')
                        ?.querySelector<HTMLElement>(
                          `[role="tab"][data-project-id="${CSS.escape(next.id)}"]`,
                        )
                        ?.focus();
                    }
                  }}
                  className={`group flex h-[30px] cursor-pointer items-center gap-2 rounded-l-[7px] border border-r-0 pl-2.5 pr-1.5 text-[12px] transition-colors select-none ${
                    isActive
                      ? "border-[#31333e] bg-[#21232b] font-medium text-[#f0f1f6]"
                      : "border-[#25262e] bg-[#17181c] text-[#9ea1ae] hover:bg-[#1d1e24] hover:text-[#d5d7e0]"
                  }`}
                >
                  {tab.icon === "code" ? (
                    <Code2 className="h-3.5 w-3.5 text-[#7d808d]" />
                  ) : (
                    <Tag className="h-3.5 w-3.5 fill-current text-[#cfd2dc]" />
                  )}
                  <span className="max-w-[130px] truncate">{tab.label}</span>
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onCloseTab(tab.id);
                  }}
                  aria-label={`Fechar aba ${tab.label}`}
                  title={`Fechar aba ${tab.label}`}
                  className={`flex h-[30px] w-6 items-center justify-center rounded-r-[7px] border border-l-0 text-[#6e717e] transition-colors hover:text-[#eceef4] ${isActive ? "border-[#31333e] bg-[#21232b]" : "border-[#25262e] bg-[#17181c]"}`}
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            );
          })}

          <button
            type="button"
            aria-label="Nova aba"
            title="Abrir projeto em nova aba"
            onClick={onNewTab}
            className="flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-[7px] border border-[#25262e] bg-[#17181c] text-[#8d909c] transition-colors hover:bg-[#1f2128] hover:text-[#eceef4]"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Bloco direito: notificações e compartilhamento */}
      <div className="ml-2 flex shrink-0 items-center gap-2">
        <button
          type="button"
          aria-label="Notificações"
          title={unreadCount ? unreadLabel : "Notificações"}
          onClick={onOpenNotifications}
          className="relative flex h-[30px] w-[30px] items-center justify-center rounded-[7px] border border-[#26272e] bg-[#191a1f] text-[#b4b7c3] transition-colors hover:bg-[#22242c] hover:text-white"
        >
          <Bell className="h-3.5 w-3.5" />
          {unreadCount > 0 && (
            <span
              aria-label={unreadLabel}
              className="absolute -top-1.5 -right-1.5 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-[#5566ff] px-0.5 text-[8px] font-semibold text-white"
            >
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={onShareProject}
          disabled={!activeTabId}
          title={
            activeTabId
              ? "Exportar projeto em JSON"
              : "Abra um projeto para exportar"
          }
          aria-label="Compartilhar"
          className="flex h-[30px] items-center gap-1.5 rounded-[7px] border border-[#26272e] bg-[#191a1f] px-2.5 text-[12px] font-medium text-[#d4d6df] transition-colors hover:bg-[#22242c] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
        >
          <UserPlus className="h-3.5 w-3.5 text-[#a4a7b4]" />
          <span className="hidden sm:inline">Compartilhar</span>
        </button>
      </div>
    </header>
  );
}
