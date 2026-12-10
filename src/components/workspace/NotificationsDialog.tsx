"use client";

import { AlertCircle, CalendarDays, Check, X } from "lucide-react";
import { formatDisplayDate } from "@/lib/date-utils";
import type { TaskNotification } from "@/lib/task-notifications";
import {
  WorkspaceDialog,
  secondaryButton,
} from "@/components/workspace/WorkspaceDialog";
import type { LocalNotificationState, TaskItem } from "@/types/taskflow";

export function NotificationsDialog({
  items,
  state,
  enabled,
  onRead,
  onDismiss,
  onRestore,
  onSettings,
  onSelect,
  onClose,
}: {
  items: TaskNotification[];
  state: LocalNotificationState;
  enabled: boolean;
  onRead: (keys: string[]) => void;
  onDismiss: (key: string) => void;
  onRestore: () => void;
  onSettings: () => void;
  onSelect: (task: TaskItem) => void;
  onClose: () => void;
}) {
  const read = new Set(state.readKeys);
  const unread = items.filter((item) => !read.has(item.key));
  return (
    <WorkspaceDialog title="Notificações" onClose={onClose}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#23252d] px-5 py-3">
        <span className="text-[12px] text-[#8e919e]">
          {unread.length}{" "}
          {unread.length === 1 ? "aviso não lido" : "avisos não lidos"}
        </span>
        <button
          type="button"
          disabled={!unread.length}
          onClick={() => onRead(unread.map((item) => item.key))}
          className={`${secondaryButton} text-[11px]`}
        >
          Marcar todas como lidas
        </button>
      </div>
      <div className="min-h-0 overflow-y-auto">
        {items.length ? (
          items.map((item) => (
            <article
              key={item.key}
              className={`flex items-start gap-2 border-b border-[#23252d] px-5 py-3 ${read.has(item.key) ? "bg-[#17181d]" : "bg-[#1b1d28]"}`}
            >
              {item.kind === "overdue" ? (
                <AlertCircle className="mt-1 h-4 w-4 shrink-0 text-[#df6c72]" />
              ) : (
                <CalendarDays className="mt-1 h-4 w-4 shrink-0 text-[#d8994c]" />
              )}
              <button
                type="button"
                onClick={() => {
                  onRead([item.key]);
                  onSelect(item.task);
                }}
                aria-label={`Abrir tarefa ${item.task.code}: ${item.task.title}`}
                className="min-w-0 flex-1 text-left"
              >
                <span
                  className={`text-[10.5px] ${item.kind === "overdue" ? "text-[#df6c72]" : "text-[#d8994c]"}`}
                >
                  {item.kind === "overdue" ? "Atrasada" : "Próxima entrega"} ·{" "}
                  {formatDisplayDate(item.dueDateISO)}
                </span>
                <span className="mt-1 block break-words text-[12px] font-medium text-[#eceef4]">
                  {item.task.code} · {item.task.title}
                </span>
                <span
                  className="mt-1 block truncate text-[11px] text-[#8e919e]"
                  title={item.project.name}
                >
                  {item.project.name}
                </span>
              </button>
              <div className="flex shrink-0 items-center gap-1">
                {!read.has(item.key) && (
                  <button
                    type="button"
                    onClick={() => onRead([item.key])}
                    aria-label={`Marcar ${item.task.code} como lida`}
                    title="Marcar como lida"
                    className="rounded-[5px] p-1 text-[#8a96d6] hover:bg-[#282c40]"
                  >
                    <Check className="h-3.5 w-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onDismiss(item.key)}
                  aria-label={`Dispensar notificação de ${item.task.code}`}
                  title="Ocultar este aviso"
                  className="rounded-[5px] p-1 text-[#757885] hover:bg-[#282a33] hover:text-[#eceef4]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </article>
          ))
        ) : (
          <div className="px-5 py-12 text-center text-[13px] text-[#8e919e]">
            {enabled
              ? "Nenhuma tarefa exige um aviso de prazo no momento."
              : "Notificações locais desativadas nas preferências."}
          </div>
        )}
      </div>
      <div className="flex flex-wrap justify-end gap-2 border-t border-[#23252d] px-5 py-3">
        {state.dismissedKeys.length > 0 && (
          <button type="button" onClick={onRestore} className={secondaryButton}>
            Restaurar avisos dispensados
          </button>
        )}
        <button type="button" onClick={onSettings} className={secondaryButton}>
          Configurar avisos
        </button>
        <button type="button" onClick={onClose} className={secondaryButton}>
          Fechar
        </button>
      </div>
    </WorkspaceDialog>
  );
}
