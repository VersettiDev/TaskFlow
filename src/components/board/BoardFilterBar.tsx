"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Calendar,
  Check,
  ChevronDown,
  CircleDot,
  Flag,
  SlidersHorizontal,
  User,
  X,
} from "lucide-react";
import { KANBAN_COLUMNS } from "@/data/mock-data";
import { formatDisplayDate } from "@/lib/date-utils";
import { countActiveFilterGroups, getTodayISO } from "@/lib/task-filters";
import type {
  DeadlineFilterPreset,
  TaskFilters,
  TaskPriority,
  TaskStatus,
  Assignee,
} from "@/types/taskflow";

interface BoardFilterBarProps {
  members: Assignee[];
  filters: TaskFilters;
  searchQuery: string;
  visibleCount: number;
  totalCount: number;
  onChangeFilters: (next: TaskFilters) => void;
  onClearSearch: () => void;
  onClearAll: () => void;
}

type FilterPopoverId = "status" | "priority" | "assignee" | "deadline" | null;

const PRIORITY_FILTER_ITEMS: {
  id: TaskPriority;
  label: string;
  dotColor: string;
}[] = [
  { id: "alta", label: "Alta", dotColor: "#df6c72" },
  { id: "media", label: "Média", dotColor: "#d8994c" },
  { id: "baixa", label: "Baixa", dotColor: "#5ea5e6" },
];

const DEADLINE_OPTIONS: { id: DeadlineFilterPreset; label: string }[] = [
  { id: "all", label: "Todos os prazos" },
  { id: "overdue", label: "Atrasadas" },
  { id: "today", label: "Vence hoje" },
  { id: "next7", label: "Próximos 7 dias" },
  { id: "this_month", label: "Este mês" },
  { id: "custom", label: "Data específica" },
];

