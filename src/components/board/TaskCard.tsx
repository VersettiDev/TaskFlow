"use client";

import React from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  Building2,
  ClipboardList,
  Flag,
  MoreHorizontal,
  User,
} from "lucide-react";
import { TaskActionsMenu } from "@/components/board/TaskActionsMenu";
import { AvatarGroup } from "@/components/ui/AvatarGroup";
import { PriorityBadge } from "@/components/ui/PriorityBadge";
import type { TaskItem, TaskPriority, TaskStatus } from "@/types/taskflow";

interface TaskCardProps {
  task: TaskItem;
  isMenuOpen: boolean;
  onToggleMenu: (taskId: string | null) => void;
  onEdit: (task: TaskItem) => void;
  onDuplicate: (taskId: string) => void;
  onRequestDelete: (task: TaskItem) => void;
  onChangeStatus: (taskId: string, status: TaskStatus) => void;
  onChangePriority: (taskId: string, priority: TaskPriority) => void;
}

interface TaskCardContentProps {
  task: TaskItem;
  headerAction?: React.ReactNode;
}

function TaskCardContent({ task, headerAction }: TaskCardContentProps) {
  const subtaskCount = task.subtasks
    ? task.subtasks.length
    : task.subtasksCount;
  const subtaskLabel =
    subtaskCount === 1 ? "1 subtarefa" : `${subtaskCount} subtarefas`;

  return (
    <>
      <div className="flex items-center justify-between gap-2">
        <span className="block text-[11px] font-medium tracking-wide text-[#757885] uppercase">
          {task.code}
        </span>
        {headerAction}
      </div>

      <h3 className="mt-1 break-words text-[13.5px] font-semibold leading-[1.38] text-[#eceef4]">
        {task.title}
      </h3>

      <div className="mt-3 flex items-center gap-2">
        <User className="h-3.5 w-3.5 shrink-0 text-[#737683]" />
        <AvatarGroup
          assignees={task.assignees}
          extraCount={task.extraAssigneesCount}
        />
      </div>

      <div className="mt-2.5 flex items-center gap-2">
        <Building2 className="h-3.5 w-3.5 shrink-0 text-[#737683]" />
        <span className="truncate text-[12px] text-[#9093a0]">
          {task.organization}
        </span>
      </div>

      <div className="mt-2 flex items-center gap-2">
        <Flag className="h-3.5 w-3.5 shrink-0 text-[#737683]" />
        <span className="text-[12px] text-[#9093a0]">{task.dueDate}</span>
        <PriorityBadge priority={task.priority} />
      </div>

      <div className="mt-2.5 flex items-center gap-2">
        <ClipboardList className="h-3.5 w-3.5 shrink-0 text-[#737683]" />
        <span className="text-[12px] text-[#9093a0]">{subtaskLabel}</span>
      </div>
    </>
  );
}

/**
 * Representação visual flutuante exibida durante o arraste no DragOverlay.
 */
export function TaskCardOverlay({ task }: { task: TaskItem }) {
  return (
    <article className="w-[268px] rotate-[1.2deg] scale-[1.02] cursor-grabbing rounded-[9px] border border-[#5566ff]/60 bg-[#21232b] p-3.5 shadow-2xl ring-1 ring-[#5566ff]/30 xl:w-[292px]">
      <TaskCardContent
        task={task}
        headerAction={
          <span className="flex h-6 w-6 items-center justify-center rounded-[6px] text-[#8a8d9a]">
            <MoreHorizontal className="h-3.5 w-3.5" />
          </span>
        }
      />
    </article>
  );
}

export function TaskCard({
  task,
  isMenuOpen,
  onToggleMenu,
  onEdit,
  onDuplicate,
  onRequestDelete,
  onChangeStatus,
  onChangePriority,
}: TaskCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.id,
    data: {
      type: "Task",
      task,
    },
  });

  const sortableStyle: React.CSSProperties = {
    transform: CSS.Translate.toString(transform),
    transition,
  };

  return (
    <>
      <article
        ref={setNodeRef}
        style={sortableStyle}
        {...attributes}
        {...listeners}
        onClick={() => {
          if (!isDragging) {
            onEdit(task);
          }
        }}
        className={`group relative cursor-grab rounded-[9px] border p-3.5 transition-colors active:cursor-grabbing ${
          isDragging
            ? "border-dashed border-[#5566ff]/60 bg-[#191b24]/60 opacity-40"
            : "border-[#282932] bg-[#1d1e24] hover:border-[#343642] hover:bg-[#212229]"
        }`}
      >
        <TaskCardContent
          task={task}
          headerAction={
            <TaskActionsMenu
              task={task}
              isMenuOpen={isMenuOpen}
              onToggleMenu={onToggleMenu}
              onEdit={onEdit}
              onDuplicate={onDuplicate}
              onRequestDelete={onRequestDelete}
              onChangeStatus={onChangeStatus}
              onChangePriority={onChangePriority}
            />
          }
        />
      </article>
    </>
  );
}
