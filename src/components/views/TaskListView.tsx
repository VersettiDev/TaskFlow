"use client";

import { useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ListFilter,
  RotateCcw,
} from "lucide-react";
import { TaskActionsMenu } from "@/components/board/TaskActionsMenu";
import { AvatarGroup } from "@/components/ui/AvatarGroup";
import { ViewSurface } from "@/components/views/ViewSurface";
import { KANBAN_COLUMNS } from "@/data/mock-data";
import { formatDisplayDate } from "@/lib/date-utils";
import { getTaskDueDateISO, getTodayISO } from "@/lib/task-filters";
import {
  PRIORITY_OPTIONS,
  sortTasks,
  type TaskSortKey,
} from "@/lib/task-views";
import type { TaskItem, TaskPriority, TaskStatus } from "@/types/taskflow";

interface TaskListViewProps {
  tasks: TaskItem[];
  onEdit: (task: TaskItem) => void;
  onDuplicate: (id: string) => void;
  onRequestDelete: (task: TaskItem) => void;
  onChangeStatus: (id: string, status: TaskStatus) => void;
  onChangePriority: (id: string, priority: TaskPriority) => void;
}

const COLUMNS: { key: TaskSortKey; label: string }[] = [
  { key: "code", label: "Código" },
  { key: "title", label: "Tarefa" },
  { key: "status", label: "Status" },
  { key: "priority", label: "Prioridade" },
  { key: "assignees", label: "Responsáveis" },
  { key: "organization", label: "Organização" },
  { key: "dueDate", label: "Prazo" },
];
const selectClass =
  "h-[30px] max-w-full rounded-[6px] border border-[#282a33] bg-[#1a1b20] px-1.5 text-[12px] outline-none focus:border-[#5566ff] focus:ring-1 focus:ring-[#5566ff]/30";

