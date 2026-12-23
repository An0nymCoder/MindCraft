"use client";

import React from "react";
import { cn, PRIORITY_LABELS } from "@/lib/utils";
import type { PriorityLevel } from "@/types/mindcraft";

const PRIORITY_STYLES: Record<PriorityLevel, string> = {
  Critical: "bg-[#F0A59B] text-[#2E3A24]",
  High: "bg-[#F2C46B] text-[#2E3A24]",
  Medium: "bg-[#BBD6A0] text-[#2E3A24]",
  Low: "bg-[#DCE3D0] text-[#2E3A24]",
};

export function PriorityBadge({
  priority,
  className,
}: {
  priority: PriorityLevel;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-bold shrink-0",
        PRIORITY_STYLES[priority],
        className
      )}
    >
      {PRIORITY_LABELS[priority]}
    </span>
  );
}
