"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { CornerDownLeft, Plus, Search, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { PriorityBadge } from "@/components/ui/PriorityBadge";
import { KANBAN_COLUMNS } from "@/data/mock-data";
import { matchesTaskSearch } from "@/lib/task-filters";
import type { TaskItem } from "@/types/taskflow";

interface GlobalSearchModalProps {
  isOpen: boolean;
  tasks: TaskItem[];
  initialQuery?: string;
  onClose: () => void;
  onSelectTask: (task: TaskItem) => void;
  onCreateTask: () => void;
}

function GlobalSearchDialogContent({
  tasks,
  initialQuery = "",
  onClose,
  onSelectTask,
  onCreateTask,
}: Omit<GlobalSearchModalProps, "isOpen">) {
  const [query, setQuery] = useState(initialQuery);
  const [activeIndex, setActiveIndex] = useState(0);
  const dialogRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(
    () => tasks.filter((task) => matchesTaskSearch(task, query)).slice(0, 8),
    [tasks, query],
  );

  const clampedIndex =
    results.length === 0 ? -1 : Math.min(activeIndex, results.length - 1);

  useEffect(() => {
    const previousFocus = document.activeElement;
    inputRef.current?.focus();
    return () => {
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) {
        previousFocus.focus();
      }
    };
  }, []);

  useEffect(() => {
    dialogRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" });
  }, [clampedIndex]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      onClose();
      return;
    }

    if (event.key === "Tab") {
      const focusable = dialogRef.current?.querySelectorAll<HTMLElement>("input, button");
      const first = focusable?.[0];
      const last = focusable?.[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
      return;
    }

    if (results.length === 0) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((clampedIndex + 1) % results.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((clampedIndex - 1 + results.length) % results.length);
    } else if (event.key === "Enter" && event.target === inputRef.current && clampedIndex >= 0) {
      event.preventDefault();
      onSelectTask(results[clampedIndex]);
    }
  };

  return (
    <motion.div
      ref={dialogRef}
      onKeyDown={handleKeyDown}
      initial={{ opacity: 0, scale: 0.97, y: -8 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97, y: -8 }}
      transition={{ duration: 0.16, ease: "easeOut" }}
      className="relative z-10 flex w-full max-w-[580px] flex-col overflow-hidden rounded-[12px] border border-[#2c2e38] bg-[#17181d] shadow-2xl"
    >
      {/* Campo de busca */}
      <div className="flex items-center gap-2.5 border-b border-[#23252d] px-4 py-3">
        <Search className="h-4 w-4 shrink-0 text-[#757885]" />
        <input
          type="text"
          ref={inputRef}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActiveIndex(0);
          }}
          placeholder="Buscar tarefas por título, código, descrição ou organização..."
          aria-label="Pesquisa global de tarefas"
          className="flex-1 bg-transparent text-[13.5px] text-[#eceef4] placeholder:text-[#666976] focus:outline-none"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setActiveIndex(0);
            }}
            aria-label="Limpar busca"
            className="rounded p-1 text-[#757885] hover:bg-[#23252d] hover:text-[#eceef4]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
        <kbd className="rounded border border-[#2c2e38] bg-[#121316] px-1.5 py-0.5 text-[10.5px] font-medium text-[#757885]">
          ESC
        </kbd>
      </div>

      {/* Lista de resultados */}
      <div className="max-h-[360px] overflow-y-auto p-2">
        <div className="mb-1 flex items-center justify-between px-2 py-1">
          <span className="text-[11px] font-medium tracking-wide text-[#6d707d] uppercase">
            {query.trim()
              ? `Resultados (${results.length})`
              : "Tarefas recentes"}
          </span>
          <button
            type="button"
            onClick={() => {
              onClose();
              onCreateTask();
            }}
            className="inline-flex items-center gap-1 rounded-[6px] px-2 py-0.5 text-[11.5px] font-medium text-[#7888ff] transition-colors hover:bg-[#202336]"
          >
            <Plus className="h-3 w-3" />
            <span>Nova tarefa</span>
          </button>
        </div>

        {results.length === 0 ? (
          <div className="px-4 py-8 text-center text-[12.5px] text-[#757885]">
            Nenhuma tarefa encontrada para &ldquo;{query.trim()}&rdquo;.
          </div>
        ) : (
          <ul className="space-y-1" role="listbox" aria-label="Resultados da pesquisa global">
            {results.map((task, idx) => {
              const col = KANBAN_COLUMNS.find((item) => item.id === task.status);
              const isHighlighted = idx === clampedIndex;

              return (
                <li key={task.id}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={isHighlighted}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => onSelectTask(task)}
                    className={`flex w-full items-start justify-between gap-3 rounded-[8px] px-3 py-2.5 text-left transition-colors ${
                      isHighlighted
                        ? "bg-[#222430] text-white"
                        : "text-[#cfd2dc] hover:bg-[#1d1f28]"
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span
                          className="h-[6px] w-[6px] shrink-0 rounded-full"
                          style={{
                            backgroundColor: col?.dotColor ?? "#8a8d9a",
                          }}
                        />
                        <span className="text-[11px] font-medium text-[#7c8090] uppercase">
                          {task.code}
                        </span>
                        <span className="truncate text-[13px] font-medium text-[#eceef4]">
                          {task.title}
                        </span>
                      </div>
                      {task.description && (
                        <p className="mt-0.5 truncate pl-3.5 text-[11.5px] text-[#7d808d]">
                          {task.description}
                        </p>
                      )}
                    </div>

                    <div className="flex shrink-0 items-center gap-2 pt-0.5">
                      <PriorityBadge priority={task.priority} />
                      <span className="hidden text-[11px] text-[#7c8090] sm:inline">
                        {col?.title}
                      </span>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Rodapé com atalhos */}
      <div className="flex items-center justify-between border-t border-[#23252d] bg-[#14151a] px-4 py-2 text-[11px] text-[#6e717e]">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <CornerDownLeft className="h-3 w-3" />
            <span>Abrir edição</span>
          </span>
          <span>↑↓ Navegar</span>
        </div>
        <span>Ctrl/Cmd + K</span>
      </div>
    </motion.div>
  );
}

export function GlobalSearchModal({
  isOpen,
  tasks,
  initialQuery = "",
  onClose,
  onSelectTask,
  onCreateTask,
}: GlobalSearchModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]"
          role="dialog"
          aria-modal="true"
          aria-label="Pesquisa global de tarefas"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/65 backdrop-blur-[2px]"
          />

          <GlobalSearchDialogContent
            key={initialQuery}
            tasks={tasks}
            initialQuery={initialQuery}
            onClose={onClose}
            onSelectTask={onSelectTask}
            onCreateTask={onCreateTask}
          />
        </div>
      )}
    </AnimatePresence>
  );
}
