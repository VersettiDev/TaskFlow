"use client";

import React, { useEffect } from "react";
import { CheckCircle2, Info, Trash2, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useTaskStore } from "@/store/useTaskStore";
import type { ToastMessage } from "@/types/taskflow";

function ToastItem({
  toast,
  onDismiss,
}: {
  toast: ToastMessage;
  onDismiss: (id: string) => void;
}) {
  useEffect(() => {
    const timer = window.setTimeout(() => {
      onDismiss(toast.id);
    }, 3200);
    return () => window.clearTimeout(timer);
  }, [toast.id, onDismiss]);

  const iconMap = {
    success: <CheckCircle2 className="h-4 w-4 shrink-0 text-[#34b37e]" />,
    info: <Info className="h-4 w-4 shrink-0 text-[#6f7fff]" />,
    danger: <Trash2 className="h-4 w-4 shrink-0 text-[#df6c72]" />,
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 8, scale: 0.96 }}
      transition={{ duration: 0.18 }}
      role="status"
      aria-live="polite"
      className="pointer-events-auto flex max-w-full items-center gap-2.5 rounded-[9px] border border-[#2c2e38] bg-[#1a1b22] px-3.5 py-2.5 text-[12.5px] font-medium text-[#eceef4] shadow-2xl"
    >
      {iconMap[toast.variant]}
      <span
        title={toast.message}
        className="min-w-0 max-w-[280px] line-clamp-3 break-words leading-snug"
      >
        {toast.message}
      </span>
      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        aria-label="Fechar notificação"
        className="ml-1 shrink-0 rounded p-0.5 text-[#757885] transition-colors hover:bg-[#262832] hover:text-[#eceef4]"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </motion.div>
  );
}

export function ToastContainer() {
  const toasts = useTaskStore((state) => state.toasts);
  const dismissToast = useTaskStore((state) => state.dismissToast);

  return (
    <div className="pointer-events-none fixed right-4 bottom-4 z-50 flex max-w-[calc(100vw-32px)] flex-col items-end gap-2">
      <AnimatePresence mode="popLayout">
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} onDismiss={dismissToast} />
        ))}
      </AnimatePresence>
    </div>
  );
}
