"use client";

import React, { useEffect, useId, useRef } from "react";
import { motion } from "motion/react";
import { X } from "lucide-react";

export const fieldClass =
  "h-[36px] w-full rounded-[8px] border border-[#282a33] bg-[#121316] px-3 text-[13px] text-[#eceef4] placeholder:text-[#606370] focus:border-[#5566ff] focus:outline-none [color-scheme:dark]";
export const secondaryButton =
  "h-[34px] rounded-[8px] border border-[#282a33] bg-[#191a20] px-3.5 text-[12.5px] font-medium text-[#b4b7c3] transition-colors hover:bg-[#22242c] hover:text-white disabled:opacity-40";
export const primaryButton =
  "h-[34px] rounded-[8px] bg-[#5465ff] px-4 text-[12.5px] font-medium text-white shadow-sm shadow-[#5465ff]/25 transition-colors hover:bg-[#6474ff] disabled:cursor-not-allowed disabled:opacity-40";
export const dangerButton =
  "h-[34px] rounded-[8px] bg-[#c94a52] px-4 text-[12.5px] font-medium text-white transition-colors hover:bg-[#dc565e] disabled:cursor-not-allowed disabled:opacity-40";

export function WorkspaceDialog({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const titleId = useId();
  const contentRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const previousFocus = document.activeElement;
    const initialFocus =
      contentRef.current?.querySelector<HTMLElement>(
        "input, select, textarea",
      ) ?? contentRef.current?.querySelector<HTMLElement>("button");
    initialFocus?.focus();
    return () => {
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected)
        previousFocus.focus();
    };
  }, []);
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.stopPropagation();
          onClose();
        }
        if (event.key === "Tab") {
          const nodes = contentRef.current?.querySelectorAll<HTMLElement>(
            "button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled)",
          );
          const first = nodes?.[0],
            last = nodes?.[nodes.length - 1];
          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last?.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first?.focus();
          }
        }
      }}
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.16 }}
        onClick={onClose}
        className="fixed inset-0 bg-black/65 backdrop-blur-[2px]"
      />
      <motion.div
        ref={contentRef}
        initial={{ opacity: 0, scale: 0.97, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.18, ease: "easeOut" }}
        className="relative z-10 flex max-h-[90vh] w-full max-w-[560px] flex-col overflow-hidden rounded-[12px] border border-[#282a34] bg-[#17181d] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[#23252d] px-5 py-3.5">
          <h2 id={titleId} className="text-[15px] font-semibold text-[#f2f3f7]">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar modal"
            className="flex h-7 w-7 items-center justify-center rounded-[7px] text-[#7c7f8c] hover:bg-[#23252d] hover:text-[#eceef4]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        {children}
      </motion.div>
    </div>
  );
}

export function DialogFooter({
  onClose,
  children,
}: {
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="flex shrink-0 items-center justify-end gap-2 border-t border-[#23252d] bg-[#15161b] px-5 py-3">
      <button type="button" onClick={onClose} className={secondaryButton}>
        Cancelar
      </button>
      {children}
    </div>
  );
}
