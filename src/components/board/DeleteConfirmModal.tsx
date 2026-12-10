"use client";

import React, { useEffect, useRef } from "react";
import { useDialogFocus } from "@/lib/use-dialog-focus";
import { AlertTriangle, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { TaskItem } from "@/types/taskflow";

interface DeleteConfirmModalProps {
  task: TaskItem | null;
  onCancel: () => void;
  onConfirm: (taskId: string) => void;
}

export function DeleteConfirmModal({
  task,
  onCancel,
  onConfirm,
}: DeleteConfirmModalProps) {
  const contentRef = useRef<HTMLDivElement>(null);
  useDialogFocus(contentRef, Boolean(task));
  useEffect(() => {
    if (!task) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onCancel();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [task, onCancel]);

  return (
    <AnimatePresence>
      {task && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onCancel}
            className="fixed inset-0 bg-black/65 backdrop-blur-[2px]"
          />

          <motion.div
            ref={contentRef}
            initial={{ opacity: 0, scale: 0.96, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 6 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            className="relative z-10 w-full max-w-[420px] overflow-hidden rounded-[12px] border border-[#282a34] bg-[#17181d] shadow-2xl"
          >
            <div className="flex items-start justify-between px-5 pt-4 pb-2">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-[8px] border border-[#4a262c]/70 bg-[#361e22] text-[#df6c72]">
                  <AlertTriangle className="h-4 w-4" />
                </div>
                <h2
                  id="delete-modal-title"
                  className="text-[15px] font-semibold text-[#f2f3f7]"
                >
                  Excluir tarefa
                </h2>
              </div>
              <button
                type="button"
                onClick={onCancel}
                aria-label="Fechar confirmação"
                className="flex h-7 w-7 items-center justify-center rounded-[7px] text-[#7c7f8c] transition-colors hover:bg-[#23252d] hover:text-[#eceef4]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="px-5 py-2.5">
              <p className="text-[13px] leading-relaxed text-[#a2a5b2]">
                Tem certeza que deseja excluir{" "}
                <span className="font-semibold text-[#eceef4]">
                  {task.code} — {task.title}
                </span>
                ?
              </p>
              <p className="mt-1.5 text-[12px] text-[#757885]">
                Esta ação remove a tarefa permanentemente do quadro e não pode
                ser desfeita.
              </p>
            </div>

            <div className="mt-2 flex items-center justify-end gap-2 border-t border-[#23252d] bg-[#15161b] px-5 py-3">
              <button
                type="button"
                onClick={onCancel}
                className="h-[34px] rounded-[8px] border border-[#282a33] bg-[#191a20] px-3.5 text-[12.5px] font-medium text-[#b4b7c3] transition-colors hover:bg-[#22242c] hover:text-white"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => onConfirm(task.id)}
                className="h-[34px] rounded-[8px] bg-[#c94a52] px-4 text-[12.5px] font-medium text-white transition-colors hover:bg-[#dc565e]"
              >
                Excluir tarefa
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
