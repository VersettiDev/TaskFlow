"use client";

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, Copy, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { KANBAN_COLUMNS } from "@/data/mock-data";
import type { TaskItem, TaskPriority, TaskStatus } from "@/types/taskflow";

interface TaskActionsMenuProps {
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

export function TaskActionsMenu({
  task,
  isMenuOpen,
  onToggleMenu,
  onEdit,
  onDuplicate,
  onRequestDelete,
  onChangeStatus,
  onChangePriority,
}: TaskActionsMenuProps) {
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [menuPosition, setMenuPosition] = useState<{
    top: number;
    left: number;
  }>({ top: 0, left: 0 });
  const closeForAction = () => {
    menuButtonRef.current?.focus();
    onToggleMenu(null);
  };

  useEffect(() => {
    if (!isMenuOpen || !menuButtonRef.current) return;

    const updatePosition = () => {
      if (!menuButtonRef.current) return;
      const rect = menuButtonRef.current.getBoundingClientRect();
      const menuWidth = 220;
      const menuHeight = menuRef.current?.getBoundingClientRect().height ?? 320;
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;

      const left = Math.min(
        Math.max(8, rect.right - menuWidth),
        viewportWidth - menuWidth - 8,
      );
      const fitsBelow = rect.bottom + 6 + menuHeight <= viewportHeight;
      const top = fitsBelow
        ? rect.bottom + 6
        : Math.max(8, rect.top - menuHeight - 6);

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
        menuButtonRef.current?.focus();
        onToggleMenu(null);
      }
    };

    window.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);

    return () => {
      window.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [isMenuOpen, onToggleMenu]);

  return (
    <>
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
        aria-haspopup="menu"
        className={`flex h-6 w-6 items-center justify-center rounded-[6px] transition-colors ${
          isMenuOpen
            ? "bg-[#2a2c36] text-[#eceef4]"
            : "text-[#6c6f7c] opacity-80 hover:bg-[#2a2c36] hover:text-[#eceef4] group-hover:opacity-100"
        }`}
      >
        <MoreHorizontal className="h-3.5 w-3.5" />
      </button>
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
            className="fixed z-50 max-h-[calc(100dvh-16px)] w-[220px] overflow-y-auto rounded-[10px] border border-[#2c2e38] bg-[#181920] p-1.5 shadow-2xl"
          >
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                closeForAction();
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
                closeForAction();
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
                      closeForAction();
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
                      closeForAction();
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
                closeForAction();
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
