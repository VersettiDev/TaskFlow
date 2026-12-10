import React from "react";
import type { Assignee } from "@/types/taskflow";

interface AvatarGroupProps {
  assignees: Assignee[];
  extraCount?: number;
}

export function AvatarGroup({ assignees, extraCount }: AvatarGroupProps) {
  return (
    <div className="flex items-center -space-x-1.5">
      {assignees.map((member) => (
        <div
          key={member.id}
          title={member.name}
          style={{ background: member.avatarBg }}
          className="flex h-[21px] w-[21px] items-center justify-center rounded-full text-[9px] font-semibold tracking-tight text-white ring-[1.5px] ring-[#1d1e24] select-none"
        >
          {member.initials}
        </div>
      ))}
      {typeof extraCount === "number" && extraCount > 0 && (
        <div className="flex h-[21px] min-w-[23px] items-center justify-center rounded-full bg-[#383a44] px-1 text-[9.5px] font-semibold text-[#e6e8f0] ring-[1.5px] ring-[#1d1e24] select-none">
          {extraCount}+
        </div>
      )}
    </div>
  );
}