export function BoardFilterBar({
  members,
  filters,
  searchQuery,
  visibleCount,
  totalCount,
  onChangeFilters,
  onClearSearch,
  onClearAll,
}: BoardFilterBarProps) {
  const [openPopover, setOpenPopover] = useState<FilterPopoverId>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const activeGroupsCount = countActiveFilterGroups(filters);
  const hasSearch = searchQuery.trim().length > 0;
  const hasAnyActive = activeGroupsCount > 0 || hasSearch;

  useEffect(() => {
    if (!openPopover) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpenPopover(null);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenPopover(null);
      }
    };

    window.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [openPopover]);

  const toggleStatus = (status: TaskStatus) => {
    const exists = filters.statuses.includes(status);
    onChangeFilters({
      ...filters,
      statuses: exists
        ? filters.statuses.filter((item) => item !== status)
        : [...filters.statuses, status],
    });
  };

  const togglePriority = (priority: TaskPriority) => {
    const exists = filters.priorities.includes(priority);
    onChangeFilters({
      ...filters,
      priorities: exists
        ? filters.priorities.filter((item) => item !== priority)
        : [...filters.priorities, priority],
    });
  };

  const toggleAssignee = (assigneeId: string) => {
    const exists = filters.assigneeIds.includes(assigneeId);
    onChangeFilters({
      ...filters,
      assigneeIds: exists
        ? filters.assigneeIds.filter((item) => item !== assigneeId)
        : [...filters.assigneeIds, assigneeId],
    });
  };

  const deadlineActive =
    filters.deadlinePreset !== "all" &&
    (filters.deadlinePreset !== "custom" || Boolean(filters.customDateISO));

  const getDeadlineChipLabel = () => {
    if (filters.deadlinePreset === "custom" && filters.customDateISO) {
      return `Prazo: ${formatDisplayDate(filters.customDateISO)}`;
    }
    const found = DEADLINE_OPTIONS.find(
      (opt) => opt.id === filters.deadlinePreset,
    );
    return `Prazo: ${found?.label ?? ""}`;
  };

  return (
    <div ref={containerRef} className="flex flex-col gap-2 px-4 pt-2.5 pb-0.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        {/* Botões combináveis de filtro */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 hidden items-center gap-1.5 text-[11.5px] font-medium text-[#757885] sm:inline-flex">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Filtros</span>
          </span>

          {/* Filtro de Status */}
          <div className="relative">
            <button
              type="button"
              onClick={() =>
                setOpenPopover((prev) => (prev === "status" ? null : "status"))
              }
              aria-expanded={openPopover === "status"}
              className={`flex h-[28px] items-center gap-1.5 rounded-[7px] border px-2.5 text-[11.5px] transition-colors ${
                filters.statuses.length > 0
                  ? "border-[#5566ff]/60 bg-[#202336] font-medium text-[#eceef4]"
                  : "border-[#25262e] bg-[#17181d] text-[#989ba8] hover:border-[#343642] hover:text-[#e4e6ee]"
              }`}
            >
              <CircleDot className="h-3 w-3 text-[#8a8d9a]" />
              <span>Status</span>
              {filters.statuses.length > 0 && (
                <span className="rounded bg-[#5566ff]/25 px-1 text-[10px] font-semibold text-[#8e9bff]">
                  {filters.statuses.length}
                </span>
              )}
              <ChevronDown className="h-3 w-3 text-[#6e717e]" />
            </button>

            {openPopover === "status" && (
              <div className="absolute top-[33px] left-0 z-40 w-[205px] rounded-[9px] border border-[#2c2e38] bg-[#181920] p-1.5 shadow-2xl">
                {KANBAN_COLUMNS.map((col) => {
                  const checked = filters.statuses.includes(col.id);
                  return (
                    <button
                      key={col.id}
                      type="button"
                      onClick={() => toggleStatus(col.id)}
                      className={`flex w-full items-center justify-between rounded-[6px] px-2.5 py-1.5 text-[12px] transition-colors ${
                        checked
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
                      {checked && <Check className="h-3 w-3 text-[#6f7fff]" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Filtro de Prioridade */}
          <div className="relative">
            <button
              type="button"
              onClick={() =>
                setOpenPopover((prev) =>
                  prev === "priority" ? null : "priority",
                )
              }
              aria-expanded={openPopover === "priority"}
              className={`flex h-[28px] items-center gap-1.5 rounded-[7px] border px-2.5 text-[11.5px] transition-colors ${
                filters.priorities.length > 0
                  ? "border-[#5566ff]/60 bg-[#202336] font-medium text-[#eceef4]"
                  : "border-[#25262e] bg-[#17181d] text-[#989ba8] hover:border-[#343642] hover:text-[#e4e6ee]"
              }`}
            >
              <Flag className="h-3 w-3 text-[#8a8d9a]" />
              <span>Prioridade</span>
              {filters.priorities.length > 0 && (
                <span className="rounded bg-[#5566ff]/25 px-1 text-[10px] font-semibold text-[#8e9bff]">
                  {filters.priorities.length}
                </span>
              )}
              <ChevronDown className="h-3 w-3 text-[#6e717e]" />
            </button>

            {openPopover === "priority" && (
              <div className="absolute top-[33px] left-0 z-40 w-[185px] rounded-[9px] border border-[#2c2e38] bg-[#181920] p-1.5 shadow-2xl">
                {PRIORITY_FILTER_ITEMS.map((item) => {
                  const checked = filters.priorities.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => togglePriority(item.id)}
                      className={`flex w-full items-center justify-between rounded-[6px] px-2.5 py-1.5 text-[12px] transition-colors ${
                        checked
                          ? "bg-[#202336] font-medium text-[#eceef4]"
                          : "text-[#9ea1ae] hover:bg-[#23252f] hover:text-[#eceef4]"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span
                          className="h-[6px] w-[6px] rounded-full"
                          style={{ backgroundColor: item.dotColor }}
                        />
                        <span>{item.label}</span>
                      </span>
                      {checked && <Check className="h-3 w-3 text-[#6f7fff]" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Filtro de Responsável */}
          <div className="relative">
            <button
              type="button"
              onClick={() =>
                setOpenPopover((prev) =>
                  prev === "assignee" ? null : "assignee",
                )
              }
              aria-expanded={openPopover === "assignee"}
              className={`flex h-[28px] items-center gap-1.5 rounded-[7px] border px-2.5 text-[11.5px] transition-colors ${
                filters.assigneeIds.length > 0
                  ? "border-[#5566ff]/60 bg-[#202336] font-medium text-[#eceef4]"
                  : "border-[#25262e] bg-[#17181d] text-[#989ba8] hover:border-[#343642] hover:text-[#e4e6ee]"
              }`}
            >
              <User className="h-3 w-3 text-[#8a8d9a]" />
              <span>Responsável</span>
              {filters.assigneeIds.length > 0 && (
                <span className="rounded bg-[#5566ff]/25 px-1 text-[10px] font-semibold text-[#8e9bff]">
                  {filters.assigneeIds.length}
                </span>
              )}
              <ChevronDown className="h-3 w-3 text-[#6e717e]" />
            </button>

            {openPopover === "assignee" && (
              <div className="absolute top-[33px] left-0 z-40 w-[225px] rounded-[9px] border border-[#2c2e38] bg-[#181920] p-1.5 shadow-2xl">
                {members.map((member) => {
                  const checked = filters.assigneeIds.includes(member.id);
                  return (
                    <button
                      key={member.id}
                      type="button"
                      onClick={() => toggleAssignee(member.id)}
                      className={`flex w-full items-center justify-between rounded-[6px] px-2.5 py-1.5 text-[12px] transition-colors ${
                        checked
                          ? "bg-[#202336] font-medium text-[#eceef4]"
                          : "text-[#9ea1ae] hover:bg-[#23252f] hover:text-[#eceef4]"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span
                          aria-hidden="true"
                          style={{ background: member.avatarBg }}
                          className="flex h-[18px] w-[18px] items-center justify-center rounded-full text-[8px] font-semibold text-white"
                        >
                          {member.initials}
                        </span>
                        <span className="truncate">{member.name}</span>
                      </span>
                      {checked && <Check className="h-3 w-3 text-[#6f7fff]" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Filtro de Prazo */}
          <div className="relative">
            <button
              type="button"
              onClick={() =>
                setOpenPopover((prev) =>
                  prev === "deadline" ? null : "deadline",
                )
              }
              aria-expanded={openPopover === "deadline"}
              className={`flex h-[28px] items-center gap-1.5 rounded-[7px] border px-2.5 text-[11.5px] transition-colors ${
                deadlineActive
                  ? "border-[#5566ff]/60 bg-[#202336] font-medium text-[#eceef4]"
                  : "border-[#25262e] bg-[#17181d] text-[#989ba8] hover:border-[#343642] hover:text-[#e4e6ee]"
              }`}
            >
              <Calendar className="h-3 w-3 text-[#8a8d9a]" />
              <span>Prazo</span>
              {deadlineActive && (
                <span className="rounded bg-[#5566ff]/25 px-1 text-[10px] font-semibold text-[#8e9bff]">
                  1
                </span>
              )}
              <ChevronDown className="h-3 w-3 text-[#6e717e]" />
            </button>

            {openPopover === "deadline" && (
              <div className="absolute top-[33px] left-0 z-40 w-[225px] rounded-[9px] border border-[#2c2e38] bg-[#181920] p-1.5 shadow-2xl">
                {DEADLINE_OPTIONS.map((opt) => {
                  const isSelected = filters.deadlinePreset === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        onChangeFilters({
                          ...filters,
                          deadlinePreset: opt.id,
                          customDateISO:
                            opt.id === "custom"
                              ? filters.customDateISO || getTodayISO()
                              : "",
                        });
                        if (opt.id !== "custom") {
                          setOpenPopover(null);
                        }
                      }}
                      className={`flex w-full items-center justify-between rounded-[6px] px-2.5 py-1.5 text-[12px] transition-colors ${
                        isSelected
                          ? "bg-[#202336] font-medium text-[#eceef4]"
                          : "text-[#9ea1ae] hover:bg-[#23252f] hover:text-[#eceef4]"
                      }`}
                    >
                      <span>{opt.label}</span>
                      {isSelected && (
                        <Check className="h-3 w-3 text-[#6f7fff]" />
                      )}
                    </button>
                  );
                })}

                {filters.deadlinePreset === "custom" && (
                  <div className="mt-1.5 border-t border-[#262832] px-1.5 pt-2 pb-1">
                    <label
                      htmlFor="filter-custom-date"
                      className="mb-1 block text-[11px] text-[#8a8d9a]"
                    >
                      Selecionar data
                    </label>
                    <input
                      id="filter-custom-date"
                      type="date"
                      value={filters.customDateISO}
                      onChange={(e) =>
                        onChangeFilters({
                          ...filters,
                          deadlinePreset: "custom",
                          customDateISO: e.target.value,
                        })
                      }
                      className="h-[30px] w-full rounded-[6px] border border-[#2c2e38] bg-[#121316] px-2 text-[12px] text-[#eceef4] [color-scheme:dark] focus:border-[#5566ff] focus:outline-none"
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Contagem + ação limpar filtros */}
        {hasAnyActive && (
          <div className="flex items-center gap-2">
            <span className="text-[11.5px] text-[#7d808e]">
              Exibindo{" "}
              <strong className="text-[#d4d6df]">{visibleCount}</strong> de{" "}
              {totalCount}
            </span>
            <button
              type="button"
              onClick={onClearAll}
              className="flex h-[26px] items-center gap-1 rounded-[6px] border border-[#2c2e38] bg-[#191a21] px-2 text-[11.5px] font-medium text-[#c5c8d4] transition-colors hover:border-[#3c3f4d] hover:bg-[#23252f] hover:text-white"
            >
              <X className="h-3 w-3" />
              <span>Limpar filtros</span>
            </button>
          </div>
        )}
      </div>

      {/* Chips indicadores dos filtros ativos */}
      {hasAnyActive && (
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          {hasSearch && (
            <span className="inline-flex items-center gap-1.5 rounded-[6px] border border-[#343746] bg-[#1d1f28] px-2 py-0.5 text-[11px] text-[#d5d7e0]">
              <span>Busca: &ldquo;{searchQuery.trim()}&rdquo;</span>
              <button
                type="button"
                onClick={onClearSearch}
                aria-label="Remover filtro de busca"
                className="text-[#7c7f8c] hover:text-white"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          )}

          {filters.statuses.map((statusId) => {
            const col = KANBAN_COLUMNS.find((item) => item.id === statusId);
            return (
              <span
                key={statusId}
                className="inline-flex items-center gap-1.5 rounded-[6px] border border-[#343746] bg-[#1d1f28] px-2 py-0.5 text-[11px] text-[#d5d7e0]"
              >
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: col?.dotColor ?? "#8a8d9a" }}
                />
                <span>Status: {col?.title ?? statusId}</span>
                <button
                  type="button"
                  onClick={() => toggleStatus(statusId)}
                  aria-label={`Remover status ${col?.title ?? statusId}`}
                  className="text-[#7c7f8c] hover:text-white"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            );
          })}

          {filters.priorities.map((priorityId) => {
            const opt = PRIORITY_FILTER_ITEMS.find(
              (item) => item.id === priorityId,
            );
            return (
              <span
                key={priorityId}
                className="inline-flex items-center gap-1.5 rounded-[6px] border border-[#343746] bg-[#1d1f28] px-2 py-0.5 text-[11px] text-[#d5d7e0]"
              >
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: opt?.dotColor ?? "#8a8d9a" }}
                />
                <span>Prioridade: {opt?.label ?? priorityId}</span>
                <button
                  type="button"
                  onClick={() => togglePriority(priorityId)}
                  aria-label={`Remover prioridade ${opt?.label ?? priorityId}`}
                  className="text-[#7c7f8c] hover:text-white"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            );
          })}

          {filters.assigneeIds.map((assigneeId) => {
            const member = members.find((item) => item.id === assigneeId);
            return (
              <span
                key={assigneeId}
                className="inline-flex items-center gap-1.5 rounded-[6px] border border-[#343746] bg-[#1d1f28] px-2 py-0.5 text-[11px] text-[#d5d7e0]"
              >
                <span>Responsável: {member?.name ?? assigneeId}</span>
                <button
                  type="button"
                  onClick={() => toggleAssignee(assigneeId)}
                  aria-label={`Remover responsável ${member?.name ?? assigneeId}`}
                  className="text-[#7c7f8c] hover:text-white"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            );
          })}

          {deadlineActive && (
            <span className="inline-flex items-center gap-1.5 rounded-[6px] border border-[#343746] bg-[#1d1f28] px-2 py-0.5 text-[11px] text-[#d5d7e0]">
              <span>{getDeadlineChipLabel()}</span>
              <button
                type="button"
                onClick={() =>
                  onChangeFilters({
                    ...filters,
                    deadlinePreset: "all",
                    customDateISO: "",
                  })
                }
                aria-label="Remover filtro de prazo"
                className="text-[#7c7f8c] hover:text-white"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          )}
        </div>
      )}
    </div>
  );
}
