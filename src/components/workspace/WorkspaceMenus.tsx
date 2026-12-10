"use client";

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { MoreHorizontal, Pencil, Trash2 } from "lucide-react";

export function EntityActions({
  name,
  kind,
  onEdit,
  onDelete,
}: {
  name: string;
  kind: "projeto" | "equipe";
  onEdit: () => void;
  onDelete: () => void;
}) {
  const [position, setPosition] = useState<{
    top: number;
    left: number;
  } | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuLabel = `Ações ${kind === "equipe" ? "da" : "do"} ${kind} ${name}`;
  useEffect(() => {
    if (!position) return;
    menuRef.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
    const closeOutside = (event: MouseEvent) => {
      if (
        !menuRef.current?.contains(event.target as Node) &&
        !triggerRef.current?.contains(event.target as Node)
      )
        setPosition(null);
    };
    const closeKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setPosition(null);
        triggerRef.current?.focus();
      }
    };
    const close = () => setPosition(null);
    window.addEventListener("mousedown", closeOutside);
    window.addEventListener("keydown", closeKey);
    window.addEventListener("resize", close);
    window.addEventListener("scroll", close, true);
    return () => {
      window.removeEventListener("mousedown", closeOutside);
      window.removeEventListener("keydown", closeKey);
      window.removeEventListener("resize", close);
      window.removeEventListener("scroll", close, true);
    };
  }, [position]);
  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-label={menuLabel}
        aria-haspopup="menu"
        aria-expanded={Boolean(position)}
        onClick={() => {
          const rect = triggerRef.current!.getBoundingClientRect();
          setPosition(
            position
              ? null
              : {
                  left: Math.min(rect.left, window.innerWidth - 205),
                  top: Math.min(rect.bottom + 4, window.innerHeight - 90),
                },
          );
        }}
        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[6px] text-[#6c6f7c] opacity-70 hover:bg-[#2a2c36] hover:text-[#eceef4] focus:opacity-100 group-hover:opacity-100"
      >
        <MoreHorizontal className="h-3.5 w-3.5" />
      </button>
      {position &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            aria-label={menuLabel}
            style={position}
            onKeyDown={(event) => {
              if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
              event.preventDefault();
              const items = Array.from(
                event.currentTarget.querySelectorAll<HTMLElement>(
                  '[role="menuitem"]',
                ),
              );
              const index = items.indexOf(
                document.activeElement as HTMLElement,
              );
              items[
                (index + (event.key === "ArrowDown" ? 1 : -1) + items.length) %
                  items.length
              ]?.focus();
            }}
            className="fixed z-50 w-[196px] rounded-[10px] border border-[#2c2e38] bg-[#181920] p-1.5 shadow-2xl"
          >
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setPosition(null);
                triggerRef.current?.focus();
                onEdit();
              }}
              className="flex w-full items-center gap-2 rounded-[7px] px-2.5 py-1.5 text-left text-[12.5px] text-[#d8dae3] hover:bg-[#23252f]"
            >
              <Pencil className="h-3.5 w-3.5" />
              Editar {kind}
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setPosition(null);
                triggerRef.current?.focus();
                onDelete();
              }}
              className="flex w-full items-center gap-2 rounded-[7px] px-2.5 py-1.5 text-left text-[12.5px] text-[#df6c72] hover:bg-[#361e22]/70"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Excluir {kind}
            </button>
          </div>,
          document.body,
        )}
    </>
  );
}
