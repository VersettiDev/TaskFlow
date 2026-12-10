"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { ViewSurface } from "@/components/views/ViewSurface";
import { KANBAN_COLUMNS } from "@/data/mock-data";
import { dateFromISO } from "@/lib/date-utils";
import { getTaskDueDateISO, getTodayISO } from "@/lib/task-filters";
import { calendarDays, shiftMonth } from "@/lib/task-views";
import type { TaskItem } from "@/types/taskflow";

interface TaskCalendarViewProps {
  tasks: TaskItem[];
  weekStartsOn: 0 | 1;
  onCreate: (dueDateISO: string) => void;
  onEdit: (task: TaskItem) => void;
}
const fullDate = new Intl.DateTimeFormat("pt-BR", {
  day: "numeric",
  month: "long",
  year: "numeric",
});
const monthDate = new Intl.DateTimeFormat("pt-BR", {
  month: "long",
  year: "numeric",
});
const navClass =
  "flex h-[30px] items-center justify-center rounded-[7px] border border-[#282a33] bg-[#1a1b20] px-2 text-[12px] text-[#a1a5b5] transition-colors hover:bg-[#262832] hover:text-white";

export function TaskCalendarView({
  tasks,
  weekStartsOn,
  onCreate,
  onEdit,
}: TaskCalendarViewProps) {
  const today = getTodayISO();
  const [month, setMonth] = useState(() => today.slice(0, 7));
  const [selectedDay, setSelectedDay] = useState(today);
  const days = useMemo(
    () => calendarDays(month, weekStartsOn),
    [month, weekStartsOn],
  );
  const { byDay, invalidCount, monthCount } = useMemo(() => {
    const byDay = new Map<string, TaskItem[]>();
    let invalidCount = 0,
      monthCount = 0;
    for (const task of tasks) {
      const due = getTaskDueDateISO(task);
      if (!due) {
        invalidCount++;
        continue;
      }
      byDay.set(due, [...(byDay.get(due) ?? []), task]);
      if (due.startsWith(month)) monthCount++;
    }
    return { byDay, invalidCount, monthCount };
  }, [tasks, month]);
  return (
    <ViewSurface>
      <section
        aria-label="Calendário de tarefas"
        className="overflow-hidden rounded-[11px] border border-[#23242b] bg-[#17181d]"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#282a33] px-4 py-3">
          <div>
            <h2
              aria-live="polite"
              className="text-[14px] font-semibold first-letter:uppercase text-[#eceef4]"
            >
              {monthDate.format(dateFromISO(`${month}-01`))}
            </h2>
            <p className="mt-1 text-[11px] text-[#8e919e]">
              {monthCount}{" "}
              {monthCount === 1 ? "tarefa neste mês" : "tarefas neste mês"} ·
              Selecione um dia para criar uma tarefa.
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setMonth(shiftMonth(month, -1))}
              aria-label="Mês anterior"
              className={navClass}
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                const currentDay = getTodayISO();
                setMonth(currentDay.slice(0, 7));
                setSelectedDay(currentDay);
              }}
              className={`${navClass} px-3`}
            >
              Hoje
            </button>
            <button
              type="button"
              onClick={() => setMonth(shiftMonth(month, 1))}
              aria-label="Próximo mês"
              className={navClass}
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <div className="min-w-[740px]">
            <div className="grid grid-cols-7 border-b border-[#282a33] bg-[#191a20]">
              {(weekStartsOn === 1
                ? ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"]
                : ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"]
              ).map((day) => (
                <div
                  key={day}
                  className="px-3 py-2 text-[11px] font-medium text-[#8e919e]"
                >
                  {day}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7">
              {days.map((day) => {
                const inMonth = day.startsWith(month),
                  dayTasks = byDay.get(day) ?? [];
                const label = fullDate.format(dateFromISO(day));
                return (
                  <section
                    key={day}
                    aria-label={label}
                    className={`group min-h-[126px] min-w-0 border-r border-b border-[#23242b] p-1.5 nth-[7n]:border-r-0 ${inMonth ? "bg-[#17181d]" : "bg-[#141519]"} ${day === selectedDay ? "shadow-[inset_0_0_0_1px_#5566ff55]" : ""}`}
                  >
                    <button
                      type="button"
                      aria-label={`Criar tarefa em ${label}`}
                      aria-current={day === today ? "date" : undefined}
                      onClick={() => {
                        setSelectedDay(day);
                        onCreate(day);
                      }}
                      className="mb-1.5 flex h-7 w-full items-center justify-between rounded-[6px] px-1 text-[11px] outline-none hover:bg-[#252733] focus-visible:ring-1 focus-visible:ring-[#5566ff]"
                    >
                      <span
                        className={`flex h-6 w-6 items-center justify-center rounded-[6px] ${day === today ? "bg-[#5465ff] font-semibold text-white" : inMonth ? "text-[#b5b8c5]" : "text-[#565966]"}`}
                      >
                        {Number(day.slice(-2))}
                      </span>
                      <Plus className="h-3 w-3 text-[#8e919e] opacity-0 group-hover:opacity-100 group-focus-within:opacity-100" />
                    </button>
                    <div className="max-h-[156px] space-y-1 overflow-y-auto">
                      {dayTasks.map((task) => (
                        <button
                          key={task.id}
                          type="button"
                          onClick={() => onEdit(task)}
                          aria-label={`Editar tarefa ${task.code}: ${task.title}`}
                          title={`${task.code} · ${task.title}`}
                          className="flex w-full items-start gap-1.5 rounded-[5px] border border-[#2b2d38] bg-[#20222c] px-1.5 py-1.5 text-left text-[11px] leading-4 text-[#cdd1e1] transition-colors hover:border-[#5566ff]/50 hover:bg-[#292d40] focus-visible:outline-[#5566ff]"
                        >
                          <span
                            className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                            style={{
                              backgroundColor: KANBAN_COLUMNS.find(
                                (column) => column.id === task.status,
                              )?.dotColor,
                            }}
                          />
                          <span className="min-w-0">
                            <span className="block text-[9px] leading-3 text-[#858b9f]">
                              {task.code}
                            </span>
                            <span className="line-clamp-2 break-words">
                              {task.title}
                            </span>
                          </span>
                        </button>
                      ))}
                    </div>
                  </section>
                );
              })}
            </div>
          </div>
        </div>
      </section>
      {invalidCount > 0 && (
        <p role="status" className="mt-3 text-[12px] text-[#8e919e]">
          {invalidCount}{" "}
          {invalidCount === 1
            ? "tarefa sem prazo válido não aparece"
            : "tarefas sem prazo válido não aparecem"}{" "}
          no calendário.
        </p>
      )}
    </ViewSurface>
  );
}
