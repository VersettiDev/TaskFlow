"use client";

import React from "react";
import { ChevronDown, Plus } from "lucide-react";

interface ProjectHeaderProps {
  projectName: string;
  onAddTaskClick?: () => void;
}

export function ProjectHeader({
  projectName,
  onAddTaskClick,
}: ProjectHeaderProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 px-4 pt-4 pb-2.5">
      <button
        type="button"
        className="group flex items-center gap-2 text-left transition-opacity hover:opacity-90"
      >
        <h1 className="text-[18px] font-semibold tracking-[-0.015em] text-[#f2f3f7] sm:text-[19px]">
          {projectName}
        </h1>
        <ChevronDown className="h-4 w-4 text-[#7c7f8c] transition-colors group-hover:text-[#c7cad6]" />
      </button>

      <button
        type="button"
        onClick={onAddTaskClick}
        className="flex h-[34px] items-center gap-1.5 rounded-[8px] bg-[#5465ff] px-3.5 text-[12.5px] font-medium text-white shadow-sm shadow-[#5465ff]/25 transition-colors hover:bg-[#6474ff] active:bg-[#4959eb]"
      >
        <Plus className="h-3.5 w-3.5 stroke-[2.25]" />
        <span>Adicionar tarefa</span>
      </button>
    </div>
  );
}
