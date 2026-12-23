"use client";

import React from "react";
import { cn } from "@/lib/utils";

export type BandColor = "green" | "pink" | "blue" | "lavender";

interface PlannerBoxProps {
  title?: string;
  bandColor?: BandColor;
  bandRight?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  interactive?: boolean;
}

const BAND_CLASS: Record<BandColor, string> = {
  green: "mc-band-green",
  pink: "mc-band-pink",
  blue: "mc-band-blue",
  lavender: "mc-band-lavender",
};

export function PlannerBox({
  title,
  bandColor = "green",
  bandRight,
  children,
  className,
  interactive = false,
}: PlannerBoxProps) {
  return (
    <section className={cn("mc-box", interactive && "mc-box-interactive", className)}>
      {title && (
        <header className={cn("mc-band", BAND_CLASS[bandColor])}>
          <span className="truncate">{title}</span>
          {bandRight && <div className="flex items-center gap-2 shrink-0">{bandRight}</div>}
        </header>
      )}
      {children}
    </section>
  );
}
