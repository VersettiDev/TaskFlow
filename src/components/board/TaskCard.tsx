"use client";

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  Building2,
  Check,
  ClipboardList,
  Copy,
  Flag,
  MoreHorizontal,
  Pencil,
  Trash2,
  User,
} from "lucide-react";
import { AvatarGroup } from "@/components/ui/AvatarGroup";
import { PriorityBadge } from "@/components/ui/PriorityBadge";
import { KANBAN_COLUMNS } from "@/data/mock-data";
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

const PRIORITY_MENU_OPTIONS: {
  id: TaskPriority;
  label: string;
  dotColor: string;
}[] = [
  { id: "alta", label: "Alta", dotColor: "#df6c72" },
  { id: "media", label: "Média", dotColor: "#d8994c" },
  { id: "baixa", label: "Baixa", dotColor: "#5ea5e6" },
];

interface TaskCardContentProps {
  task: TaskItem;
  headerAction?: React.ReactNode;
}

function TaskCardContent({ task, headerAction }: TaskCardContentProps) {
  const subtaskCount = task.subtasks ? task.subtasks.length : task.subtasksCount;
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

      <h3 className="mt-1 text-[13.5px] font-semibold leading-[1.38] text-[#eceef4]">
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
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [menuPosition, setMenuPosition] = useState<{
    top: number;
    left: number;
  }>({ top: 0, left: 0 });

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

  useEffect(() => {
    if (!isMenuOpen || !menuButtonRef.current) return;

    const updatePosition = () => {
      if (!menuButtonRef.current) return;
      const rect = menuButtonRef.current.getBoundingClientRect();
      const menuWidth = 220;
      const estimatedMenuHeight = 320;
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;

      const left = Math.min(
        Math.max(8, rect.right - menuWidth),
        viewportWidth - menuWidth - 8,
      );
      const fitsBelow = rect.bottom + 6 + estimatedMenuHeight <= viewportHeight;
      const top = fitsBelow
        ? rect.bottom + 6
        : Math.max(8, rect.top - estimatedMenuHeight - 6);

      setMenuPosition({ top, left });
    };

    updatePosition();

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        menuRef.current &&
        !menuRef.current.contains(target) &&
        menuButtonRef.current &&
        !menuButtonRef.current.contains(target)
      ) {
        onToggleMenu(null);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onToggleMenu(null);
      }
    };

    window.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", updatePosition);

    return () => {
      window.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", updatePosition);
    };
  }, [isMenuOpen, onToggleMenu]);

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
            <button
              ref={menuButtonRef}
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onMouseDown={(e) => e.stopPropagation()}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") e.stopPropagation();
              }}
              onClick={(e) => {
                e.stopPropagation();
                onToggleMenu(isMenuOpen ? null : task.id);
              }}
              aria-label={`Abrir ações da tarefa ${task.code}`}
              aria-expanded={isMenuOpen}
              className={`flex h-6 w-6 items-center justify-center rounded-[6px] transition-colors ${
                isMenuOpen
                  ? "bg-[#2a2c36] text-[#eceef4]"
                  : "text-[#6c6f7c] opacity-80 hover:bg-[#2a2c36] hover:text-[#eceef4] group-hover:opacity-100"
              }`}
            >
              <MoreHorizontal className="h-3.5 w-3.5" />
            </button>
          }
        />
      </article>

      {isMenuOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            aria-label={`Menu contextual de ${task.code}`}
            style={{ top: menuPosition.top, left: menuPosition.left }}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
            className="fixed z-50 w-[220px] rounded-[10px] border border-[#2c2e38] bg-[#181920] p-1.5 shadow-2xl"
          >
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onToggleMenu(null);
                onEdit(task);
              }}
              className="flex w-full items-center gap-2 rounded-[7px] px-2.5 py-1.5 text-[12.5px] text-[#d8dae3] transition-colors hover:bg-[#23252f] hover:text-white"
            >
              <Pencil className="h-3.5 w-3.5 text-[#8a8d9a]" />
              <span>Editar tarefa</span>
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onToggleMenu(null);
                onDuplicate(task.id);
              }}
              className="flex w-full items-center gap-2 rounded-[7px] px-2.5 py-1.5 text-[12.5px] text-[#d8dae3] transition-colors hover:bg-[#23252f] hover:text-white"
            >
              <Copy className="h-3.5 w-3.5 text-[#8a8d9a]" />
              <span>Duplicar tarefa</span>
            </button>

            <div className="my-1.5 border-t border-[#252731]" />

            <p className="px-2.5 py-1 text-[10.5px] font-medium tracking-wide text-[#6d707d] uppercase">
              Mover para status
            </p>
            <div className="space-y-0.5">
              {KANBAN_COLUMNS.map((col) => {
                const isCurrent = task.status === col.id;
                return (
                  <button
                    key={col.id}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onToggleMenu(null);
                      onChangeStatus(task.id, col.id);
                    }}
                    className={`flex w-full items-center justify-between rounded-[7px] px-2.5 py-1.5 text-[12px] transition-colors ${
                      isCurrent
                        ? "bg-[#202336] font-medium text-[#eceef4]"
                        : "text-[#9ea1ae] hover:bg-[#23252f] hover:text-[#eceef4]"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span
                        className="h-[6px] w-[6px] rounded-full"
                        style={{ backgroundColor: col.dotColor }}
                      />
                      <span>{col.title}</span>
                    </span>
                    {isCurrent && <Check className="h-3 w-3 text-[#6f7fff]" />}
                  </button>
                );
              })}
            </div>

            <div className="my-1.5 border-t border-[#252731]" />

            <p className="px-2.5 py-1 text-[10.5px] font-medium tracking-wide text-[#6d707d] uppercase">
              Prioridade
            </p>
            <div className="grid grid-cols-3 gap-1 px-1 pb-1">
              {PRIORITY_MENU_OPTIONS.map((opt) => {
                const isCurrent = task.priority === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onToggleMenu(null);
                      onChangePriority(task.id, opt.id);
                    }}
                    className={`flex items-center justify-center gap-1 rounded-[6px] border py-1 text-[11px] font-medium transition-colors ${
                      isCurrent
                        ? "border-[#5566ff]/60 bg-[#202336] text-[#eceef4]"
                        : "border-[#262832] bg-[#131419] text-[#9093a0] hover:border-[#363946] hover:text-[#eceef4]"
                    }`}
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: opt.dotColor }}
                    />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="my-1 border-t border-[#252731]" />

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onToggleMenu(null);
                onRequestDelete(task);
              }}
              className="flex w-full items-center gap-2 rounded-[7px] px-2.5 py-1.5 text-[12.5px] text-[#df6c72] transition-colors hover:bg-[#361e22]/70 hover:text-[#f28b90]"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Excluir tarefa</span>
            </button>
          </div>,
          document.body,
        )}
    </>
  );
}
