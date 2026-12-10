"use client";

import React from "react";
import { Columns3 } from "lucide-react";

interface SecondaryViewNoticeProps {
  title: string;
  description: string;
  onReturnToBoard: () => void;
}

export function SecondaryViewNotice({
  title,
  description,
  onReturnToBoard,
}: SecondaryViewNoticeProps) {
  return (
    <div className="flex flex-1 items-center justify-center p-6">
      <div className="max-w-md rounded-[12px] border border-[#24262f] bg-[#17181d] p-6 text-center">
        <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-[9px] border border-[#2c2e38] bg-[#1e2027] text-[#6f7fff]">
          <Columns3 className="h-5 w-5" />
        </div>
        <h2 className="text-[15px] font-semibold text-[#eceef4]">{title}</h2>
        <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#8e919e]">
          {description}
        </p>
        <button
          type="button"
          onClick={onReturnToBoard}
          className="mt-4 inline-flex h-[32px] items-center gap-1.5 rounded-[7px] bg-[#5465ff] px-3.5 text-[12px] font-medium text-white transition-colors hover:bg-[#6474ff]"
        >
          Voltar ao Quadro Kanban
        </button>
      </div>
    </div>
  );
}
