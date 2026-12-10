"use client";

import React from "react";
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
import { TaskFlowLogo } from "@/components/ui/TaskFlowLogo";
import type { TopbarTab } from "@/types/taskflow";

interface TopbarProps {
  tabs: TopbarTab[];
  activeTabId: string;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onSelectTab: (tabId: string) => void;
  onCloseTab: (tabId: string) => void;
  onToggleMobileSidebar: () => void;
}

export function Topbar({
  tabs,
  activeTabId,
  searchQuery,
  onSearchChange,
  onSelectTab,
  onCloseTab,
  onToggleMobileSidebar,
}: TopbarProps) {
  return (
    <header className="flex h-[48px] shrink-0 items-center justify-between border-b border-[#22232a] bg-[#121316] px-3">
      {/* Bloco esquerdo: marca TaskFlow + busca alinhada à sidebar */}
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={onToggleMobileSidebar}
          className="flex h-8 w-8 items-center justify-center rounded-md text-[#9ca0ad] hover:bg-[#1d1e24] hover:text-white md:hidden"
          aria-label="Abrir menu lateral"
        >
          <Menu className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-3 md:w-[204px] md:pr-2">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md">
            <TaskFlowLogo className="h-[22px] w-[22px]" />
          </div>

          <label className="relative flex h-[30px] flex-1 items-center rounded-[7px] border border-[#26272e] bg-[#1a1b20] px-2.5 transition-colors focus-within:border-[#3c3f4d]">
            <Search className="mr-2 h-3.5 w-3.5 shrink-0 text-[#6e717e]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Buscar"
              aria-label="Buscar tarefas"
              className="w-full bg-transparent text-[12px] text-[#eceef4] placeholder:text-[#6e717e] focus:outline-none"
            />
          </label>
        </div>

        {/* Abas abertas na topbar */}
        <div className="hidden items-center gap-1.5 sm:flex">
          {tabs.map((tab) => {
            const isActive = tab.id === activeTabId;
            return (
              <div
                key={tab.id}
                onClick={() => onSelectTab(tab.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelectTab(tab.id);
                  }
                }}
                className={`group flex h-[30px] cursor-pointer items-center gap-2 rounded-[7px] border px-2.5 text-[12px] transition-colors select-none ${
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
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onCloseTab(tab.id);
                  }}
                  aria-label={`Fechar aba ${tab.label}`}
                  className="ml-1 flex h-4 w-4 items-center justify-center rounded text-[#6e717e] transition-colors hover:bg-[#2c2e38] hover:text-[#eceef4]"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            );
          })}

          <button
            type="button"
            aria-label="Nova aba"
            className="flex h-[30px] w-[30px] items-center justify-center rounded-[7px] border border-[#25262e] bg-[#17181c] text-[#8d909c] transition-colors hover:bg-[#1f2128] hover:text-[#eceef4]"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Bloco direito: notificações e compartilhamento */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label="Notificações"
          className="flex h-[30px] w-[30px] items-center justify-center rounded-[7px] border border-[#26272e] bg-[#191a1f] text-[#b4b7c3] transition-colors hover:bg-[#22242c] hover:text-white"
        >
          <Bell className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          className="flex h-[30px] items-center gap-1.5 rounded-[7px] border border-[#26272e] bg-[#191a1f] px-2.5 text-[12px] font-medium text-[#d4d6df] transition-colors hover:bg-[#22242c] hover:text-white"
        >
          <UserPlus className="h-3.5 w-3.5 text-[#a4a7b4]" />
          <span>Compartilhar</span>
        </button>
      </div>
    </header>
  );
}
