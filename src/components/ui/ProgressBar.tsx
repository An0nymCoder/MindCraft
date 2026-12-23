"use client";

import React from "react";
import { cn } from "@/lib/utils";

export function ProgressBar({
  value,
  color,
  className,
  height = "h-2",
}: {
  value: number;
  color?: string;
  className?: string;
  height?: string;
}) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div
      className={cn("w-full rounded-full overflow-hidden bg-[var(--mc-divider)]", height, className)}
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className="h-full rounded-full transition-all duration-300"
        style={{
          width: `${clamped}%`,
          backgroundColor: color ?? "var(--mc-accent)",
        }}
      />
    </div>
  );
}
