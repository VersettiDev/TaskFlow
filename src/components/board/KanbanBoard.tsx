"use client";

import React from "react";
import { KanbanColumn } from "@/components/board/KanbanColumn";
import type { KanbanColumnConfig, TaskItem } from "@/types/taskflow";

interface KanbanBoardProps {
  columns: KanbanColumnConfig[];
  tasks: TaskItem[];
  onAddInlineTask?: () => void;
}

export function KanbanBoard({
  columns,
  tasks,
  onAddInlineTask,
}: KanbanBoardProps) {
  return (
    <div className="flex flex-1 items-start gap-3 overflow-x-auto px-4 pt-3.5 pb-5">
      {columns.map((column) => {
        const columnTasks = tasks.filter((task) => task.status === column.id);
        return (
          <KanbanColumn
            key={column.id}
            column={column}
            tasks={columnTasks}
            onAddInlineTask={onAddInlineTask}
          />
        );
      })}
    </div>
  );
}