export function TaskListView({ tasks, ...actions }: TaskListViewProps) {
  const [sortKey, setSortKey] = useState<TaskSortKey | null>(null);
  const [direction, setDirection] = useState<"asc" | "desc">("asc");
  const [menuTaskId, setMenuTaskId] = useState<string | null>(null);
  const sorted = useMemo(
    () => sortTasks(tasks, sortKey, direction),
    [tasks, sortKey, direction],
  );
  const today = getTodayISO();
  return (
    <ViewSurface>
      <div className="min-w-[1080px] overflow-hidden rounded-[11px] border border-[#23242b] bg-[#17181d]">
        <div className="flex h-[45px] items-center justify-between border-b border-[#23242b] px-4">
          <span className="flex items-center gap-2 text-[12px] text-[#8e919e]">
            <ListFilter className="h-3.5 w-3.5" />
            {tasks.length} {tasks.length === 1 ? "tarefa" : "tarefas"} ·{" "}
            {sortKey ? "Lista ordenada" : "Ordem do quadro"}
          </span>
          {sortKey && (
            <button
              type="button"
              onClick={() => {
                setSortKey(null);
                setDirection("asc");
              }}
              className="flex items-center gap-1.5 rounded-[6px] px-2 py-1 text-[11.5px] text-[#a0a4b4] hover:bg-[#23252f] hover:text-white"
            >
              <RotateCcw className="h-3 w-3" />
              Restaurar ordem do quadro
            </button>
          )}
        </div>
        <table
          aria-label="Tarefas do projeto"
          className="w-full border-collapse text-left text-[12px]"
        >
          <thead className="bg-[#191a20] text-[11px] text-[#8e919e]">
            <tr>
              {COLUMNS.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  aria-sort={
                    sortKey === column.key
                      ? direction === "asc"
                        ? "ascending"
                        : "descending"
                      : "none"
                  }
                  className="px-3 py-3 font-medium"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setSortKey(column.key);
                      setDirection(
                        sortKey === column.key && direction === "asc"
                          ? "desc"
                          : "asc",
                      );
                    }}
                    className="flex items-center gap-1.5 whitespace-nowrap hover:text-[#eceef4]"
                  >
                    {column.label}
                    {sortKey === column.key ? (
                      direction === "asc" ? (
                        <ArrowUp className="h-3 w-3 text-[#7583ff]" />
                      ) : (
                        <ArrowDown className="h-3 w-3 text-[#7583ff]" />
                      )
                    ) : (
                      <ArrowUpDown className="h-3 w-3 text-[#565967]" />
                    )}
                  </button>
                </th>
              ))}
              <th scope="col" className="px-3 py-3 font-medium">
                Subtarefas
              </th>
              <th scope="col">
                <span className="sr-only">Ações</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((task) => {
              const due = getTaskDueDateISO(task);
              const status = KANBAN_COLUMNS.find(
                (column) => column.id === task.status,
              )!;
              const priority = PRIORITY_OPTIONS.find(
                (item) => item.id === task.priority,
              )!;
              return (
                <tr
                  key={task.id}
                  className="group border-t border-[#23242b] transition-colors hover:bg-[#1d1e24]"
                >
                  <td className="whitespace-nowrap px-3 py-3 text-[11px] text-[#757885]">
                    {task.code}
                  </td>
                  <td className="w-[26%] min-w-[190px] px-3 py-3">
                    <button
                      type="button"
                      onClick={() => actions.onEdit(task)}
                      aria-label={`Editar tarefa ${task.code}: ${task.title}`}
                      className="text-left font-medium leading-5 text-[#eceef4] [overflow-wrap:anywhere] hover:text-[#8c99ff]"
                    >
                      {task.title}
                    </button>
                  </td>
                  <td className="px-3 py-3">
                    <select
                      aria-label={`Status de ${task.code}`}
                      value={task.status}
                      onChange={(event) =>
                        actions.onChangeStatus(
                          task.id,
                          event.target.value as TaskStatus,
                        )
                      }
                      style={{ color: status.dotColor }}
                      className={selectClass}
                    >
                      {KANBAN_COLUMNS.map((column) => (
                        <option key={column.id} value={column.id}>
                          {column.title}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-3 py-3">
                    <select
                      aria-label={`Prioridade de ${task.code}`}
                      value={task.priority}
                      onChange={(event) =>
                        actions.onChangePriority(
                          task.id,
                          event.target.value as TaskPriority,
                        )
                      }
                      style={{ color: priority.color }}
                      className={selectClass}
                    >
                      {PRIORITY_OPTIONS.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.label}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-3 py-3">
                    <AvatarGroup
                      assignees={task.assignees}
                      extraCount={task.extraAssigneesCount}
                    />
                  </td>
                  <td
                    className="max-w-[180px] truncate px-3 py-3 text-[#9093a0]"
                    title={task.organization}
                  >
                    {task.organization}
                  </td>
                  <td
                    className={`whitespace-nowrap px-3 py-3 ${due && due < today && task.status !== "done" ? "text-[#df6c72]" : "text-[#9093a0]"}`}
                  >
                    {due ? (
                      <time dateTime={due}>{formatDisplayDate(due)}</time>
                    ) : (
                      "Sem prazo válido"
                    )}
                  </td>
                  <td className="px-3 py-3 text-[#9093a0]">
                    {task.subtasks
                      ? `${task.subtasks.filter((sub) => sub.completed).length}/${task.subtasks.length}`
                      : task.subtasksCount}
                  </td>
                  <td className="px-3 py-3">
                    <TaskActionsMenu
                      task={task}
                      isMenuOpen={menuTaskId === task.id}
                      onToggleMenu={setMenuTaskId}
                      {...actions}
                    />
                  </td>
                </tr>
              );
            })}
            {!tasks.length && (
              <tr>
                <td
                  colSpan={9}
                  className="px-4 py-16 text-center text-[13px] text-[#8e919e]"
                >
                  Nenhuma tarefa encontrada. Crie uma tarefa ou ajuste a
                  pesquisa e os filtros.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </ViewSurface>
  );
}
