"use client";

import React, { useEffect } from "react";
import { X } from "lucide-react";
import type { BandColor } from "./PlannerBox";
import { cn } from "@/lib/utils";

const BAND_CLASS: Record<BandColor, string> = {
  green: "mc-band-green",
  pink: "mc-band-pink",
  blue: "mc-band-blue",
  lavender: "mc-band-lavender",
};

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  bandColor?: BandColor;
  children: React.ReactNode;
  maxWidth?: string;
}

export function Modal({
  open,
  onClose,
  title,
  bandColor = "green",
  children,
  maxWidth = "max-w-lg",
}: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className={cn("mc-box w-full max-h-[90vh] flex flex-col", maxWidth)}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={cn("mc-band shrink-0", BAND_CLASS[bandColor])}>
          <span className="truncate">{title}</span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer la fenêtre"
            className="p-1 rounded hover:bg-black/10 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-4 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}
