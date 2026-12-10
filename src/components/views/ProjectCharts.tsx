"use client";

import { useState } from "react";
import { motion } from "motion/react";
import type { TaskStatus } from "@/types/taskflow";

export interface DistributionItem {
  id: string;
  label: string;
  color: string;
  count: number;
}

export function DistributionChart({
  title,
  items,
  total,
  onSelect,
}: {
  title: string;
  items: DistributionItem[];
  total: number;
  onSelect: (id: string) => void;
}) {
  const [highlight, setHighlight] = useState<string | null>(null);
  const active = items.find((item) => item.id === highlight);
  return (
    <section
      aria-label={title}
      className="rounded-[11px] border border-[#23242b] bg-[#17181d] p-4"
    >
      <h3 className="text-[13px] font-semibold text-[#e2e4ed]">{title}</h3>
      <p className="mt-1 text-[11px] text-[#686b78]">
        Selecione uma distribuição para abrir a lista.
      </p>
      <div className="mt-4 space-y-2">
        {items.map((item) => {
          const percentage = total ? Math.round((item.count / total) * 100) : 0;
          return (
            <button
              key={item.id}
              type="button"
              aria-label={`${item.label}: ${item.count} ${item.count === 1 ? "tarefa" : "tarefas"} (${percentage}%)`}
              onMouseEnter={() => setHighlight(item.id)}
              onMouseLeave={() => setHighlight(null)}
              onFocus={() => setHighlight(item.id)}
              onBlur={() => setHighlight(null)}
              onClick={() => onSelect(item.id)}
              className="group block w-full rounded-[7px] px-2 py-1.5 text-left outline-none transition-colors hover:bg-[#202129] focus-visible:ring-1 focus-visible:ring-[#5566ff]"
            >
              <span className="mb-2 flex items-center justify-between text-[12px]">
                <span className="flex items-center gap-2 text-[#a4a7b4]">
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  {item.label}
                </span>
                <span className="tabular-nums text-[#d4d7e3]">
                  {item.count}
                </span>
              </span>
              <span className="block h-[7px] overflow-hidden rounded-full bg-[#23252d]">
                <motion.span
                  initial={{ width: 0 }}
                  animate={{ width: `${percentage}%` }}
                  transition={{ duration: 0.3 }}
                  className="block h-full rounded-full"
                  style={{ backgroundColor: item.color }}
                />
              </span>
            </button>
          );
        })}
      </div>
      <div className="mt-2 min-h-4 px-2 text-[11px] text-[#8e919e]">
        {active && (
          <span role="tooltip">
            {active.label}: {active.count} de {total} tarefas ·{" "}
            {total ? Math.round((active.count / total) * 100) : 0}%
          </span>
        )}
      </div>
    </section>
  );
}

export function ProgressChart({
  completed,
  total,
  percentage,
  onSelect,
}: {
  completed: number;
  total: number;
  percentage: number;
  onSelect: (statuses: TaskStatus[]) => void;
}) {
  const [highlight, setHighlight] = useState<"done" | "open" | null>(null);
  const radius = 56,
    circumference = 2 * Math.PI * radius;
  return (
    <section
      aria-label="Progresso do projeto"
      className="flex flex-col rounded-[11px] border border-[#23242b] bg-[#17181d] p-4"
    >
      <h3 className="text-[13px] font-semibold text-[#e2e4ed]">
        Progresso do projeto
      </h3>
      <p className="mt-1 text-[11px] text-[#686b78]">
        Conclusão atual das tarefas do projeto.
      </p>
      <div className="relative mx-auto my-4 h-[154px] w-[154px]">
        <svg
          viewBox="0 0 140 140"
          role="img"
          aria-label={`${percentage}% concluído: ${completed} de ${total} tarefas`}
          className="h-full w-full -rotate-90"
        >
          <circle
            cx="70"
            cy="70"
            r={radius}
            fill="none"
            stroke={highlight === "open" ? "#3b4058" : "#272a35"}
            strokeWidth="10"
          />
          <motion.circle
            cx="70"
            cy="70"
            r={radius}
            fill="none"
            stroke={highlight === "done" ? "#4bd799" : "#34b37e"}
            strokeWidth={highlight === "done" ? 12 : 10}
            strokeLinecap={completed ? "round" : "butt"}
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{
              strokeDashoffset:
                circumference * (1 - (total ? completed / total : 0)),
            }}
            transition={{ duration: 0.35 }}
          />
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[28px] font-semibold tracking-tight text-[#eceef4]">
            {percentage}%
          </span>
          <span className="mt-0.5 text-[11px] text-[#8e919e]">concluído</span>
        </div>
      </div>
      <div className="mt-auto grid grid-cols-2 gap-2">
        {(
          [
            {
              id: "done",
              label: "Concluídas",
              count: completed,
              color: "#34b37e",
              statuses: ["done"],
            },
            {
              id: "open",
              label: "Em aberto",
              count: total - completed,
              color: "#707da8",
              statuses: ["pending", "todo", "in_progress"],
            },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onMouseEnter={() => setHighlight(item.id)}
            onMouseLeave={() => setHighlight(null)}
            onFocus={() => setHighlight(item.id)}
            onBlur={() => setHighlight(null)}
            onClick={() => onSelect([...item.statuses])}
            aria-label={`${item.label}: ${item.count} ${item.count === 1 ? "tarefa" : "tarefas"}`}
            className="rounded-[7px] border border-[#282a33] bg-[#1a1b20] px-2 py-2 text-[11px] text-[#9fa3b4] transition-colors hover:bg-[#23252f] focus-visible:outline-[#5566ff]"
          >
            <span
              className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: item.color }}
            />
            {item.label}
            <span className="ml-1.5 text-[#eceef4]">{item.count}</span>
          </button>
        ))}
      </div>
      <div className="mt-3 min-h-4 text-center text-[11px] text-[#8e919e]">
        {highlight && (
          <span role="tooltip">
            {highlight === "done" ? completed : total - completed} de {total}{" "}
            tarefas {highlight === "done" ? "concluídas" : "em aberto"}
          </span>
        )}
      </div>
    </section>
  );
}
