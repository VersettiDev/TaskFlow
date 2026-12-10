"use client";

import React from "react";
import { Building2, ClipboardList, Flag, User } from "lucide-react";
import { motion } from "motion/react";
import { AvatarGroup } from "@/components/ui/AvatarGroup";
import { PriorityBadge } from "@/components/ui/PriorityBadge";
import type { TaskItem } from "@/types/taskflow";

interface TaskCardProps {
  task: TaskItem;
  index: number;
}

export function TaskCard({ task, index }: TaskCardProps) {
  const subtaskLabel =
    task.subtasksCount === 1
      ? "1 subtarefa"
      : `${task.subtasksCount} subtarefas`;

  return (
    <motion.article
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.2,
        delay: Math.min(index * 0.03, 0.18),
        ease: "easeOut",
      }}
      className="group cursor-pointer rounded-[9px] border border-[#282932] bg-[#1d1e24] p-3.5 transition-colors hover:border-[#343642] hover:bg-[#212229]"
    >
      {/* Código da tarefa */}
      <span className="block text-[11px] font-medium tracking-wide text-[#757885] uppercase">
        {task.code}
      </span>

      {/* Título da tarefa */}
      <h3 className="mt-1 text-[13.5px] font-semibold leading-[1.38] text-[#eceef4]">
        {task.title}
      </h3>

      {/* Responsáveis */}
      <div className="mt-3 flex items-center gap-2">
        <User className="h-3.5 w-3.5 shrink-0 text-[#737683]" />
        <AvatarGroup
          assignees={task.assignees}
          extraCount={task.extraAssigneesCount}
        />
      </div>

      {/* Organização / cliente */}
      <div className="mt-2.5 flex items-center gap-2">
        <Building2 className="h-3.5 w-3.5 shrink-0 text-[#737683]" />
        <span className="truncate text-[12px] text-[#9093a0]">
          {task.organization}
        </span>
      </div>

      {/* Prazo e prioridade */}
      <div className="mt-2 flex items-center gap-2">
        <Flag className="h-3.5 w-3.5 shrink-0 text-[#737683]" />
        <span className="text-[12px] text-[#9093a0]">{task.dueDate}</span>
        <PriorityBadge priority={task.priority} />
      </div>

      {/* Subtarefas */}
      <div className="mt-2.5 flex items-center gap-2">
        <ClipboardList className="h-3.5 w-3.5 shrink-0 text-[#737683]" />
        <span className="text-[12px] text-[#9093a0]">{subtaskLabel}</span>
      </div>
    </motion.article>
  );
}
