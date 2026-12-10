"use client";

import React from "react";
import { Plus } from "lucide-react";
import { TaskCard } from "@/components/board/TaskCard";
import type {
  KanbanColumnConfig,
  TaskItem,
  TaskPriority,
  TaskStatus,
} from "@/types/taskflow";

interface KanbanColumnProps {
  column: KanbanColumnConfig;
  tasks: TaskItem[];
  openMenuTaskId: string | null;
  onToggleMenu: (taskId: string | null) => void;
  onAddTaskInColumn: (status: TaskStatus) => void;
  onEditTask: (task: TaskItem) => void;
  onDuplicateTask: (taskId: string) => void;
  onRequestDeleteTask: (task: TaskItem) => void;
  onChangeStatus: (taskId: string, status: TaskStatus) => void;
  onChangePriority: (taskId: string, priority: TaskPriority) => void;
}

export function KanbanColumn({
  column,
  tasks,
  openMenuTaskId,
  onToggleMenu,
  onAddTaskInColumn,
  onEditTask,
  onDuplicateTask,
  onRequestDeleteTask,
  onChangeStatus,
  onChangePriority,
}: KanbanColumnProps) {
  return (
    <section
      aria-label={`Coluna ${column.title}`}
      className="flex h-fit max-h-full w-[268px] shrink-0 flex-col rounded-[11px] border border-[#212229] bg-[#17181d] p-2.5 xl:w-[292px]"
    >
      {/* Cabeçalho da coluna */}
      <header className="flex items-center justify-between px-1 pt-0.5 pb-2.5">
        <div className="flex items-center gap-2">
          <span
            className="h-[6px] w-[6px] rounded-full"
            style={{ backgroundColor: column.dotColor }}
          />
          <h2 className="text-[13px] font-medium text-[#e4e6ee]">
            {column.title}
          </h2>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onAddTaskInColumn(column.id)}
            title={`Adicionar tarefa em ${column.title}`}
            aria-label={`Adicionar tarefa em ${column.title}`}
            className="flex h-[20px] w-[20px] items-center justify-center rounded-[5px] text-[#787b88] transition-colors hover:bg-[#23252e] hover:text-[#eceef4]"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>

          <span
            className={`flex h-[20px] min-w-[20px] items-center justify-center rounded-[5px] px-1.5 text-[11px] font-semibold leading-none ${column.badgeClassName}`}
          >
            {tasks.length}
          </span>
        </div>
      </header>

      {/* Lista de cards */}
      <div className="flex flex-col gap-2.5 overflow-y-auto pr-0.5">
        {tasks.length === 0 ? (
          <div className="rounded-[8px] border border-dashed border-[#262832] px-3 py-5 text-center text-[11.5px] text-[#6d707d]">
            Nenhuma tarefa nesta coluna
          </div>
        ) : (
          tasks.map((task, idx) => (
            <TaskCard
              key={task.id}
              task={task}
              index={idx}
              isMenuOpen={openMenuTaskId === task.id}
              onToggleMenu={onToggleMenu}
              onEdit={onEditTask}
              onDuplicate={onDuplicateTask}
              onRequestDelete={onRequestDeleteTask}
              onChangeStatus={onChangeStatus}
              onChangePriority={onChangePriority}
            />
          ))
        )}
      </div>

      {/* Botão inline na coluna "A fazer", fiel à referência visual */}
      {column.showInlineAddButton && (
        <button
          type="button"
          onClick={() => onAddTaskInColumn(column.id)}
          className="mt-2.5 flex h-[36px] w-full shrink-0 items-center justify-center gap-1.5 rounded-[8px] border border-[#282a33] bg-[#191a20] text-[12px] font-medium text-[#8b8e9b] transition-colors hover:border-[#363844] hover:bg-[#1f2128] hover:text-[#d8dae3]"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Adicionar nova tarefa</span>
        </button>
      )}
    </section>
  );
}
