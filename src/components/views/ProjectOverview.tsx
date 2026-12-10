"use client";

import { useMemo } from "react";
import {
  AlertCircle,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
} from "lucide-react";
import {
  DistributionChart,
  ProgressChart,
} from "@/components/views/ProjectCharts";
import { ViewSurface } from "@/components/views/ViewSurface";
import { PriorityBadge } from "@/components/ui/PriorityBadge";
import { formatDisplayDate } from "@/lib/date-utils";
import { getTaskDueDateISO, getTodayISO } from "@/lib/task-filters";
import { projectMetrics } from "@/lib/task-views";
import type {
  TaskFilters,
  TaskItem,
  TaskPriority,
  TaskStatus,
} from "@/types/taskflow";

interface ProjectOverviewProps {
  tasks: TaskItem[];
  onEdit: (task: TaskItem) => void;
  onInspect: (filters: Partial<TaskFilters>) => void;
}

function DeadlineTasks({
  title,
  tasks,
  emptyMessage,
  onEdit,
  overdue = false,
}: {
  title: string;
  tasks: TaskItem[];
  emptyMessage: string;
  onEdit: (task: TaskItem) => void;
  overdue?: boolean;
}) {
  return (
    <section
      aria-label={title}
      className="overflow-hidden rounded-[11px] border border-[#23242b] bg-[#17181d]"
    >
      <h3 className="flex items-center gap-2 border-b border-[#23242b] px-4 py-3 text-[13px] font-semibold text-[#e2e4ed]">
        {overdue ? (
          <AlertCircle className="h-3.5 w-3.5 text-[#df6c72]" />
        ) : (
          <CalendarDays className="h-3.5 w-3.5 text-[#7583ff]" />
        )}
        {title}
        <span className="ml-auto rounded-[5px] bg-[#242630] px-1.5 py-0.5 text-[10px] font-medium text-[#9da3b5]">
          {tasks.length}
        </span>
      </h3>
      <div className="max-h-[300px] overflow-y-auto">
        {tasks.length ? (
          tasks.map((task) => (
            <button
              key={task.id}
              type="button"
              onClick={() => onEdit(task)}
              aria-label={`Editar tarefa ${task.code}: ${task.title}`}
              className="group flex w-full items-center gap-3 border-b border-[#23242b] px-4 py-3 text-left transition-colors last:border-0 hover:bg-[#202129]"
            >
              <div className="min-w-0 flex-1">
                <span className="text-[10px] text-[#686b78]">{task.code}</span>
                <span className="mt-0.5 block truncate text-[12px] font-medium text-[#d9dce7]">
                  {task.title}
                </span>
                <time
                  dateTime={getTaskDueDateISO(task)}
                  className={`mt-1 block text-[11px] ${overdue ? "text-[#df6c72]" : "text-[#8e919e]"}`}
                >
                  {formatDisplayDate(getTaskDueDateISO(task))}
                </time>
              </div>
              <PriorityBadge priority={task.priority} />
              <ArrowUpRight className="h-3.5 w-3.5 text-[#565967] group-hover:text-[#8e9aff]" />
            </button>
          ))
        ) : (
          <p className="px-4 py-9 text-center text-[12px] text-[#8e919e]">
            {emptyMessage}
          </p>
        )}
      </div>
    </section>
  );
}

export function ProjectOverview({
  tasks,
  onEdit,
  onInspect,
}: ProjectOverviewProps) {
  const today = getTodayISO();
  const metrics = useMemo(() => projectMetrics(tasks, today), [tasks, today]);
  const cards = [
    {
      title: "Total de tarefas",
      value: metrics.total,
      detail: "Todas as tarefas do projeto",
      icon: ClipboardList,
      color: "#7583ff",
    },
    {
      title: "Conclusão",
      value: `${metrics.percentage}%`,
      detail: `${metrics.completed} de ${metrics.total} concluídas`,
      icon: CheckCircle2,
      color: "#34b37e",
    },
    {
      title: "Atrasadas",
      value: metrics.overdue.length,
      detail: "Em aberto, antes de hoje",
      icon: AlertCircle,
      color: "#df6c72",
    },
    {
      title: "Próximos 7 dias",
      value: metrics.upcoming.length,
      detail: "Em aberto, incluindo hoje",
      icon: CalendarDays,
      color: "#d8994c",
    },
  ];
  return (
    <ViewSurface>
      <div className="space-y-4">
        <div>
          <h2 className="text-[14px] font-semibold text-[#eceef4]">
            Visão geral do projeto
          </h2>
          <p className="mt-1 text-[12px] text-[#8e919e]">
            Resumo de todas as tarefas do projeto. Selecione um gráfico para
            explorar a lista.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {cards.map(({ title, value, detail, icon: Icon, color }) => (
            <section
              key={title}
              aria-label={title}
              className="rounded-[11px] border border-[#23242b] bg-[#17181d] p-4"
            >
              <div className="flex items-center justify-between text-[12px] text-[#8e919e]">
                {title}
                <Icon className="h-4 w-4" style={{ color }} />
              </div>
              <p className="mt-3 text-[25px] font-semibold tracking-tight text-[#eceef4]">
                {value}
              </p>
              <p className="mt-1 text-[11px] text-[#686b78]">{detail}</p>
            </section>
          ))}
        </div>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          <DistributionChart
            title="Tarefas por status"
            items={metrics.statuses}
            total={metrics.total}
            onSelect={(id) => onInspect({ statuses: [id as TaskStatus] })}
          />
          <DistributionChart
            title="Tarefas por prioridade"
            items={metrics.priorities}
            total={metrics.total}
            onSelect={(id) => onInspect({ priorities: [id as TaskPriority] })}
          />
          <ProgressChart
            completed={metrics.completed}
            total={metrics.total}
            percentage={metrics.percentage}
            onSelect={(statuses) => onInspect({ statuses })}
          />
        </div>
        <div className="grid gap-3 lg:grid-cols-2">
          <DeadlineTasks
            title="Tarefas atrasadas"
            tasks={metrics.overdue}
            emptyMessage="Nenhuma tarefa em aberto está atrasada."
            onEdit={onEdit}
            overdue
          />
          <DeadlineTasks
            title="Próximas entregas"
            tasks={metrics.upcoming}
            emptyMessage="Nenhuma entrega em aberto nos próximos 7 dias."
            onEdit={onEdit}
          />
        </div>
      </div>
    </ViewSurface>
  );
}
