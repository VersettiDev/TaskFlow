import React from "react";
import type { TaskPriority } from "@/types/taskflow";

interface PriorityBadgeProps {
  priority: TaskPriority;
}

const PRIORITY_STYLES: Record<
  TaskPriority,
  { label: string; className: string }
> = {
  alta: {
    label: "Alta",
    className: "bg-[#361e22] text-[#df6c72] border border-[#4a262c]/60",
  },
  media: {
    label: "Média",
    className: "bg-[#33271a] text-[#d8994c] border border-[#493622]/60",
  },
  baixa: {
    label: "Baixa",
    className: "bg-[#1b2938] text-[#5ea5e6] border border-[#253a50]/60",
  },
};

export function PriorityBadge({ priority }: PriorityBadgeProps) {
  const config = PRIORITY_STYLES[priority];

  return (
    <span
      className={`inline-flex items-center rounded-[4px] px-1.5 py-[1px] text-[10.5px] font-medium leading-4 ${config.className}`}
    >
      {config.label}
    </span>
  );
}
