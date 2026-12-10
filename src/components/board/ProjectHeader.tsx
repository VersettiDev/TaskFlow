"use client";

import React from "react";
import { ChevronDown, Plus } from "lucide-react";
import { EntityActions } from "@/components/workspace/WorkspaceMenus";

interface ProjectHeaderProps {
  projectName: string;
  onAddTaskClick?: () => void;
  teamName: string;
  ownerName?: string;
  description: string;
  taskCount: number;
  onEdit: () => void;
  onDelete: () => void;
  onManageMembers: () => void;
}

export function ProjectHeader({
  projectName,
  onAddTaskClick,
  teamName,
  ownerName,
  description,
  taskCount,
  onEdit,
  onDelete,
  onManageMembers,
}: ProjectHeaderProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 px-4 pt-4 pb-2.5">
      <div className="min-w-0 flex-1">
        <div className="group flex items-center gap-1.5">
          <button
            type="button"
            onClick={onEdit}
            aria-label={`Editar projeto ${projectName}`}
            title={projectName}
            className="group flex min-w-0 items-center gap-2 text-left transition-opacity hover:opacity-90"
          >
            <h1 className="truncate text-[18px] font-semibold tracking-[-0.015em] text-[#f2f3f7] sm:text-[19px]">
              {projectName}
            </h1>
            <ChevronDown className="h-4 w-4 shrink-0 text-[#7c7f8c] transition-colors group-hover:text-[#c7cad6]" />
          </button>
          <EntityActions
            kind="projeto"
            name={projectName}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        </div>
        <button
          type="button"
          onClick={onManageMembers}
          className="mt-1 block max-w-full truncate text-left text-[11px] text-[#757885] hover:text-[#b8bbc7]"
          aria-label="Gerenciar membros do workspace"
          title="Gerenciar membros do workspace"
        >
          {teamName} · {taskCount} {taskCount === 1 ? "tarefa" : "tarefas"}
          {ownerName ? ` · ${ownerName}` : ""}
        </button>
        {description && (
          <p
            title={description}
            className="mt-1 max-w-full truncate text-[11.5px] text-[#8e919e]"
          >
            {description}
          </p>
        )}
      </div>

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
