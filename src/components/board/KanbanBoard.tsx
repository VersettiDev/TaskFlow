"use client";

import React, { useState } from "react";
import { KanbanColumn } from "@/components/board/KanbanColumn";
import type {
  KanbanColumnConfig,
  TaskItem,
  TaskPriority,
  TaskStatus,
} from "@/types/taskflow";

interface KanbanBoardProps {
  columns: KanbanColumnConfig[];
  tasks: TaskItem[];
  onAddTaskInColumn: (status: TaskStatus) => void;
  onEditTask: (task: TaskItem) => void;
  onDuplicateTask: (taskId: string) => void;
  onRequestDeleteTask: (task: TaskItem) => void;
  onChangeStatus: (taskId: string, status: TaskStatus) => void;
  onChangePriority: (taskId: string, priority: TaskPriority) => void;
}

export function KanbanBoard({
  columns,
  tasks,
  onAddTaskInColumn,
  onEditTask,
  onDuplicateTask,
  onRequestDeleteTask,
  onChangeStatus,
  onChangePriority,
}: KanbanBoardProps) {
  const [openMenuTaskId, setOpenMenuTaskId] = useState<string | null>(null);

  return (
    <div className="flex flex-1 items-start gap-3 overflow-x-auto px-4 pt-3.5 pb-5">
      {columns.map((column) => {
        const columnTasks = tasks.filter((task) => task.status === column.id);
        return (
          <KanbanColumn
            key={column.id}
            column={column}
            tasks={columnTasks}
            openMenuTaskId={openMenuTaskId}
            onToggleMenu={setOpenMenuTaskId}
            onAddTaskInColumn={onAddTaskInColumn}
            onEditTask={onEditTask}
            onDuplicateTask={onDuplicateTask}
            onRequestDeleteTask={onRequestDeleteTask}
            onChangeStatus={onChangeStatus}
            onChangePriority={onChangePriority}
          />
        );
      })}
    </div>
  );
}
