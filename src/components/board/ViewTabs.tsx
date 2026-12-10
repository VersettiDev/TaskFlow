"use client";

import React from "react";
import {
  Calendar,
  Columns3,
  FileText,
  List,
  MessageSquare,
  Paperclip,
  Plus,
  Sparkles,
  Workflow,
} from "lucide-react";
import { motion } from "motion/react";
import type { BoardViewTabId } from "@/types/taskflow";

interface ViewTabsProps {
  activeTab: BoardViewTabId;
  totalTasksCount: number;
  onSelectTab: (tab: BoardViewTabId) => void;
}

const VIEW_TABS: {
  id: BoardViewTabId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  showCount?: boolean;
}[] = [
  { id: "overview", label: "Visão geral", icon: FileText },
  { id: "list", label: "Lista", icon: List, showCount: true },
  { id: "board", label: "Quadro", icon: Columns3 },
  { id: "workload", label: "Carga de trabalho", icon: Sparkles },
  { id: "calendar", label: "Calendário", icon: Calendar },
  { id: "workflow", label: "Fluxo", icon: Workflow },
  { id: "messages", label: "Mensagens", icon: MessageSquare },
  { id: "files", label: "Arquivos", icon: Paperclip },
];

export function ViewTabs({
  activeTab,
  totalTasksCount,
  onSelectTab,
}: ViewTabsProps) {
  return (
    <div className="flex items-center gap-0.5 overflow-x-auto border-b border-[#22232a] px-4">
      {VIEW_TABS.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;

        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onSelectTab(tab.id)}
            className={`relative flex h-[36px] shrink-0 items-center gap-1.5 px-2 text-[12px] transition-colors ${
              isActive
                ? "font-medium text-[#6f7fff]"
                : "text-[#9295a2] hover:text-[#e2e4ec]"
            }`}
          >
            <Icon
              className={`h-3.5 w-3.5 ${
                isActive ? "text-[#6f7fff]" : "text-[#7a7d8a]"
              }`}
            />
            <span>{tab.label}</span>
            {tab.showCount && (
              <span className="ml-0.5 rounded-[4px] bg-[#23252c] px-1.5 py-[1px] text-[10.5px] font-medium leading-4 text-[#a7aab7]">
                {totalTasksCount}
              </span>
            )}
            {isActive && (
              <motion.span
                layoutId="activeBoardViewUnderline"
                transition={{ type: "spring", stiffness: 500, damping: 38 }}
                className="absolute right-1.5 bottom-0 left-1.5 h-[2px] rounded-full bg-[#5b6cff]"
              />
            )}
          </button>
        );
      })}

      <button
        type="button"
        aria-label="Adicionar visualização"
        className="ml-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[#858895] transition-colors hover:bg-[#1d1e25] hover:text-[#eceef4]"
      >
        <Plus className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
