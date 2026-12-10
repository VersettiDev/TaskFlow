"use client";

import { Download } from "lucide-react";
import {
  WorkspaceDialog,
  DialogFooter,
  primaryButton,
} from "@/components/workspace/WorkspaceDialog";
import type { ProjectItem } from "@/types/taskflow";

export function ShareProjectDialog({
  project,
  taskCount,
  onExport,
  onClose,
}: {
  project: ProjectItem;
  taskCount: number;
  onExport: () => boolean;
  onClose: () => void;
}) {
  return (
    <WorkspaceDialog title="Exportar projeto" onClose={onClose}>
      <div className="space-y-3 overflow-y-auto break-words px-5 py-4 text-[13px] leading-relaxed text-[#a2a5b2]">
        <p>
          Exporte{" "}
          <strong className="font-medium text-[#eceef4]">{project.name}</strong>{" "}
          com {taskCount} {taskCount === 1 ? "tarefa" : "tarefas"}, sua equipe e
          membros relacionados.
        </p>
        <p className="text-[12px] text-[#8e919e]">
          O arquivo JSON pode ser importado pelo TaskFlow como uma cópia do
          projeto. O download acontece neste navegador.
        </p>
      </div>
      <DialogFooter onClose={onClose}>
        <button
          type="button"
          onClick={() => {
            if (onExport()) onClose();
          }}
          className={`${primaryButton} flex items-center gap-2`}
        >
          <Download className="h-3.5 w-3.5" />
          Exportar projeto em JSON
        </button>
      </DialogFooter>
    </WorkspaceDialog>
  );
}
